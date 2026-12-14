import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { bouwPosterBody, posterTestbron, valideerPosterVelden, type BmaiDocument } from "../../bmaiForm";
import { LINKS } from "../../links";
import { SmartLink } from "../../components/ui";
import { BMAI_VERBORGEN, isBmaiSite, isSite2027 } from "../../host";
import { trackBmaiGuideDownload, trackBmaiPosterDownload } from "@/lib/tracking";

// Alles wat per document verschilt. De poster volgt www (client/src/pages/Bmai.tsx).
const PER_DOCUMENT = {
  poster: { label: "Download the canvas", filename: "BMAI Model A3 Poster.pdf", track: trackBmaiPosterDownload },
  guide: { label: "Download the guide", filename: "BMAI Workshop Guide.pdf", track: trackBmaiGuideDownload },
} as const;

// Start de download via een tijdelijk anker, net als startDownload op www.
function startDownload(url: string, filename: string) {
  const link = window.document.createElement("a");
  link.href = url;
  link.download = filename;
  window.document.body.appendChild(link);
  link.click();
  link.remove();
}

const VELD = "flex flex-col gap-1.5";
const LABEL = "text-[15px] font-extrabold";
const INPUT =
  "rounded-[10px] border-2 border-ec-navy bg-white p-3.5 font-[inherit] text-base text-ec-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-navy";
const VINKJE = "mt-0.5 h-[22px] w-[22px] shrink-0 accent-ec-navy";

export default function PosterForm({ document = "poster" }: { document?: BmaiDocument }) {
  const { label, filename, track } = PER_DOCUMENT[document];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [workshop, setWorkshop] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [sending, setSending] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);

  async function verstuur(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const velden = { name, email, company, workshop, consentMarketing };
    if (!valideerPosterVelden(velden)) {
      toast.error("Please fill in your name, work email and company.");
      return;
    }

    setSending(true);
    let url: string;
    try {
      const res = await fetch("/api/bmai-poster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bouwPosterBody(
          velden,
          posterTestbron({ opSite2027: isSite2027(), opBmai: isBmaiSite(), bmaiVerborgen: BMAI_VERBORGEN }),
          document,
        )),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || typeof body?.url !== "string") throw new Error(String(res.status));
      url = body.url;
    } catch {
      toast.error("That did not go through. Please try again, or email us directly.");
      return;
    } finally {
      setSending(false);
    }

    setPosterUrl(url);
    startDownload(url, filename);
    track();
  }

  const kader =
    "bmai-vel flex flex-[1_1_380px] flex-col gap-4 p-8";

  if (posterUrl) {
    return (
      <div role="status" className={kader}>
        <p className="m-0 text-[17px] leading-[1.6]">
          Thank you. Your download has started. If it has not, use the button below.
        </p>
        <a
          href={posterUrl}
          download={filename}
          className="rounded-xl bg-ec-navy p-[18px] text-center text-[17px] font-extrabold text-white no-underline hover:opacity-90"
        >
          {label}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={verstuur} noValidate aria-label={label} className={kader}>
      <div className={VELD}>
        <label htmlFor="m-name" className={LABEL}>
          Name
        </label>
        <input id="m-name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="m-email" className={LABEL}>
          Work email
        </label>
        <input id="m-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="m-company" className={LABEL}>
          Company
        </label>
        <input id="m-company" type="text" autoComplete="organization" required value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT} />
      </div>
      <div className="flex items-start gap-3">
        <input id="m-workshop" type="checkbox" checked={workshop} onChange={(e) => setWorkshop(e.target.checked)} className={VINKJE} />
        <label htmlFor="m-workshop" className="text-[15px] font-semibold leading-[1.45]">
          I would also like to talk about a BMAI workshop.
        </label>
      </div>
      <div className="flex items-start gap-3">
        <input id="m-consent" type="checkbox" checked={consentMarketing} onChange={(e) => setConsentMarketing(e.target.checked)} className={VINKJE} />
        <label htmlFor="m-consent" className="text-[15px] leading-[1.45]">
          <span className="font-extrabold">Optional.</span> I would like to receive updates from Eclectik about BMAI,
          related insights and events. I can unsubscribe at any time.
        </label>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="cursor-pointer rounded-xl border-0 bg-ec-navy p-[18px] font-[inherit] text-[17px] font-extrabold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
      >
        {label}
      </button>
      <p className="m-0 text-sm leading-[1.45] text-[#4a5568]">
        You get the download whether or not you tick the box. Read our{" "}
        <SmartLink href={LINKS.privacy} className="font-bold text-ec-navy hover:text-ec-red">
          Privacy Policy
        </SmartLink>
        .
      </p>
    </form>
  );
}
