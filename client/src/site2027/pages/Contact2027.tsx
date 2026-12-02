import { useState } from "react";
import ContactForm from "@/components/contact/ContactForm";
import IsoCertModal from "@/components/contact/IsoCertModal";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, PageIntro, SmartLink } from "../components/ui";
import { IMG } from "../assets";
import { LINKS } from "../links";

// Contact: nieuw jasje van de oude pagina (client/src/pages/Contact.tsx). Zelfde tekst, hetzelfde
// formulier (ContactForm in variant "b") en hetzelfde certificaatvenster. De kop en de intro staan
// in de crème band van B, daaronder het formulier met rechts het navy paneel met certificeringen,
// partners en software. De sociale iconen van de oude pagina vervallen: B heeft geen iconen en de
// knoppen wezen nergens heen (href="#").

// Kopjes in het navy paneel: de eyebrow van B op donker (geel), als h3 zoals op de oude pagina.
const PANEEL_KOP = "m-0 text-[13px] font-bold uppercase tracking-[2.5px] text-ec-yellow";

// Logo's in dezelfde volgorde en hoogte als op de oude pagina. max-w-full met object-contain
// houdt brede logo's binnen het paneel op een smal scherm.
const LOGO = "w-auto max-w-full object-contain";

const PARTNERS = [
  { src: IMG.microsoftCertifiedLogoWhite, alt: "Microsoft Certified Partner", hoogte: "h-20" },
  { src: IMG.ipsosLogoGrey, alt: "Ipsos", hoogte: "h-12" },
  { src: IMG.brandComplianceLogo, alt: "Brand Compliance", hoogte: "h-8" },
  { src: IMG.seerByWorkvivoLogo, alt: "Seer by Workvivo", hoogte: "h-10" },
  { src: IMG.workvivoByZoomLogoWhite, alt: "Workvivo by Zoom", hoogte: "h-10" },
];

const SOFTWARE = [
  { src: IMG.copilotIcon, naam: "Copilot" },
  { src: IMG.fabricIcon, naam: "Fabric" },
  { src: IMG.vivaInsightsIcon, naam: "Viva Insights" },
  { src: IMG.vivaEngageIcon, naam: "Viva Engage" },
  { src: IMG.vivaGlintIcon, naam: "Viva Glint" },
  { src: IMG.vivaPulseIcon, naam: "Viva Pulse" },
  { src: IMG.onelakeIcon, naam: "OneLake" },
  { src: IMG.dataFactoryIcon, naam: "Data Factory" },
  { src: IMG.databasesIcon, naam: "Databases" },
];

export default function Contact2027() {
  const [showIsoCert, setShowIsoCert] = useState(false);

  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="contact" />

      <PageIntro
        eyebrow="Contact"
        title={
          <>
            {/* Regelafbreking van de oude kop, alleen vanaf sm: op een telefoon bleef "to" anders alleen staan */}
            The information to <br className="hidden sm:inline" />
            <span className="text-ec-red">accelerate transformation.</span>
          </>
        }
      >
        <p className="m-0 text-ec-body">Leave your contact details and a message behind and we will contact you soon.</p>
      </PageIntro>

      <section className="bg-white py-[88px]">
        <Container className="flex flex-wrap gap-x-16 gap-y-14">
          {/* Links: formulier en e-mailadres */}
          <div className="min-w-0 flex-[1_1_440px]">
            <ContactForm variant="b" />

            <div className="mt-16 flex flex-col gap-5">
              <h2 className="m-0 text-[32px] font-extrabold leading-[1.15]">Get in touch.</h2>
              <SmartLink
                href={LINKS.email}
                className="self-start border-b-2 border-ec-red/30 pb-1 text-xl font-bold text-ec-red no-underline hover:border-ec-red"
              >
                info@eclectik.co
              </SmartLink>
            </div>
          </div>

          {/* Rechts: navy paneel, want alle logo's hier zijn wit. Op een smal scherm onder het formulier. */}
          <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-12 rounded-xl bg-ec-navy p-8 text-ec-on-dark lg:p-12">
            <div className="flex flex-col gap-5">
              <h3 className={PANEEL_KOP}>Certifications</h3>
              <div className="flex flex-wrap items-center gap-8">
                <button
                  type="button"
                  onClick={() => setShowIsoCert(true)}
                  title="Bekijk ISO 27001 certificaat"
                  className="group flex max-w-full cursor-pointer flex-col items-center gap-2 border-0 bg-transparent p-0 font-[inherit] text-[#c9d3ea] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ec-yellow"
                >
                  <img src={IMG.brandComplianceLogo} alt="Brand Compliance Certified" className={`h-12 ${LOGO}`} />
                  <span className="text-xs font-bold tracking-wide underline-offset-4 group-hover:text-white group-hover:underline">
                    Click to see certificate
                  </span>
                </button>
                <img src={IMG.microsoftStartupsLogoWhite} alt="Microsoft for Startups Founders Hub" className={`h-24 ${LOGO}`} />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <h3 className={PANEEL_KOP}>Partners</h3>
              <div className="flex flex-wrap items-center gap-6">
                {PARTNERS.map((p) => (
                  <img key={p.alt} src={p.src} alt={p.alt} className={`${p.hoogte} ${LOGO}`} />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <h3 className={PANEEL_KOP}>Software/Platforms</h3>
              {/* Vijf kolommen op desktop (vijf en vier, zoals op de oude pagina), drie op een telefoon */}
              <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-x-4 gap-y-6">
                {SOFTWARE.map((s) => (
                  <div key={s.naam} className="flex flex-col items-center gap-2">
                    <img src={s.src} alt={s.naam} className="h-12 w-12 object-contain" />
                    <span className="text-center text-xs text-[#c9d3ea]">{s.naam}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {showIsoCert && <IsoCertModal onClose={() => setShowIsoCert(false)} />}
    </Shell2027>
  );
}
