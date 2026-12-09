import { heroPaddingTop } from "../components/Header2027";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, HANDWRITTEN, Pill, SmartLink } from "../components/ui";
import { IMG } from "../assets";
import { LINKS } from "../links";
import { KRAFT, Tape } from "./bmai/papier";

// Measure it van ontwerp B, secties in de volgorde van de export.

const MEASURES = [
  {
    no: "01",
    titel: "Reach",
    tekst:
      "Who is actually reached, segment by segment, frontline included. You cannot measure impact on people you never reached.",
  },
  {
    no: "02",
    titel: "Use",
    tekst:
      "Who works differently now, and who only has a licence. Usage that goes up while the work stays the same is not impact.",
  },
  {
    no: "03",
    titel: "Experience",
    tekst: "Where AI lands as a resource, where it lands as an extra demand, and for whom.",
  },
];

const DISCIPLINES = [
  {
    label: "CUSTOMER SUCCESS · CSM",
    titel: "Getting the platform used, and used well.",
    tekst:
      "Cycle design, configuration that holds up, manager enablement, and reporting that ties sentiment back to the outcomes the board asked about.",
  },
  {
    label: "PEOPLE SCIENCE · PSC",
    titel: "Reading what the data is actually saying.",
    tekst:
      "Survey science, behavioural science and the judgement to separate a real signal from a seasonal wobble, whatever instrument produced it.",
  },
];

const KAART = "flex flex-1 basis-[300px] flex-col gap-3.5 rounded-xl p-[30px]";
const KAART_LINK = "mt-auto text-base font-bold text-ec-yellow";

const NEXT = [
  { titel: "Measure it", tekst: "Shows where you stand, per group.", kleur: "border-t-ec-yellow", href: null },
  { titel: "Steer it", tekst: "Adjusts while the change is still happening.", kleur: "border-t-ec-teal", href: LINKS.steerIt },
  { titel: "Prove it", tekst: "Shows what AI caused, and what it is worth.", kleur: "border-t-ec-sky", href: LINKS.proveIt },
];

const NEXT_BASIS = "flex-1 basis-40 rounded-xl border-t-[6px] bg-ec-cream px-[22px] py-5 no-underline";

function NextBody({ titel, tekst }: { titel: string; tekst: string }) {
  return (
    <>
      <div className="text-lg font-extrabold text-ec-navy">{titel}</div>
      <div className="mt-1.5 text-[15px] leading-normal text-ec-body">{tekst}</div>
    </>
  );
}

const STAP_LABEL = "self-start rounded-full px-3.5 py-1.5 text-sm font-extrabold";
const STAP_KAART = "flex flex-1 basis-[260px] flex-col gap-3.5 rounded-xl border border-ec-line-3 bg-white p-8";

