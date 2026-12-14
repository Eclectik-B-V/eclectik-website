import type { VercelRequest, VercelResponse } from "@vercel/node";
import { Resend } from "resend";
import { z } from "zod";
// Relatieve imports met een .js-extensie: api/ is kale ESM zonder de aliassen
// die de client wel heeft.
import { sanitizeSubject } from "./_mail-subject.js";
import { escapeHtml } from "./_html.js";

/**
 * Download van de BMAI-poster (A3, twee pagina's) vanaf /bmai, en van de BMAI
 * workshop guide. Het veld `document` kiest ("poster" of "guide", standaard
 * "poster"); de guide heeft een eigen signaal, een eigen URL en een eigen
 * onderwerp in de mail, achter dezelfde grendel.
 *
 * Wie de poster downloadt laat naam, e-mail en bedrijf achter. Marketingtoestemming
 * en de wens om over een BMAI-workshop te praten zijn optioneel: de server
 * dwingt het vinkje niet meer af. Het formulier op www (Bmai.tsx) dwingt het
 * zelf nog af en stuurt altijd `true`; ontwerp B maakt het optioneel, op
 * verzoek van Yarmilla, en de poster komt er los van. Zonder toestemming krijgt
 * de bezoeker dus gewoon de link.
 *
 * Het CRM krijgt een eigen signaal, `bmai_poster_download` (voor de guide
 * `bmai_guide_download`), zodat downloads in de leads-tab los staan van
 * aanvragen. consentMarketing (de echte waarde) en
 * workshop gaan mee in de payload; daar leest het CRM de opt-in uit als een
 * lead een contact wordt.
 *
 * Wanneer is een download binnen? Net als bij de aanvraag: zodra het CRM of de
 * mail lukt. Mislukken ze allebei, dan krijgt de bezoeker een fout en geen
 * link, want dan zijn we de lead kwijt.
 *
 * Testinzendingen gaan niet naar het CRM, op besluit van Olivier. Het veld `site`
 * noemt de bron: "2027" (de testsite, 2027.eclectik.co) of "letsbmai" (het BMAI-domein
 * www.letsbmai.com zolang dat verborgen is). Dan is er alleen de melding, met
 * "[2027 test]" of "[letsbmai test]" in het onderwerp. Lukt die mail niet, dan is
 * de inzending kwijt en volgt een 502 zonder link.
 *
 * Over de grendel: de PDF staat in client/public/downloads met een willekeurig
 * achtervoegsel in de naam. De client-bundle kent dat pad niet; alleen dit
 * endpoint geeft het terug. Wie de link doorstuurt, deelt de poster, en dat is
 * goed: op de poster zelf staat eclectik.co/bmai. Komt er een nieuwe versie,
 * kies dan een nieuw achtervoegsel en pas POSTER_URL of GUIDE_URL aan.
 */
export const POSTER_URL = "/downloads/bmai-model-a3-poster-0b5f9506.pdf";
export const GUIDE_URL = "/downloads/bmai-workshop-guide-07a2847d.pdf";

// Alles wat per document verschilt, op een plek.
const DOCUMENTS = {
  poster: {
    url: POSTER_URL,
    event: "bmai_poster_download",
    label: "BMAI poster",
  },
  guide: {
    url: GUIDE_URL,
    event: "bmai_guide_download",
    label: "BMAI workshop guide",
  },
} as const;

// Alles wat per testbron verschilt: het label voor het onderwerp en de host in de testregel.
const TESTBRONNEN = {
  "2027": { label: "[2027 test] ", host: "2027.eclectik.co" },
  letsbmai: { label: "[letsbmai test] ", host: "www.letsbmai.com" },
} as const;

const BodySchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(200),
  company: z.string().trim().min(1).max(200),
  // Niet meer afgedwongen, zie het kopcommentaar.
  consentMarketing: z.boolean().optional().default(false),
  // "I would also like to talk about a BMAI workshop".
  workshop: z.boolean().optional().default(false),
  // Alleen formulieren van een testbron sturen dit mee.
  site: z.enum(["2027", "letsbmai"]).optional(),
  src: z.string().trim().max(100).optional(),
  // Welk document de bezoeker krijgt. Zonder veld: de poster, zoals op www.
  document: z.enum(["poster", "guide"]).optional().default("poster"),
});

