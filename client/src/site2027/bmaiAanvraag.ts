// Pure delen van het aanvraagformulier op de BMAI-pagina: de twee keuzes, validatie en de body.
import type { Testbron } from "./bmaiForm";

export type AanvraagKeuze = "waitlist" | "request";

// Alles wat per keuze verschilt. interest en src horen bij de ladder (stap 3 en 5).
export const AANVRAAG: Record<
  AanvraagKeuze,
  { label: string; interest: "app" | "facilitated"; src: string; knop: string; bedankt: string }
> = {
  waitlist: {
    label: "Join the waitlist for the online tool",
    interest: "app",
    src: "letsbmai-ladder-3",
    knop: "Join the waitlist",
    bedankt: "Thank you. You are on the waitlist. We will email you when the online tool is available.",
  },
  request: {
    label: "Request a facilitated workshop",
    interest: "facilitated",
    src: "letsbmai-ladder-5",
    knop: "Send request",
    bedankt: "Thank you. We will reply within two working days.",
  },
};

// De keuze die een anker (#waitlist, #request) meegeeft; alles anders is geen keuze.
export function keuzeUitHash(hash: string): AanvraagKeuze | undefined {
  if (hash === "#waitlist") return "waitlist";
  if (hash === "#request") return "request";
  return undefined;
}

// De keuze die een href meegeeft ("/#waitlist", "#request", een volledige url). Zonder href,
// zonder hash of bij een hash die geen keuze is: null. Gooit nooit en gebruikt geen window.
export function keuzeUitHref(href: string | null | undefined): AanvraagKeuze | null {
  if (!href) return null;
  const naHekje = href.indexOf("#");
  if (naHekje === -1) return null;
  return keuzeUitHash(href.slice(naHekje)) ?? null;
}

export type AanvraagVelden = {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  consent: boolean;
  consentMarketing: boolean;
};

// Voornaam, achternaam, e-mail en bedrijf zijn verplicht (alleen spaties telt als leeg),
// net als het eerste vinkje. De rol en het tweede vinkje zijn optioneel.
export function valideerAanvraag(v: AanvraagVelden): boolean {
  return [v.firstName, v.lastName, v.email, v.company].every((tekst) => tekst.trim().length > 0) && v.consent === true;
}

// Body voor POST /api/bmai-enquiry. Alleen bij een testbron gaat site mee; dan stuurt het
// endpoint een testmail en raakt het het CRM niet. Zonder testbron ontbreekt het veld.
export function bouwAanvraagBody(v: AanvraagVelden, keuze: AanvraagKeuze, testbron: Testbron | undefined) {
  const body: {
    firstName: string;
    lastName: string;
    email: string;
    company: string;
    role: string;
    interest: "app" | "facilitated";
    src: string;
    consent: true;
    consentMarketing: boolean;
    site?: Testbron;
  } = {
    firstName: v.firstName.trim(),
    lastName: v.lastName.trim(),
    email: v.email.trim(),
    company: v.company.trim(),
    role: v.role.trim(),
    interest: AANVRAAG[keuze].interest,
    src: AANVRAAG[keuze].src,
    consent: true,
    consentMarketing: v.consentMarketing === true,
  };
  if (testbron) body.site = testbron;
  return body;
}