export default function MeasureIt2027() {
  return (
    <Shell2027 page="measureIt">
      <PaginaMeta pagina="measureIt" />

      {/* Hero: navy met foto en verloop van links naar rechts, de header ligt er absoluut overheen */}
      <section
        className="bg-ec-navy bg-cover bg-right text-ec-on-dark"
        style={{
          backgroundImage: `linear-gradient(to right,rgba(25,39,61,.95) 0%,rgba(25,39,61,.86) 42%,rgba(25,39,61,.25) 78%,rgba(25,39,61,.05) 100%),url(${IMG.heroMeasure})`,
          paddingTop: heroPaddingTop(96),
        }}
      >
        <Container className="pb-28">
          <div className="flex max-w-[660px] flex-col gap-6">
            <div className="text-[13px] font-bold tracking-[3px] text-ec-yellow">MEASURE IT</div>
            <h1 className="m-0 text-[clamp(40px,5vw,64px)] font-extrabold leading-[1.06] tracking-[-1.2px] text-white">
              What is AI doing to the work, <span className="text-ec-yellow">and for whom?</span>
            </h1>
            <p className="m-0 max-w-[560px] text-xl leading-[1.55] text-[#e3e9f5]">
              For some groups AI is a resource. For others it is one more demand. Which one dominates differs per group,
              so it has to be measured, not assumed.
            </p>
            <div className="mt-2 flex flex-wrap gap-3.5">
              <Pill href={LINKS.bmai} tone="yellow">
                Start with the BMAI canvas
              </Pill>
              <Pill href={LINKS.contact} tone="ghost">
                Talk to us about your data
              </Pill>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-[88px]">
        <Container>
          <div className="mb-12 max-w-[760px]">
            <Eyebrow>WHAT WE MEASURE</Eyebrow>
            <h2 className="mb-4 mt-3.5 max-w-[700px] text-[42px] font-extrabold leading-[1.12]">Three things worth knowing, per group</h2>
            <p className="m-0 text-[19px] leading-[1.55] text-ec-body">
              Rollout numbers tell you what was implemented. They do not tell you which group it helps and which group it
              burdens.
            </p>
          </div>
          <div className="flex flex-wrap gap-7">
            {MEASURES.map((m) => (
              <div
                key={m.no}
                className="flex-1 basis-[300px] rounded-xl border border-t-8 border-ec-line-3 border-t-ec-yellow p-[30px]"
              >
                <div className="text-[15px] font-extrabold tracking-[2px] text-ec-body">{m.no}</div>
                <h3 className="mb-3 mt-2.5 text-[26px] font-extrabold">{m.titel}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{m.tekst}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="platforms" className="bg-ec-navy py-[88px] text-ec-on-dark">
        <Container>
          <div className="mb-12 max-w-[780px]">
            <Eyebrow tone="onDark">DATA AND PLATFORMS</Eyebrow>
            <h2 className="mb-4 mt-3.5 max-w-[700px] text-[42px] font-extrabold leading-[1.12] text-white">
              The platform is the means, not the point.
            </h2>
            <p className="m-0 text-[19px] leading-[1.55] text-[#c9d3ea]">
              We partner with Microsoft on Viva Glint and with Workvivo on Seer, supporting organisations in getting more
              value from their listening platforms. Our measurement approach is platform agnostic, and our analysis is
              driven by evidence, independently of commercial partner arrangements.
            </p>
          </div>
          <div className="flex flex-wrap gap-6">
            <div className={`${KAART} bg-[#223250]`}>
              <div className="flex h-[72px] items-center">
                <img src={IMG.glintLogoWhite} alt="Microsoft Viva Glint" className="block h-[72px] w-auto" />
              </div>
              <h3 className="m-0 text-[22px] font-extrabold text-white">On Viva Glint</h3>
              <p className="m-0 text-base leading-[1.6] text-[#d5dbea]">
                Expert Customer Success and People Science services across the Viva Glint platform, including employee
                engagement, lifecycle surveys, 360 feedback, survey design, technical advisory, insights and manager
                enablement.
              </p>
              <SmartLink href={LINKS.glintSupport} className={KAART_LINK}>
                Glint support
              </SmartLink>
            </div>
            <div className={`${KAART} bg-[#223250]`}>
              <div className="flex h-[72px] items-center">
                <img src={IMG.seerLogoWhite} alt="Seer by Workvivo" className="block h-[34px] w-auto" />
              </div>
              <h3 className="m-0 text-[22px] font-extrabold text-white">On Workvivo Seer</h3>
              <p className="m-0 text-base leading-[1.6] text-[#d5dbea]">
                Customer Success and People Science advisory for Workvivo Seer, including employee listening programme
                design, adoption measurement, insights and action planning.
              </p>
              <SmartLink href={LINKS.seerSupport} className={KAART_LINK}>
                Seer support
              </SmartLink>
            </div>
            <div className={`${KAART} border border-dashed border-[rgba(234,240,255,0.5)]`}>
              <div className="flex h-[72px] items-center text-[44px] font-extrabold leading-none text-ec-yellow">?</div>
              <h3 className="m-0 text-[22px] font-extrabold text-white">On something else</h3>
              <p className="m-0 text-base leading-[1.6] text-[#d5dbea]">
                Using a different employee listening platform? Our People Science and measurement expertise can be
                applied across platforms. Let's explore how we can work with your existing data.
              </p>
              <SmartLink href={LINKS.contact} className={KAART_LINK}>
                Tell us what you run
              </SmartLink>
            </div>
          </div>
          <p className="mb-0 mt-9 max-w-[780px] text-base leading-[1.6] text-[#c9d3ea]">
            We read usage and telemetry data alongside it, such as the Copilot Dashboard and Viva Insights, with the same
            method.
          </p>
        </Container>
      </section>

      <section className="bg-white py-[88px]">
        <Container>
          <Eyebrow>WHO DOES THE WORK</Eyebrow>
          <h2 className="mb-11 mt-3.5 text-[42px] font-extrabold leading-[1.12]">Two disciplines, one team</h2>
          <div className="flex flex-wrap gap-7">
            {DISCIPLINES.map((d) => (
              <div key={d.label} className="flex-1 basis-[440px] rounded-xl bg-ec-cream p-9">
                <div className="text-xs font-bold tracking-[2px] text-ec-body">{d.label}</div>
                <h3 className="mb-3 mt-2.5 text-[26px] font-extrabold leading-[1.2]">{d.titel}</h3>
                <p className="m-0 text-[17px] leading-[1.6] text-ec-body">{d.tekst}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="steps" className="overflow-x-clip bg-ec-cream py-[88px]">
        <Container>
          <Eyebrow>HOW TO START</Eyebrow>
          <h2 className="mb-11 mt-3.5 text-[42px] font-extrabold leading-[1.12]">Start with one page</h2>
          <div className="flex flex-wrap items-stretch gap-7">
            {/* Stap 1 is BMAI, dus een stuk brown paper met tape, in de stijl van de BMAI-pagina. */}
            <div className={`relative flex flex-[1.4_1_400px] flex-col gap-3.5 rounded-[3px] px-8 pt-10 shadow-[0_1px_2px_rgba(60,36,8,0.22),0_18px_28px_-18px_rgba(60,36,8,0.7)] ${KRAFT}`}>
              <Tape className="-left-9 -top-2 -rotate-[40deg]" />
              <Tape className="-right-9 -top-2 rotate-[40deg]" />
              <div className={`${STAP_LABEL} bg-ec-navy text-ec-yellow`}>Step 1</div>
              <h3 className="m-0 text-[30px] font-extrabold leading-[1.15]">The BMAI canvas</h3>
              <p className="m-0 text-[17px] leading-[1.6]">
                Put people, process and technology on one page and name one owner for each. You see what is worth
                measuring before anything is configured.
              </p>
              <p className="m-0 text-[17px] font-bold leading-[1.6]">
                Start independently with the free BMAI canvas, use our self-service workshop guide, or work with Eclectik
                in a facilitated BMAI workshop.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <SmartLink
                  href={LINKS.bmai}
                  className="rounded-xl bg-ec-navy px-6 py-3.5 text-base font-bold text-white no-underline"
                >
                  Go to BMAI
                </SmartLink>
                <span className={`${HANDWRITTEN} -rotate-2 text-[26px] font-bold`}>
                  three ways to start
                </span>
              </div>
              <img
                src={IMG.illustrationWall}
                alt="Three colleagues sticking notes on the canvas poster"
                className="mt-auto block h-auto w-full max-w-[420px] self-center"
              />
            </div>
            <div className={STAP_KAART}>
              <div className={`${STAP_LABEL} bg-ec-cream text-ec-navy`}>Step 2</div>
              <h3 className="m-0 text-[26px] font-extrabold">Collect</h3>
              <p className="m-0 text-base leading-[1.6] text-ec-body">
                Gather the data on the platform you already run. A targeted pulse rather than the annual survey.
              </p>
            </div>
            <div className={STAP_KAART}>
              <div className={`${STAP_LABEL} bg-ec-cream text-ec-navy`}>Step 3</div>
              <h3 className="m-0 text-[26px] font-extrabold">Read</h3>
              <p className="m-0 text-base leading-[1.6] text-ec-body">
                We read the results per group and tell you where things are heading, and what the data cannot tell you.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-[72px]">
        <Container className="flex flex-wrap items-center gap-x-14 gap-y-8">
          <h2 className="m-0 flex-1 basis-[300px] text-[30px] font-extrabold leading-[1.2]">
            Where Measure it stops, and what comes next
          </h2>
          <div className="flex flex-[2_1_520px] flex-wrap gap-4">
            {NEXT.map((n) =>
              n.href ? (
                <SmartLink key={n.titel} href={n.href} className={`${NEXT_BASIS} ${n.kleur}`}>
                  <NextBody titel={n.titel} tekst={n.tekst} />
                </SmartLink>
              ) : (
                <div key={n.titel} className={`${NEXT_BASIS} ${n.kleur}`}>
                  <NextBody titel={n.titel} tekst={n.tekst} />
                </div>
              ),
            )}
          </div>
        </Container>
      </section>

      <section id="start" className="bg-ec-yellow py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="flex-1 basis-[480px]">
            <h2 className="m-0 text-[40px] font-extrabold leading-[1.12]">Find out what AI is doing to the work.</h2>
            <p className="mb-0 mt-3.5 max-w-[600px] text-[19px] leading-[1.55]">
              Start with the BMAI canvas, or tell us what data you already have.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Pill href={LINKS.bmai} tone="navy" size="cta">
              Start with the BMAI canvas
            </Pill>
            <Pill href={LINKS.contact} tone="white" size="cta">
              Talk to us about your data
            </Pill>
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
