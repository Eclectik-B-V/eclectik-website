import type { ReactNode } from "react";
import { heroPaddingTop } from "../components/Header2027";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Pill, SmartLink } from "../components/ui";
import { IMG } from "../assets";
import { LINKS } from "../links";
import { VOORLOPIG } from "../voorlopig";
import { zurichVoorbij } from "../zurich";
import { AGENDA, METHOD, ORGS, PROOFS, RECEIVE, RUNS, SPEAKERS } from "./proveIt/data";

// Prove it van ontwerp B, secties in de volgorde van de export.

// Kleine kapitaaltjes-label in de grijze of lichte tint, maten per gebruik.
const LABEL = "font-bold uppercase text-ec-body";

// Sectiekop: label met streep links, titel (en tekst) rechts.
function SectionHead({
  label,
  dark,
  children,
}: {
  label: ReactNode;
  dark?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="mb-12 flex flex-wrap gap-x-16 gap-y-5">
      <div
        className={`min-w-0 flex-[0_0_200px] border-t-[3px] pt-3 text-[13px] font-bold uppercase tracking-[2.5px] ${
          dark ? "border-t-ec-sky text-[#c9d3ea]" : "border-t-ec-navy text-ec-body"
        }`}
      >
        {label}
      </div>
      <div className="min-w-0 flex-[1_1_560px]">{children}</div>
    </div>
  );
}

function H2({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <h2 className={`m-0 text-[42px] font-extrabold leading-[1.12] ${dark ? "text-white" : ""}`}>{children}</h2>
  );
}

function Lead({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`mb-0 mt-3.5 max-w-[640px] text-[19px] leading-[1.55] ${dark ? "text-[#c9d3ea]" : "text-ec-body"}`}>
      {children}
    </p>
  );
}

// Rij van kaarten: een rij vanaf 1024 px, twee kolommen van 768 tot 1023 px, gestapeld eronder.
const RIJ3 = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

// Decoratief: de naam staat altijd als tekst naast de foto, dus een lege alt voorkomt dat hij dubbel wordt voorgelezen.
function Portret({ foto, maat }: { foto: string; maat: string }) {
  return <img src={foto} alt="" className={`block shrink-0 rounded-full object-cover ${maat}`} />;
}

