import type { ReactNode } from "react";
import { trackCTAClick } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, PageIntro, Pill, SmartLink } from "../components/ui";
import { COPILOT, CUSTOMERS_AFSLUITER, CUSTOMERS_INTRO, KLANTLOGOS, WARBURTONS } from "../customers";
import { LINKS } from "../links";

// Customers: pagina die B niet ontwierp, in de bouwstenen en maatvoering van ontwerp B.
// De inhoud staat in customers.ts; de Warburtons-tekst is door de klant goedgekeurd.

// Plek voor trackCTAClick.
const PLEK = "customers";

const H2 = "mb-0 mt-3.5 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]";

// Drie cijfers met onderschrift: op een telefoon onder elkaar.
function Cijfers({ items }: { items: ReadonlyArray<{ cijfer: string; onderschrift: string }> }) {
  return (
    <div className="my-10 grid gap-8 border-y border-ec-line-3 py-8 md:grid-cols-3">
      {items.map((c) => (
        <div key={c.cijfer} className="min-w-0">
          <div className="break-words text-[34px] font-black leading-[1.1] md:text-[44px]">{c.cijfer}</div>
          <p className="mb-0 mt-2 text-base leading-[1.5] text-ec-body">{c.onderschrift}</p>
        </div>
      ))}
    </div>
  );
}

function Citaat({ children }: { children: ReactNode }) {
  return (
    <blockquote className="m-0 border-l-4 border-ec-red pl-6">
      <p className="m-0 break-words text-[22px] font-bold leading-[1.4]">
        &ldquo;{children}&rdquo;
      </p>
    </blockquote>
  );
}

