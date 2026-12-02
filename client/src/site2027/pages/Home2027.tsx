import HeroVideo from "@/components/site/HeroVideo";
import { heroPaddingTop } from "../components/Header2027";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, Pill, SmartLink, TrackPill } from "../components/ui";
import { LINKS } from "../links";
import { VOORLOPIG } from "../voorlopig";
import { zurichVoorbij } from "../zurich";

// Homepage van ontwerp B, secties in de volgorde van de export.

const Arrow = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

type Track = {
  no: string;
  naam: string;
  kleur: string;
  href: string;
  vraag: string;
  tekst: string;
  voor: string;
  metLabel: string;
  met: string;
  eerste: string;
  label?: string;
};

const TRACKS: Track[] = [
  {
    no: "01",
    naam: "Measure it",
    kleur: "bg-ec-yellow",
    href: LINKS.measureIt,
    vraag: "What is AI doing to the work, and for whom?",
    tekst:
      "We collect and read the data that shows where you stand, per group, on the platform you already run. The BMAI canvas puts it on one page, with an owner for each part.",
    voor: "Business owners, HR and people leads",
    metLabel: "INCLUDES",
    met: "CSM and PSC services on Glint, Seer or your own platform, plus the BMAI canvas",
    eerste: "The BMAI canvas",
    label: "Free canvas",
  },
  {
    no: "02",
    naam: "Steer it",
    kleur: "bg-ec-teal",
    href: LINKS.steerIt,
    vraag: "Are insights turning into action, and are people moving with the change?",
    tekst:
      "We connect employee insights, communication and action planning to help organisations steer their transformation while it is still happening. Working with platforms such as Viva Glint, Workvivo and Seer, we help turn feedback into meaningful action.",
    voor: "Internal communications, HR and transformation leaders",
    metLabel: "WITH",
    met: "Microsoft Viva Glint, Workvivo and Seer",
    eerste: "The Action Gap Scan",
  },
  {
    no: "03",
    naam: "Prove it",
    kleur: "bg-ec-sky",
    href: LINKS.proveIt,
    vraag: "What is AI delivering in the P&L, and is behaviour changing?",
    tekst:
      "Independent evidence of financial value and behaviour change. Combining econometric modelling, people science and specialist expertise, we help organisations understand the real impact of their AI investments.",
    voor: "CFO, CIO and transformation leaders",
    metLabel: "WITH",
    met: VOORLOPIG.partnerNamen,
    eerste: "A two-week feasibility check",
  },
];

const FeitRegel = ({ label, tekst }: { label: string; tekst: string }) => (
  <div>
    <div className="text-xs font-bold tracking-[1.5px] text-ec-body">{label}</div>
    <div className="mt-[3px] text-[15px] font-semibold">{tekst}</div>
  </div>
);

function TrackKaart({ t }: { t: Track }) {
  return (
    <article className="relative flex flex-[1_1_320px] flex-col overflow-hidden rounded-xl border border-ec-line-3 bg-white">
      <div className={`h-2.5 ${t.kleur}`} />
      {t.label && (
        <div className="absolute right-[22px] top-[30px] rotate-[4deg] rounded-md bg-ec-yellow px-3 py-[7px] text-[13px] font-extrabold text-ec-navy">
          {t.label}
        </div>
      )}
      <div className="flex grow flex-col gap-[18px] px-[30px] pb-[30px] pt-8">
        <div className="text-[15px] font-extrabold tracking-[2px] text-ec-body">{t.no}</div>
        <h3 className="m-0 text-[34px] font-extrabold">{t.naam}</h3>
        <p className="m-0 text-xl font-bold leading-[1.35]">{t.vraag}</p>
        <p className="m-0 text-base leading-[1.6] text-ec-body">{t.tekst}</p>
        <div className="mt-auto flex flex-col gap-3 border-t border-ec-line pt-[18px]">
          <FeitRegel label="FOR" tekst={t.voor} />
          <FeitRegel label={t.metLabel} tekst={t.met} />
          <FeitRegel label="FIRST STEP" tekst={t.eerste} />
        </div>
        <SmartLink
          href={t.href}
          className="flex items-center gap-2.5 self-start rounded-full bg-ec-navy px-[22px] py-3.5 text-[15px] font-bold text-white no-underline hover:opacity-90"
        >
          Explore {t.naam} <Arrow />
        </SmartLink>
      </div>
    </article>
  );
}

const SAMEN = [
  { naam: "Measure", kleur: "border-ec-yellow", tekst: "See where you stand and who owns what." },
  { naam: "Steer", kleur: "border-ec-teal", tekst: "Adjust while the change is still happening." },
  { naam: "Prove", kleur: "border-ec-sky", tekst: "Show what it was worth, with evidence that holds." },
];

const CIJFERS = [
  { n: "3×", t: "Leaders underestimate employee AI use (McKinsey)" },
  { n: "57%", t: "of employees hide their AI use from their employer (KPMG, n=48k)" },
  { n: "12%", t: "of CEOs can show AI delivered both cost and revenue benefit (PwC)" },
  { n: "42%", t: "of AI initiatives are abandoned before value (S&P Global)" },
];

const WAAROM = [
  {
    label: "AGNOSTIC",
    kop: VOORLOPIG.nietVerkopenClaim,
    tekst: "Copilot, Viva Glint, Workvivo Seer or something you built yourself: the method does not change.",
  },
  {
    label: "INDEPENDENT",
    kop: "Evidence comes first.",
    tekst: "Our analysis is driven by the data, not by technology adoption targets or commercial outcomes.",
  },
  {
    label: "SCIENTIFIC",
    kop: "Scientifically grounded. Transparent by design.",
    tekst:
      "We apply established research methods, define our assumptions upfront and make clear what the evidence can and cannot tell us.",
  },
];

