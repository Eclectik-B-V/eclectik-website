import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, PageIntro, Pill } from "../components/ui";
import { LINKS } from "../links";

// Sectors: nieuw jasje van de oude pagina (client/src/pages/Sectors.tsx). Zelfde secties, volgorde en
// tekst, met de bouwstenen en maatvoering van ontwerp B. De iconen van de oude pagina vervallen.

const SECTORS = [
  {
    name: "Manufacturing & Industrial",
    description:
      "Optimizing production lines and predictive maintenance with AI-driven insights.",
    rand: "border-t-ec-sky",
  },
  {
    name: "Agriculture & Food",
    description:
      "Enhancing yield prediction and supply chain efficiency through data analytics.",
    rand: "border-t-ec-teal",
  },
  {
    name: "Telecommunications",
    description:
      "Improving network reliability and customer experience with real-time telemetry.",
    rand: "border-t-ec-red",
  },
  {
    name: "Utilities & Energy",
    description:
      "Balancing grid loads and forecasting demand with advanced machine learning models.",
    rand: "border-t-ec-sky",
  },
  {
    name: "Transport",
    description:
      "Streamlining logistics and fleet management for maximum operational efficiency.",
    rand: "border-t-ec-teal",
  },
  {
    name: "Ecommerce & Retail",
    description:
      "Personalizing customer journeys and optimizing inventory with predictive AI.",
    rand: "border-t-ec-red",
  },
  {
    name: "Finance",
    description:
      "Detecting fraud and automating risk assessment with secure AI frameworks.",
    rand: "border-t-ec-sky",
  },
  {
    name: "Life Sciences",
    description:
      "Accelerating drug discovery and clinical trials through data-driven innovation.",
    rand: "border-t-ec-teal",
  },
];

// "Transformation" is op een telefoon breder dan de kop in de standaardmaat, dus daar een kleinere maat.
export default function Sectors2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="sectors" />

      <PageIntro
        eyebrow="Sectors"
        title="Industry-Specific AI Transformation"
        titleClassName="text-[28px] min-[360px]:text-[34px] min-[480px]:text-[clamp(42px,5.6vw,72px)]"
      >
        <p className="m-0">
          We bring deep domain expertise to every engagement, tailoring our AI
          solutions to the unique challenges and opportunities of your sector.
        </p>
      </PageIntro>

      {/* De acht sectoren */}
      <section className="bg-white py-[88px]">
        <Container>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {SECTORS.map(s => (
              <div
                key={s.name}
                className={`min-w-0 rounded-xl border border-t-8 border-ec-line-3 bg-white p-[30px] ${s.rand}`}
              >
                <h3 className="mb-3 mt-0 break-words text-[24px] font-extrabold leading-[1.2]">
                  {s.name}
                </h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">
                  {s.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mx-auto mt-[72px] max-w-[760px] text-center">
            <h2 className="mb-4 mt-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]">
              Don't see your sector?
            </h2>
            <p className="mb-9 mt-0 text-[19px] leading-[1.55] text-ec-body">
              Our AI methodologies are adaptable across industries. Let's
              discuss how we can apply our "What if? We can." approach to your
              specific challenges.
            </p>
            <Pill
              href={LINKS.contact}
              tone="navy"
              size="cta"
              className="max-w-full text-center"
            >
              <span>Contact us to discuss your needs</span>
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Pill>
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
