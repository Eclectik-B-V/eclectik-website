import { trackCTAClick } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, PageIntro, Pill, type PillButtonTone } from "../components/ui";
import { LINKS } from "../links";

// Platform Services: nieuw jasje van de oude pagina HR Tech Services (client/src/pages/HRTechServices.tsx).
// Zelfde secties, volgorde en tekst, met de bouwstenen en maatvoering van ontwerp B.

// Plek voor trackCTAClick, naar de nieuwe naam van de pagina.
const PLEK = "platform-services";

// Accentkleur bovenop de kaart, zoals de gekleurde lijn op de oude pagina (cyaan en teal).
const DISCIPLINES = [
  {
    name: "Customer Success",
    accent: "border-t-ec-sky",
    body: "Getting the platform used, and used well. Cycle design, configuration that holds up, manager enablement, and reporting that ties sentiment back to the outcomes the board asked about.",
  },
  {
    name: "People Science",
    accent: "border-t-ec-teal",
    body: "Reading what the data is actually saying. Survey science, behavioural science and the judgement to separate a real signal from a seasonal wobble, whatever instrument produced it.",
  },
];

const LANES: Array<{ name: string; body: string; cta: string; href: string; tone: PillButtonTone }> = [
  {
    name: "Glint Support",
    body: "Survey and cycle design, manager enablement and managed reporting on Viva Glint, plus the harder part: turning the results into something that actually moves.",
    cta: "Go to Glint Support",
    href: LINKS.glintSupport,
    tone: "cyan",
  },
  {
    name: "Seer Support",
    body: "Adoption and activation measurement, communication impact analysis and listening programme design on Workvivo Seer, plus the execution gap assessment that puts a number on what closing the gap is worth.",
    cta: "Go to Seer Support",
    href: LINKS.seerSupport,
    tone: "teal",
  },
];

export default function PlatformServices2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="platformServices" />

      <PageIntro eyebrow="Platform Services" title="Independent support for the platform you already run.">
        <p className="m-0 text-ec-body">
          We run Customer Success and People Science for organisations on Viva Glint and on Workvivo Seer. We did not
          sell you the licence and we do not resell it, so we have nothing to protect when the honest advice is to change
          course.
        </p>
      </PageIntro>

      <section className="bg-white py-[88px]">
        <Container>
          <div className="mb-12 max-w-[640px]">
            <h2 className="mb-4 mt-0 text-[42px] font-extrabold leading-[1.12]">Two disciplines, one team</h2>
            <p className="m-0 text-[19px] leading-[1.55] text-ec-body">
              Most organisations buy the platform and then discover the work sits somewhere between IT, HR and the vendor.
              This is that work.
            </p>
          </div>
          <div className="flex flex-wrap gap-7">
            {DISCIPLINES.map((d) => (
              <div key={d.name} className={`flex-1 basis-[300px] rounded-xl border-t-[6px] bg-ec-cream p-9 ${d.accent}`}>
                <h3 className="mb-3 mt-0 text-[26px] font-extrabold leading-[1.2]">{d.name}</h3>
                <p className="m-0 text-[17px] leading-[1.6] text-ec-body">{d.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-ec-cream py-[88px]">
        <Container>
          <div className="mb-12 max-w-[640px]">
            <Eyebrow>Which platform do you run?</Eyebrow>
            <h2 className="mb-0 mt-3.5 text-[42px] font-extrabold leading-[1.12]">Pick your lane</h2>
          </div>
          <div className="flex flex-wrap gap-7">
            {LANES.map((l) => (
              <div
                key={l.name}
                className="flex flex-1 basis-[300px] flex-col gap-3.5 rounded-xl border border-ec-line-3 bg-white p-8"
              >
                <h3 className="m-0 text-[26px] font-extrabold">{l.name}</h3>
                <p className="mb-3 mt-0 text-base leading-[1.6] text-ec-body">{l.body}</p>
                <Pill
                  href={l.href}
                  tone={l.tone}
                  size="md"
                  className="mt-auto self-start"
                  onClick={() => trackCTAClick(l.cta, PLEK)}
                >
                  {l.cta} →
                </Pill>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Slotband zoals op de B-pagina's (gekleurde band voor de navy footer), in het cyaan van de oude knop */}
      <section className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className="m-0 text-[40px] font-extrabold leading-[1.12]">Running something else entirely?</h2>
            <p className="mb-0 mt-3.5 max-w-[600px] text-[19px] leading-[1.55]">
              The method does not depend on the instrument. Tell us what you run and we will tell you whether we are useful
              to you.
            </p>
          </div>
          <Pill href={LINKS.contact} tone="navy" size="cta" onClick={() => trackCTAClick("Talk to us", PLEK)}>
            Talk to us
          </Pill>
        </Container>
      </section>
    </Shell2027>
  );
}
