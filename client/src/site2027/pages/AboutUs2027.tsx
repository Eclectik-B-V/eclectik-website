import { trackCTAClick } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, PageIntro, Pill } from "../components/ui";
import { LINKS } from "../links";

// About us: nieuw jasje van de oude pagina (client/src/pages/AboutUs.tsx). Zelfde secties, volgorde en
// tekst, met de bouwstenen en maatvoering van ontwerp B. Olivier kijkt de inhoud later zelf na.

// Kop van een sectie: op een telefoon 28 px, vanaf md de 42 px van B. break-words voor 320 px.
const H2 = "mb-5 mt-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]";
const BODY = "m-0 max-w-[720px] text-[18px] leading-[1.6] text-ec-body";

// De vijf stappen van de vaste volgorde, letterlijk de stapnamen uit de alinea erboven.
const SEQUENCE = [
  "Data feasibility check",
  "Privacy sign-off",
  "Digital signals analytics",
  "Econometric modelling",
  "Financial modelling",
];

const PEOPLE = [
  {
    name: "Manish Goel",
    role: "Senior Advisor, AI Insights & Impact",
    rand: "border-t-ec-sky",
    body: "Former Senior Partner at Korn Ferry (Workplace Analytics), co-founder and CEO of TrustSphere (applied network analytics), and PwC Consulting (strategic change, financial services).",
  },
  {
    name: "Marco van Gelder",
    role: "Chief Strategy & Innovation Officer",
    rand: "border-t-ec-teal",
    body: "Researcher at Tilburg University (workplace innovation), former global lead Viva Insights at Veldhoen + Company, strategic advisor to the CHRO of KPN, co-founder of TimeGrip.",
  },
];

const COMMITMENTS = [
  {
    label: "Agnostic",
    rand: "border-t-ec-sky",
    body: "We do not sell what we measure, and no licence revenue rides on the answer.",
  },
  {
    label: "Independent",
    rand: "border-t-ec-teal",
    body: "We did not build your rollout, so there is nothing for us to defend when the numbers disappoint.",
  },
  {
    label: "Scientific",
    rand: "border-t-ec-red",
    body: "The method is fixed before the result.",
  },
];

const KAART = "min-w-0 rounded-xl border border-t-8 border-ec-line-3 bg-white p-[30px]";

export default function AboutUs2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="about" />

      {/* Opening: wie er achter het getal staat */}
      <PageIntro eyebrow="About us" title="The people behind the number.">
        <p className="m-0">
          Eclectik is an independent AI transformation measurement specialist. We answer one question for
          organisations investing in AI: is it working, in the P&amp;L and in how people actually do their work.
          Partners deliver the transformation; we prove whether it works.
        </p>
      </PageIntro>

      {/* De methode, met de volgorde zichtbaar gemaakt */}
      <section className="bg-white py-[88px]">
        <Container>
          <h2 className={H2}>How we work</h2>
          <p className="m-0 max-w-[760px] text-[18px] leading-[1.6] text-ec-body">
            Every engagement follows the same fixed sequence: a data feasibility check, privacy sign-off, digital
            signals analytics on your own telemetry, econometric modelling with counterfactual estimation, and
            financial modelling that turns effect into money. The method is fixed before the result. Cohorts are named
            in advance, one outcome definition holds throughout, and if a finding would not survive review, we do not
            claim it.
          </p>
          <ol className="m-0 mt-11 grid list-none grid-cols-1 gap-7 p-0 sm:grid-cols-3 lg:grid-cols-5">
            {SEQUENCE.map((step, i) => (
              <li key={step} className="min-w-0 border-t-[6px] border-ec-sky pt-5">
                <span className="mb-2 block text-[13px] font-extrabold tracking-[2.5px] text-ec-body">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="block break-words text-[19px] font-extrabold leading-[1.25]">{step}</span>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* De twee namen, en het team eromheen */}
      <section className="bg-ec-cream py-[88px]">
        <Container>
          <h2 className={`${H2} mb-10`}>Who we are</h2>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {PEOPLE.map((p) => (
              <div key={p.name} className={`${KAART} ${p.rand}`}>
                <h3 className="mb-1.5 mt-0 break-words text-[26px] font-extrabold leading-[1.2]">{p.name}</h3>
                <p className="mb-4 mt-0 text-[13px] font-bold uppercase tracking-[2px] text-ec-body">{p.role}</p>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{p.body}</p>
              </div>
            ))}
          </div>
          <p className="mb-0 mt-11 max-w-[720px] border-l-4 border-ec-red pl-6 text-[19px] leading-[1.55]">
            Around them works a cross-disciplinary, global team: AI strategists, HR and workforce consultants, data
            scientists, economists and technologists, working across all AI platforms.
          </p>
        </Container>
      </section>

      {/* De drie beloften */}
      <section className="bg-white py-[88px]">
        <Container>
          <h2 className={`${H2} mb-10`}>Our commitments</h2>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
            {COMMITMENTS.map((c) => (
              <div key={c.label} className={`${KAART} ${c.rand}`}>
                <p className="mb-3 mt-0 break-words text-[28px] font-extrabold leading-[1.1]">{c.label}</p>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{c.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Waar we mee samenwerken */}
      <section className="bg-ec-cream py-[88px]">
        <Container>
          <h2 className={H2}>Partnerships</h2>
          <p className={BODY}>
            Microsoft partner (UK, CH, NL, US and beyond), with joint engagements alongside our consulting partners.
          </p>
        </Container>
      </section>

      {/* Slotband: cyaan voor de navy footer, met de navy pilknop */}
      <section className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <h2 className="m-0 min-w-0 flex-[1_1_480px] break-words text-[28px] font-extrabold leading-[1.12] md:text-[40px]">
            Wondering whether your transformation would survive measurement?
          </h2>
          <Pill href={LINKS.contact} tone="navy" size="cta" onClick={() => trackCTAClick("Talk to us", "about")}>
            <span>Talk to us</span>
            <span aria-hidden="true" className="ml-2">
              →
            </span>
          </Pill>
        </Container>
      </section>
    </Shell2027>
  );
}
