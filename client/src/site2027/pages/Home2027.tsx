import HeroVideo from "@/components/site/HeroVideo";
import { heroPaddingTop } from "../components/Header2027";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, Pill, SmartLink } from "../components/ui";
import { LINKS } from "../links";
import { VOORLOPIG } from "../voorlopig";
import { BANDEN } from "./bmai/data";
import { KRAFT, Tape } from "./bmai/papier";

// Homepage van ontwerp B, ingekort op verzoek van Olivier en Marco (9 december 2026):
// een hero met alleen de vraag, de drie tracks, en een blok dat BMAI introduceert.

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
        {/* Zichtbaar alleen "Explore"; het aria-label noemt de track, zodat de drie links voor een schermlezer verschillen. */}
        <SmartLink
          href={t.href}
          aria-label={`Explore ${t.naam}`}
          className="flex items-center gap-2.5 self-start rounded-full bg-ec-navy px-[22px] py-3.5 text-[15px] font-bold text-white no-underline hover:opacity-90"
        >
          Explore <Arrow />
        </SmartLink>
      </div>
    </article>
  );
}

// Het canvas in het klein: een wit vel dat met tape op het brown paper hangt, met per band een post-it.
const SCHEEF = ["-rotate-3", "rotate-2", "-rotate-2"];

function CanvasKaart() {
  return (
    <div className="bmai-vel relative w-full max-w-[520px] rotate-1">
      <Tape className="-left-9 -top-2 -rotate-[40deg]" />
      <Tape className="-right-9 -top-2 rotate-[40deg]" />
      <div className="border-b border-ec-line-3 px-7 py-4 text-xs font-bold tracking-[2px] text-ec-body">
        THE BMAI CANVAS
      </div>
      <ol className="m-0 list-none p-0">
        {BANDEN.map((b, i) => {
          const [no, ...naam] = b.titel.split(" ");
          return (
            <li key={b.titel} className="flex items-start gap-[18px] border-b border-ec-line px-7 py-[22px]">
              <span
                aria-hidden="true"
                className={`bmai-postit flex h-12 w-12 shrink-0 items-center justify-center text-xl font-extrabold ${b.kleur} ${SCHEEF[i]}`}
              >
                {no}
              </span>
              <div className="min-w-0 grow">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="m-0 text-xl font-extrabold">{naam.join(" ")}</h3>
                  <span className="hidden items-baseline gap-2 text-[11px] font-bold tracking-[1.5px] text-ec-body sm:flex">
                    OWNER <span aria-hidden="true" className="inline-block h-px w-[88px] bg-ec-navy/40" />
                  </span>
                </div>
                <p className="m-0 mt-1.5 text-[15px] leading-normal text-ec-body">{b.tekst}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <div className="px-7 py-4 text-sm font-semibold">Context, governance and measures sit around the bands.</div>
    </div>
  );
}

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
        style={{ paddingTop: heroPaddingTop(132) }}
      >
        <HeroVideo />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "linear-gradient(rgba(10,15,31,.5),rgba(10,15,31,.86))" }}
        />
        <Container className="relative flex flex-col items-center pb-[132px] text-center">
          <h1 className="m-0 max-w-[900px] text-[clamp(40px,6vw,72px)] font-extrabold leading-[1.05] tracking-[-1.4px] text-ec-on-dark">
            Is your AI transformation
            <br /> <span className="text-ec-yellow">actually working?</span>
          </h1>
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

      {/* BMAI is de ingang voor nieuwe klantrelaties, daarom het enige blok onder de tracks.
          "Let's BMAI" is de slogan van Marco. Het blok heeft het brown paper van de BMAI-pagina. */}
      <section id="bmai" className={`overflow-x-clip ${KRAFT} py-24`}>
        <Container className="flex flex-wrap items-center gap-x-16 gap-y-12">
          <div className="flex flex-[1_1_420px] flex-col gap-5">
            <Eyebrow tone="navy" weight="extrabold">
              BUSINESS MODEL AI
            </Eyebrow>
            <h2 className="m-0 break-words text-[clamp(44px,5.6vw,72px)] font-black leading-[1.04] tracking-[-1.5px]">
              Let&apos;s BMAI
            </h2>
            <p className="m-0 max-w-[520px] text-[22px] font-bold leading-[1.35]">
              Put your AI on one page. Then ask who owns it.
            </p>
            <p className="m-0 max-w-[520px] text-lg leading-[1.6]">
              BMAI (Business Model AI) is a practical framework that connects people, process and technology to business
              value. It helps organisations understand where AI creates value, where progress is blocked and who is
              responsible for moving forward.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3.5">
              <Pill href={LINKS.bmai} tone="navy" size="xl" className="gap-2.5 shadow-[0_14px_18px_-12px_rgba(60,36,8,0.75)]">
                Explore BMAI <Arrow />
              </Pill>
              <SmartLink
                href={LINKS.bmaiPoster}
                className="text-base font-bold text-ec-navy underline decoration-2 underline-offset-4 hover:opacity-80"
              >
                Download the free canvas
              </SmartLink>
            </div>
          </div>
          <div className="flex flex-[1_1_440px] justify-center">
            <CanvasKaart />
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
