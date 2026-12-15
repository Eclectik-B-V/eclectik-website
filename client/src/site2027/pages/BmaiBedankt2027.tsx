import { BMAI_BETALEN_LIVE } from "@shared/bmaiLadder";
import { TESTREGEL } from "../bmaiCheckout";
import Shell2027 from "../components/Shell2027";
import { PageIntro, Pill } from "../components/ui";
import { LINKS } from "../links";
import { KRAFT } from "./bmai/papier";

// Hier landt de koper na het betalen bij Stripe. De pagina is statisch: ze leest niets uit de
// query en roept geen endpoint aan, dus de gegevens van de koper komen er nooit op te staan.
export default function BmaiBedankt2027() {
  return (
    <Shell2027 page="standaard">
      {/* React 19 tilt title en meta vanzelf naar de head */}
      <title>Your seat is booked | Eclectik</title>
      <meta name="robots" content="noindex" />

      <PageIntro
        background={KRAFT}
        eyebrow="BMAI Sessionleader workshop"
        eyebrowTone="navy"
        title="Thank you. Your seat is booked."
      >
        <p className="m-0 text-ec-body">
          A confirmation is on its way to your inbox. We will email you within two working days to agree on a date.
          Your invoice arrives by email.
        </p>
        {!BMAI_BETALEN_LIVE && <p className="mt-4 mb-0 font-bold text-ec-body">{TESTREGEL}</p>}
        <div className="mt-8">
          <Pill href={LINKS.bmai} tone="navy">
            Back to BMAI
          </Pill>
        </div>
      </PageIntro>
    </Shell2027>
  );
}