type Body = z.infer<typeof BodySchema>;

/** Een hangend CRM mag de functie niet openhouden tot Vercel hem afkapt. */
const CRM_TIMEOUT_MS = 8_000;

/** Zet de download in het CRM. Geeft terug of dat gelukt is; gooit nooit. */
async function sendCrmSignal(data: Body): Promise<boolean> {
  const doc = DOCUMENTS[data.document];
  const base = process.env.CRM_BASE_URL;
  const secret = process.env.CRM_WEBHOOK_SECRET;
  if (!base || !secret) {
    console.error(`CRM env vars not set, ${doc.label} download NOT stored in the CRM`);
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CRM_TIMEOUT_MS);
  try {
    const r = await fetch(`${base}/api/website-signal`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-webhook-secret": secret,
      },
      body: JSON.stringify({
        source: "website",
        event: doc.event,
        email: data.email,
        name: data.name,
        company: data.company,
        consentMarketing: data.consentMarketing,
        workshop: data.workshop,
        src: data.src,
      }),
    });
    if (!r.ok) {
      console.error(
        "CRM website-signal failed:",
        r.status,
        await r.text().catch(() => "")
      );
      return false;
    }
    return true;
  } catch (err) {
    // Inclusief de AbortError na CRM_TIMEOUT_MS.
    console.error("CRM website-signal error:", err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Interne melding. Geeft terug of de mail is aangenomen; gooit nooit. */
async function sendNotification(data: Body, storedInCrm: boolean): Promise<boolean> {
  const testbron = data.site ? TESTBRONNEN[data.site] : undefined;
  const doc = DOCUMENTS[data.document];
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !from || !to) {
    console.error(`Missing Resend env vars, ${doc.label} notification NOT sent`);
    return false;
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to,
      replyTo: data.email,
      // sanitizeSubject, niet escapeHtml: een onderwerp is een headerveld.
      subject: sanitizeSubject(
        `${testbron?.label ?? ""}${doc.label} download: ${data.name}, ${data.company}`
      ),
      html: `
        <h2>${doc.label} downloaded</h2>
        <p><strong>Name:</strong> ${escapeHtml(data.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(data.email)}</p>
        <p><strong>Company:</strong> ${escapeHtml(data.company)}</p>
        <p><strong>Marketing opt-in:</strong> ${data.consentMarketing ? "yes" : "no"}</p>
        <p><strong>Workshop:</strong> ${data.workshop ? "yes" : "no"}</p>
        ${data.src ? `<p><strong>Source:</strong> ${escapeHtml(data.src)}</p>` : ""}
        ${
          testbron
            ? `<p><strong>Test:</strong> submitted on ${testbron.host}, not stored in the CRM.</p>`
            : `<p><strong>In the leads tab:</strong> ${
                storedInCrm ? "yes" : "no, the CRM did not take it. Add this one by hand."
              }</p>`
        }
      `,
    });
    if (error) {
      console.error(`Resend ${doc.label} notification error:`, error);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`Resend ${doc.label} notification error:`, err);
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const parsed = BodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid request" });
  }
  const data = parsed.data;

  // Testbron: geen CRM, alleen de mail. Lukt die niet, dan is er niets bewaard.
  if (data.site) {
    const notified = await sendNotification(data, false);
    if (!notified) {
      return res.status(502).json({ error: "Could not store the request" });
    }
    return res.status(200).json({ ok: true, url: DOCUMENTS[data.document].url });
  }

  const storedInCrm = await sendCrmSignal(data);
  const notified = await sendNotification(data, storedInCrm);

  if (!storedInCrm && !notified) {
    return res.status(502).json({ error: "Could not store the request" });
  }
  return res.status(200).json({ ok: true, url: DOCUMENTS[data.document].url });
}