export default function ProveIt2027() {
  return (
    <Shell2027 page="proveIt">
      <PaginaMeta pagina="proveIt" />

      {/* Hero: donker met foto, verloop van links naar rechts, de header ligt er absoluut overheen */}
      <section
        className="bg-ec-navy bg-cover bg-[right_top] text-ec-on-dark"
        style={{
          backgroundImage: `linear-gradient(to right,rgba(25,39,61,.94) 0%,rgba(25,39,61,.82) 42%,rgba(25,39,61,.2) 78%,rgba(25,39,61,0) 100%),url(${IMG.heroProve})`,
          paddingTop: heroPaddingTop(96),
        }}
      >
        <Container className="pb-[104px]">
          <div className="flex max-w-[640px] flex-col gap-6">
            <div className="text-[13px] font-semibold uppercase tracking-[3px] text-ec-sky">
              PROVE IT · INDEPENDENT AI TRANSFORMATION ASSURANCE
            </div>
            <h1 className="m-0 text-[clamp(40px,5.2vw,66px)] font-extrabold leading-[1.06] tracking-[-1.3px] text-white">
              Prove what AI delivers. In the P&amp;L, and <span className="text-ec-yellow">in your people.</span>
            </h1>
            <p className="m-0 max-w-[560px] text-xl leading-[1.55] text-[#c9d3ea]">
              Demonstrating the financial and human impact of AI transformation requires specialist expertise. We combine
              econometric modelling, people science and business insights to provide evidence that supports better
              investment decisions.
            </p>
            <div className="mt-2 flex flex-wrap gap-3.5">
              <Pill href={LINKS.feasibilityCheck} tone="cyan" size="lg">
                Start with a feasibility check
              </Pill>
              <Pill href="#proofs" tone="ghost" size="lg">
                See the two proofs
              </Pill>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-[#d9d6cc] bg-white py-11">
        <Container className="flex flex-wrap items-start gap-x-14 gap-y-6">
          <div className="min-w-0 flex-[1_1_320px]">
            <div className={`${LABEL} text-xs tracking-[2.5px]`}>WHAT YOU RECEIVE</div>
            <div className="mt-2.5 text-2xl font-extrabold leading-tight">
              An independent, evidence-based value statement your CFO can interrogate
            </div>
            <div className="mt-2.5 text-[15px] leading-normal text-ec-body">
              Modelled on your available licence, usage, telemetry, operational and financial data.
            </div>
          </div>
          <div className="grid min-w-0 flex-[2_1_560px] grid-cols-1 gap-x-8 gap-y-6 text-[17px] font-semibold leading-[1.45] sm:grid-cols-3">
            {RECEIVE.map((t, i) => (
              <div key={t} className="border-t-[3px] border-t-ec-sky pt-4">
                <div className="mb-2 text-[15px] font-extrabold tabular-nums text-[#2f6f80]">{String(i + 1).padStart(2, "0")}</div>
                {t}
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-[#d9d6cc] bg-ec-cream py-[30px]">
        <Container className="flex flex-wrap items-center gap-x-[52px] gap-y-5">
          <div className={`${LABEL} text-xs tracking-[2.5px]`}>ALONGSIDE</div>
          {VOORLOPIG.toonPartnerlogos && (
            <>
              <img src={IMG.microsoftLogo} alt="Microsoft" className="block h-[30px] w-auto" />
              <img src={IMG.pwcLogo} alt="PwC" className="block h-[46px] w-auto" />
            </>
          )}
          <div className="min-w-0 flex-[1_1_320px] text-[17px] font-semibold leading-normal">
            Working alongside leading technology and advisory partners, Eclectik brings independent measurement expertise
            to AI transformation.
          </div>
        </Container>
      </section>

      <section id="proofs" className="bg-white py-24">
        <Container>
          <SectionHead label="01 · TWO PROOFS">
            <H2>Independent evidence, on both sides</H2>
            <Lead>One question, two proofs. The financial one and the human one are read with the same discipline.</Lead>
          </SectionHead>
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
            {PROOFS.map((p) => (
              <article
                key={p.titel}
                className={`flex min-w-0 flex-col gap-4 rounded border border-[#d9d6cc] border-t-[6px] p-9 ${p.rand}`}
              >
                <div className={`${LABEL} text-xs tracking-[2.5px]`}>{p.label}</div>
                <h3 className="m-0 break-words text-[30px] font-extrabold leading-[1.18]">{p.titel}</h3>
                <p className="m-0 text-[17px] leading-[1.6]">{p.intro}</p>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{p.tekst}</p>
                <div className="mt-auto rounded bg-ec-cream px-[22px] py-5">
                  <div className={`${LABEL} text-xs tracking-[2px]`}>YOU RECEIVE</div>
                  <p className="mb-0 mt-2 text-base font-semibold leading-[1.55]">{p.ontvang}</p>
                </div>
                <div className="flex flex-wrap gap-x-7 gap-y-2 pt-1 text-[15px] font-semibold">
                  {p.voet.map((v) => (
                    <span key={v}>{v}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section id="method" className="bg-ec-cream py-24">
        <Container>
          <SectionHead label="02 · METHOD">
            <H2>The method is defined before the analysis.</H2>
            <Lead>
              We establish the research design, assumptions and analytical approach upfront, document any necessary changes
              and make the limitations of the evidence transparent.
            </Lead>
          </SectionHead>
          <div className="grid grid-cols-1 border-y border-ec-navy lg:grid-cols-3">
            {METHOD.map((m, i) => (
              <div
                key={m.no}
                className={`min-w-0 pb-[34px] pt-[30px] ${
                  i === 0 ? "lg:pr-7" : "border-t border-[#d0ccbf] lg:border-l lg:border-t-0 lg:px-7"
                }`}
              >
                <div className="text-[44px] font-extrabold leading-none tabular-nums text-[#2f6f80]">{m.no}</div>
                <h3 className="mb-2 mt-4 break-words text-[21px] font-extrabold">{m.titel}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{m.tekst}</p>
              </div>
            ))}
          </div>

          <div className="mt-11 flex flex-wrap items-center gap-x-14 gap-y-6">
            <div className={`${LABEL} min-w-0 flex-[0_0_200px] text-[13px] tracking-[2.5px]`}>OUR SPECIALIST EXPERTISE</div>
            <div className="flex min-w-0 flex-[1_1_280px] items-center gap-[18px]">
              <Portret foto={IMG.portraitManishGoel} maat="size-[72px]" />
              <div>
                <div className="text-lg font-extrabold">Manish Goel</div>
                <div className="text-[15px] leading-[1.45] text-ec-body">Senior Advisor, AI Insights &amp; Impact</div>
              </div>
            </div>
            <div className="flex min-w-0 flex-[1_1_280px] items-center gap-[18px]">
              <Portret foto={IMG.portraitEricQuintane} maat="size-[72px]" />
              <div>
                <div className="text-lg font-extrabold">{VOORLOPIG.eric.naam}</div>
                <div className="text-[15px] leading-[1.45] text-ec-body">{VOORLOPIG.eric.functie}</div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-24">
        <Container>
          <SectionHead label="03 · HOW IT RUNS">
            <H2>A structured path from feasibility to evidence.</H2>
          </SectionHead>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {RUNS.map((r) => (
              <div key={r.titel} className={`min-w-0 rounded p-[30px] ${r.stijl}`}>
                <div className={`text-[13px] font-bold tracking-[2px] ${r.kop}`}>{r.label}</div>
                <h3 className="mb-2.5 mt-3 break-words text-2xl font-extrabold">{r.titel}</h3>
                <p className={`m-0 text-base leading-[1.6] ${r.tekst}`}>{r.uitleg}</p>
              </div>
            ))}
          </div>
          <p className="mb-0 mt-7 text-[15px] leading-[1.6] text-ec-body">
            Timelines depend on data availability, project scope and agreed delivery conditions.
          </p>
        </Container>
      </section>

      <section className="bg-ec-navy py-24 text-ec-on-dark">
        <Container>
          <SectionHead dark label={`04 · WITH ${VOORLOPIG.partnerNamen}`}>
            <H2 dark>What's next, what's real, and how do people actually feel?</H2>
            <Lead dark>Three questions, three organisations. Each brings its own research to the same table.</Lead>
          </SectionHead>
          <div className="grid grid-cols-1 border-t border-t-ec-on-dark/35 lg:grid-cols-3">
            {ORGS.map((o, i) => (
              <div
                key={o.label}
                className={`min-w-0 pb-2 pt-[30px] ${
                  i === 0
                    ? "lg:pr-[30px]"
                    : "border-t border-t-ec-on-dark/20 lg:border-l lg:border-t-0 lg:border-l-ec-on-dark/20 lg:px-[30px]"
                } ${i === 2 ? "lg:pr-0" : ""}`}
              >
                <div className={`text-[13px] font-bold tracking-[2.5px] ${o.kleur}`}>{o.label}</div>
                <h3 className="mb-2.5 mt-3 break-words text-[26px] font-extrabold text-white">{o.titel}</h3>
                <p className="m-0 text-base leading-[1.6] text-[#c9d3ea]">{o.tekst}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {!zurichVoorbij(new Date()) && (
        <section id="zurich" className="bg-ec-cream py-24">
          <Container>
            <div className="grid grid-cols-1 overflow-hidden rounded border border-[#d9d6cc] bg-white lg:grid-cols-2">
              <div
                className="flex min-w-0 flex-col gap-4 bg-ec-navy bg-cover bg-[right_center] p-11 text-ec-on-dark"
                style={{
                  backgroundImage: `linear-gradient(rgba(25,39,61,.84),rgba(25,39,61,.93)),url(${IMG.zurichVisual})`,
                }}
              >
                <div className="text-[13px] font-semibold tracking-[3px] text-ec-sky">ROUNDTABLE IN ZURICH</div>
                <h2 className="m-0 text-4xl font-extrabold leading-[1.12] text-white">
                  AI and agents are reshaping the workplace
                </h2>
                <p className="m-0 text-lg leading-normal text-ec-yellow">What's next, what's real, and how do people actually feel?</p>
                <div className="mt-2 text-base leading-[1.6]">
                  <div className="font-bold text-white">Thursday, 28 January 2027</div>
                  <div>14:00 arrival, programme 14:30 to 17:00, apéro afterwards</div>
                  <div>PwC's Experience Center, Birchstrasse 160, 8050 Zürich</div>
                </div>
                <div className="text-[15px] leading-normal text-[#c9d3ea]">
                  {`A roundtable by Eclectik, ${VOORLOPIG.partnerNamenZurich}. Free to attend, in person, limited to around 15 seats.`}
                </div>
                <Pill href={LINKS.zurichEvent} tone="cyan" size="lg" className="mt-2.5 self-start">
                  Confirm your place
                </Pill>
              </div>
              <div className="flex min-w-0 flex-col p-11">
                <div className={`${LABEL} mb-2 text-xs tracking-[2.5px]`}>THE AFTERNOON</div>
                {AGENDA.map((a, i) => (
                  <div
                    key={a.tijd}
                    className={`flex gap-5 border-t border-[#d9d6cc] py-3.5 text-base ${
                      i === AGENDA.length - 1 ? "border-b" : ""
                    }`}
                  >
                    <span className="flex-[0_0_56px] font-extrabold tabular-nums">{a.tijd}</span>
                    <span className="min-w-0 flex-1 font-bold">{a.titel}</span>
                    {a.wie && <span className={`${LABEL} shrink-0 text-xs tracking-[2px]`}>{a.wie}</span>}
                  </div>
                ))}
                <div className={`${LABEL} mb-3 mt-7 text-xs tracking-[2.5px]`}>SPEAKERS</div>
                <div className="grid grid-cols-1 gap-x-8 gap-y-3.5 text-[15px] leading-[1.45] sm:grid-cols-2">
                  {SPEAKERS.map((s) => (
                    <div key={s.naam} className="flex min-w-0 items-center gap-3.5">
                      <Portret foto={s.foto} maat="size-[52px]" />
                      <div>
                        <div className="font-extrabold">{s.naam}</div>
                        <div className="text-ec-body">{s.rol}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {/* Benchmark staat op inactief, zie VOORLOPIG.benchmarkActief. */}
      {VOORLOPIG.benchmarkActief && (
        <section className="bg-white py-[88px]">
          <Container className="flex flex-wrap gap-x-16 gap-y-5">
            <div
              className={`${LABEL} min-w-0 flex-[0_0_200px] self-start border-t-[3px] border-t-ec-navy pt-3 text-[13px] tracking-[2.5px]`}
            >
              05 · THE BENCHMARK
            </div>
            {/* Vanaf xl ligt de afbeelding direct tegen de tekstkolom en houdt de kolom rechts 24 px lucht, zodat de kop op twee regels breekt zoals in de schermafbeelding (de export geeft met Figtree drie regels). */}
            <div className="min-w-0 flex-[1_1_420px] xl:pr-6">
              <h2 className="m-0 text-4xl font-extrabold leading-[1.15]">
                How does your AI transformation compare with your peers?
              </h2>
              <p className="mb-[22px] mt-3.5 max-w-[680px] text-lg leading-[1.6] text-ec-body">
                We are developing an AI transformation benchmark based on standardised KPIs, process-level measurement and a
                consistent analytical methodology. The ambition is to enable meaningful peer comparison and support better AI
                investment decisions.
              </p>
              <SmartLink href={LINKS.benchmark} className="text-base font-bold">
                Explore the benchmark initiative
              </SmartLink>
            </div>
            <img
              src={IMG.benchmark}
              alt="Standardised charts and tables on a printed sheet, seen through a magnifying glass"
              className="block h-[230px] w-[290px] max-w-full flex-[0_1_290px] rounded xl:-ml-16 object-cover"
            />
          </Container>
        </section>
      )}

      <section id="start" className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className="m-0 text-[40px] font-extrabold leading-[1.12]">Start with a two-week feasibility check.</h2>
            {VOORLOPIG.scorecardActief && (
              <p className="mb-0 mt-3.5 max-w-[600px] text-[19px] leading-[1.55]">
                Or take the scorecard first. It takes three to four minutes.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Pill href={LINKS.contact} tone="navy" size="cta">
              Talk to us
            </Pill>
            {VOORLOPIG.scorecardActief && (
              <Pill href={LINKS.scorecard} tone="white" size="cta">
                Take the scorecard
              </Pill>
            )}
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