export default function Customers2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="customers" />

      <PageIntro eyebrow={CUSTOMERS_INTRO.eyebrow} title={CUSTOMERS_INTRO.titel} titleClassName="text-[clamp(34px,5.6vw,72px)]">
        <p className="m-0 text-ec-body">{CUSTOMERS_INTRO.tekst}</p>
      </PageIntro>

      <section className="bg-white py-[88px]">
        <Container>
          <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-6">
            <div className="min-w-0 max-w-[760px] flex-[1_1_480px]">
              <Eyebrow>{WARBURTONS.eyebrow}</Eyebrow>
              <h2 className={H2}>{WARBURTONS.titel}</h2>
              <p className="mb-0 mt-4 text-base leading-[1.55] text-ec-body">{WARBURTONS.profiel.join(" · ")}</p>
            </div>
            <img
              src={WARBURTONS.logo}
              alt={WARBURTONS.logoAlt}
              loading="lazy"
              className="h-auto w-[160px] max-w-full object-contain"
            />
          </div>

          <Cijfers items={WARBURTONS.cijfers} />

          <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr]">
            <div className="min-w-0">
              {WARBURTONS.alineas.map((a) => (
                <p key={a} className="mb-5 mt-0 text-[17px] leading-[1.65] text-ec-body">
                  {a}
                </p>
              ))}
              <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
                {WARBURTONS.pijlers.map((p) => (
                  <li key={p} className="rounded-full border border-ec-line-3 bg-ec-cream px-4 py-2 text-[15px] font-bold">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="min-w-0">
              <img
                src={WARBURTONS.foto}
                alt={WARBURTONS.fotoAlt}
                loading="lazy"
                className="mb-8 block h-auto w-full rounded-xl"
              />
              <Citaat>{WARBURTONS.citaat}</Citaat>
              <p className="mb-0 mt-5 text-[15px] leading-[1.5] text-ec-body">
                {WARBURTONS.toeschrijving.map((regel, i) => (
                  <span key={regel} className={i === 0 ? "block font-bold text-ec-navy" : "block"}>
                    {regel}
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="mt-16">
            <Eyebrow className="mb-4">{WARBURTONS.ketenEyebrow}</Eyebrow>
            <div
              aria-hidden="true"
              className="hidden grid-cols-3 gap-8 border-b border-ec-line-3 pb-3 text-[13px] font-bold uppercase tracking-[1.5px] text-ec-body md:grid"
            >
              {WARBURTONS.ketenKoppen.map((k) => (
                <span key={k}>{k}</span>
              ))}
            </div>
            {WARBURTONS.keten.map((rij) => (
              <div key={rij.did} className="grid gap-5 border-b border-ec-line-3 py-6 md:grid-cols-3 md:gap-8">
                {[rij.said, rij.did, rij.changed].map((cel, i) => (
                  <div key={WARBURTONS.ketenKoppen[i]} className="min-w-0">
                    <span className="mb-1.5 block text-[12px] font-bold uppercase tracking-[1.5px] text-ec-body md:hidden">
                      {WARBURTONS.ketenKoppen[i]}
                    </span>
                    <p className={`m-0 text-base leading-[1.6] ${i === 2 ? "font-bold" : "text-ec-body"}`}>{cel}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="mt-14 max-w-[760px]">
            <Citaat>{WARBURTONS.tweedeCitaat}</Citaat>
          </div>

          <Pill
            href={LINKS.contact}
            tone="navy"
            size="lg"
            className="mt-10"
            onClick={() => trackCTAClick(WARBURTONS.knop, PLEK)}
          >
            {WARBURTONS.knop}
          </Pill>
        </Container>
      </section>

      <section className="bg-ec-cream py-[88px]">
        <Container>
          <div className="max-w-[760px]">
            <Eyebrow>{COPILOT.eyebrow}</Eyebrow>
            <h2 className={H2}>{COPILOT.titel}</h2>
            <p className="mb-0 mt-4 text-base leading-[1.55] text-ec-body">{COPILOT.profiel}</p>
          </div>

          <Cijfers items={COPILOT.cijfers} />

          <div className="max-w-[760px]">
            {COPILOT.alineas.map((a) => (
              <p key={a} className="mb-5 mt-0 text-[17px] leading-[1.65] text-ec-body">
                {a}
              </p>
            ))}
            <h3 className="mb-4 mt-10 text-[26px] font-extrabold leading-[1.2]">{COPILOT.adviesKop}</h3>
            <ul className="m-0 grid list-none gap-3 p-0">
              {COPILOT.advies.map((p) => (
                <li key={p} className="rounded-xl border border-ec-line-3 bg-white px-6 py-4 text-base leading-[1.6] text-ec-body">
                  {p}
                </li>
              ))}
            </ul>
            <SmartLink
              href={LINKS.proveIt}
              className="mt-8 inline-block font-bold text-ec-navy underline underline-offset-4"
              onClick={() => trackCTAClick(COPILOT.link, PLEK)}
            >
              {COPILOT.link} →
            </SmartLink>
          </div>
        </Container>
      </section>

      <section className="bg-white py-[88px]">
        <Container>
          <h2 className="mb-10 mt-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]">
            Organisations we are proud to work with
          </h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-5">
            {KLANTLOGOS.map((l) => (
              <li key={l.naam} className="flex aspect-[2/1] items-center justify-center rounded-xl border border-ec-line-3">
                {/* Breedte als percentage van het vak, zie KLANTLOGOS: zo oogt elk logo even groot. */}
                <img
                  src={l.src}
                  alt={l.naam}
                  loading="lazy"
                  style={{ width: `${l.breedte}%` }}
                  className="h-auto opacity-70 grayscale"
                />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className="m-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[40px]">
              {CUSTOMERS_AFSLUITER.titel}
            </h2>
          </div>
          <Pill
            href={LINKS.contact}
            tone="navy"
            size="cta"
            onClick={() => trackCTAClick(CUSTOMERS_AFSLUITER.knop, PLEK)}
          >
            {CUSTOMERS_AFSLUITER.knop}
          </Pill>
        </Container>
      </section>
    </Shell2027>
  );
}
