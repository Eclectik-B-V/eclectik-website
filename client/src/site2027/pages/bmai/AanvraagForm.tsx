import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AANVRAAG, bouwAanvraagBody, keuzeUitHash, keuzeUitHref, valideerAanvraag, type AanvraagKeuze } from "../../bmaiAanvraag";
import { posterTestbron } from "../../bmaiForm";
import { LINKS } from "../../links";
import { SmartLink } from "../../components/ui";
import { BMAI_VERBORGEN, isBmaiSite, isSite2027 } from "../../host";

const VELD = "flex flex-col gap-1.5";
const LABEL = "text-[15px] font-extrabold";
const INPUT =
  "rounded-[10px] border-2 border-ec-navy bg-white p-3.5 font-[inherit] text-base text-ec-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-navy";
const VINKJE = "mt-0.5 h-[22px] w-[22px] shrink-0 accent-ec-navy";
const KEUZES: AanvraagKeuze[] = ["waitlist", "request"];

// Eén formulier voor de wachtlijst van de online tool en de aanvraag van een begeleide workshop.
export default function AanvraagForm() {
  const [keuze, setKeuze] = useState<AanvraagKeuze>(() => keuzeUitHash(window.location.hash) ?? "request");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [consent, setConsent] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [sending, setSending] = useState(false);
  const [verstuurd, setVerstuurd] = useState(false);

  // Een link met #waitlist of #request op dezelfde pagina verandert de keuze.
  useEffect(() => {
    const volgHash = () => {
      const nieuw = keuzeUitHash(window.location.hash);
      if (nieuw) setKeuze(nieuw);
    };
    // Een klik op een link naar het formulier zet de keuze ook als de hash gelijk blijft
    // (dan komt er geen hashchange). De klik zelf blijft ongemoeid, zodat het scrollen werkt.
    const volgKlik = (event: MouseEvent) => {
      const doel = event.target;
      if (!(doel instanceof Element)) return;
      const nieuw = keuzeUitHref(doel.closest("a[href]")?.getAttribute("href"));
      if (nieuw) setKeuze(nieuw);
    };
    window.addEventListener("hashchange", volgHash);
    document.addEventListener("click", volgKlik);
    return () => {
      window.removeEventListener("hashchange", volgHash);
      document.removeEventListener("click", volgKlik);
    };
  }, []);

  async function verstuur(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    const velden = { firstName, lastName, email, company, role, consent, consentMarketing };
    if (!valideerAanvraag(velden)) {
      toast.error("Please fill in your name, work email and company, and tick the first box.");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/bmai-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          bouwAanvraagBody(
            velden,
            keuze,
            posterTestbron({ opSite2027: isSite2027(), opBmai: isBmaiSite(), bmaiVerborgen: BMAI_VERBORGEN }),
          ),
        ),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      toast.error("That did not go through. Please try again, or email us directly.");
      return;
    } finally {
      setSending(false);
    }
    setVerstuurd(true);
  }

  const kader = "bmai-vel flex flex-[1_1_380px] flex-col gap-4 p-8";

  if (verstuurd) {
    return (
      <div role="status" className={kader}>
        <p className="m-0 text-[17px] leading-[1.6]">{AANVRAAG[keuze].bedankt}</p>
      </div>
    );
  }

  return (
    <form onSubmit={verstuur} noValidate aria-label="Join the waitlist or request a workshop" className={kader}>
      <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
        <legend className="sr-only">What would you like to do?</legend>
        {KEUZES.map((k) => (
          <label key={k} htmlFor={`a-keuze-${k}`} className="flex items-start gap-3 text-[15px] font-extrabold leading-[1.45]">
            <input
              id={`a-keuze-${k}`}
              type="radio"
              name="a-keuze"
              checked={keuze === k}
              onChange={() => setKeuze(k)}
              className={VINKJE}
            />
            {AANVRAAG[k].label}
          </label>
        ))}
      </fieldset>
      <div className={VELD}>
        <label htmlFor="a-firstname" className={LABEL}>
          First name
        </label>
        <input id="a-firstname" type="text" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="a-lastname" className={LABEL}>
          Last name
        </label>
        <input id="a-lastname" type="text" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="a-email" className={LABEL}>
          Work email
        </label>
        <input id="a-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="a-company" className={LABEL}>
          Company
        </label>
        <input id="a-company" type="text" autoComplete="organization" required value={company} onChange={(e) => setCompany(e.target.value)} className={INPUT} />
      </div>
      <div className={VELD}>
        <label htmlFor="a-role" className={LABEL}>
          Role (optional)
        </label>
        <input id="a-role" type="text" autoComplete="organization-title" value={role} onChange={(e) => setRole(e.target.value)} className={INPUT} />
      </div>
      <div className="flex items-start gap-3">
        <input id="a-consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className={VINKJE} />
        <label htmlFor="a-consent" className="text-[15px] leading-[1.45]">
          I agree that Eclectik stores my details to reply to this enquiry.
        </label>
      </div>
      <div className="flex items-start gap-3">
        <input id="a-marketing" type="checkbox" checked={consentMarketing} onChange={(e) => setConsentMarketing(e.target.checked)} className={VINKJE} />
        <label htmlFor="a-marketing" className="text-[15px] leading-[1.45]">
          Eclectik may also send me occasional updates about BMAI. I can withdraw this at any time. (optional)
        </label>
      </div>
      <button
        type="submit"
        disabled={sending}
        className="cursor-pointer rounded-xl border-0 bg-ec-navy p-[18px] font-[inherit] text-[17px] font-extrabold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-70"
      >
        {AANVRAAG[keuze].knop}
      </button>
      <p className="m-0 text-sm leading-[1.45] text-[#4a5568]">
        Read our{" "}
        <SmartLink href={LINKS.privacy} className="font-bold text-ec-navy hover:text-ec-red">
          Privacy Policy
        </SmartLink>
        .
      </p>
    </form>
  );
}