export default function Home2027() {
  return (
    <Shell2027 page="home">
      <PaginaMeta pagina="home" />

      {/* Hero: de video van www met het verloop van ontwerp B erover, de header
          ligt er absoluut overheen. De export had hier een stilstaand beeld uit
          de video, omdat die geen scripts kende; Olivier koos op 1 december 2026
          voor B met de video. Geen z-index op de sectie, anders schuift hij over
          de header. */}
      <section
        className="relative overflow-hidden bg-ec-navy text-ec-on-dark"
        style={{ paddingTop: heroPaddingTop(88) }}
      >
        <HeroVideo />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(rgba(10,15,31,.5),rgba(10,15,31,.86))" }}
        />
        <Container className="relative flex flex-col items-center gap-[22px] pb-[72px] text-center">
          <div className="text-sm font-semibold tracking-[3px] text-ec-sky">INDEPENDENT AI TRANSFORMATION ASSURANCE</div>
          <h1 className="m-0 max-w-[900px] text-[clamp(40px,6vw,72px)] font-extrabold leading-[1.05] tracking-[-1.4px] text-ec-on-dark">
            Is your AI transformation
            <br /> <span className="text-ec-yellow">actually working?</span>
          </h1>
          <p className="m-0 max-w-[640px] text-[22px] leading-normal text-[#c9d3ea]">
            Measure it. Steer it. Prove it. Three ways to find out, in your people and in the P&amp;L.
          </p>
          <div className="mt-[18px] flex flex-wrap justify-center gap-3.5">
            <TrackPill no="01" label="Measure it" href={LINKS.measureIt} tone="yellow" size="lg" />
            <TrackPill no="02" label="Steer it" href={LINKS.steerIt} tone="teal" size="lg" />
            <TrackPill no="03" label="Prove it" href={LINKS.proveIt} tone="cyan" size="lg" />
          </div>
        </Container>
      </section>

      <section id="tracks" className="bg-white pb-24 pt-[88px]">
        <Container>
          <div className="mb-12 flex max-w-[720px] flex-col gap-3.5">
            <Eyebrow>ONE QUESTION, THREE WAYS IN</Eyebrow>
            <h2 className="m-0 text-[44px] font-extrabold leading-[1.1]">Measure it. Steer it. Prove it.</h2>
            <p className="m-0 text-[19px] leading-[1.55] text-ec-body">
              Start where your question is. Each track has one clear first step, and they build on each other.
            </p>
          </div>
          <div className="flex flex-wrap items-stretch gap-7">
            {TRACKS.map((t) => (
              <TrackKaart key={t.no} t={t} />
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-ec-cream py-16">
        <Container className="flex flex-wrap items-center gap-x-14 gap-y-8">
          <h2 className="m-0 flex-[1_1_300px] text-[30px] font-extrabold leading-[1.2]">
            Most organisations start in one track and end up using all three.
          </h2>
          <div className="flex flex-[2_1_520px] flex-wrap gap-4">
            {SAMEN.map((s) => (
              <div key={s.naam} className={`flex-[1_1_160px] rounded-xl border-t-[6px] bg-white px-[22px] py-5 ${s.kleur}`}>
                <div className="text-lg font-extrabold">{s.naam}</div>
                <div className="mt-1.5 text-[15px] leading-normal text-ec-body">{s.tekst}</div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-ec-navy py-[88px] text-ec-on-dark">
        <Container>
          <h2 className="m-0 mb-11 text-[40px] font-extrabold text-white">The measurement gap is real</h2>
          <div className="flex flex-wrap gap-x-10 gap-y-9">
            {CIJFERS.map((c) => (
              <div key={c.n} className="flex-[1_1_220px]">
                <div className="text-[60px] font-extrabold leading-none text-ec-yellow">{c.n}</div>
                <p className="m-0 mt-3.5 text-base leading-normal text-[#c9d3ea]">{c.t}</p>
              </div>
            ))}
          </div>
          <p className="m-0 mt-12 text-xl font-bold text-ec-sky">Independent evidence helps close the gap.</p>
        </Container>
      </section>

      <section id="why" className="bg-white py-[88px]">
        <Container>
          <Eyebrow>WHY THE ANSWER HOLDS</Eyebrow>
          <h2 className="mx-0 mb-11 mt-3.5 text-[40px] font-extrabold">Agnostic. Independent. Scientific.</h2>
          <div className="flex flex-wrap gap-7">
            {WAAROM.map((w) => (
              <div key={w.label} className="flex-[1_1_300px] rounded-xl bg-ec-cream p-[30px]">
                <div className="text-xs font-bold tracking-[2px] text-ec-body">{w.label}</div>
                <h3 className="mx-0 mb-3 mt-2.5 text-[22px] font-extrabold">{w.kop}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{w.tekst}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {!zurichVoorbij(new Date()) && (
        <section id="event" className="bg-ec-yellow py-[72px]">
          <Container className="flex flex-wrap items-center justify-between gap-x-12 gap-y-7">
            <div className="flex-[1_1_480px]">
              <h2 className="m-0 text-4xl font-extrabold leading-[1.15]">Is your AI transformation actually working?</h2>
              <p className="m-0 mt-3.5 max-w-[620px] text-lg leading-[1.55]">
                Come and find out on 28 January in Zurich, at a roundtable with {VOORLOPIG.partnerNamenZurich}. Places are limited.
              </p>
            </div>
            <Pill href={LINKS.zurichEvent} tone="navy" size="xl">
              Join the Jan 28 Zurich event
            </Pill>
          </Container>
        </section>
      )}
    </Shell2027>
  );
}
