import { trackCTAClick } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, HANDWRITTEN, PageIntro, Pill } from "../components/ui";
import { IMG } from "../assets";
import { BMAI_GUIDE } from "../bmaiGuide";
import { LINKS } from "../links";
import { KRAFT, SCHADUW, STIPPEL, Tape } from "./bmai/papier";
import PosterForm from "./bmai/PosterForm";

// De pagina staat in de schil "standaard": de navigatie van "bmai" bestaat uit ankers die hier nergens heen wijzen.
const PLEK = "bmai-guide";

const MEER = [
  { label: "Get the canvas", href: LINKS.bmaiPoster },
  { label: "See the workshop app", href: LINKS.bmaiApp },
  { label: "Request a workshop with us", href: LINKS.planWorkshop },
] as const;

export default function BmaiGuide2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="bmaiGuide" />

      {/* Dezelfde brown-paperstijl als de BMAI-pagina; grijze tekst haalt op het bruin te weinig contrast. */}
      <PageIntro
        eyebrow={BMAI_GUIDE.eyebrow}
        title={BMAI_GUIDE.titel}
        titleClassName="text-[clamp(38px,5.6vw,72px)]"
        background={KRAFT}
        eyebrowTone="navy"
      >
        <p className="m-0">{BMAI_GUIDE.intro}</p>
        <p className="mb-0 mt-5 font-bold">{BMAI_GUIDE.feiten}</p>
        <Pill
          href="#download"
          tone="navy"
          size="lg"
          className={`mt-8 ${SCHADUW}`}
          onClick={() => trackCTAClick(BMAI_GUIDE.knop, PLEK)}
        >
          {BMAI_GUIDE.knop}
        </Pill>
      </PageIntro>

      <section className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
        <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
          <div className="bmai-vel relative mx-auto w-full max-w-[320px] -rotate-1 lg:mx-0 lg:max-w-none">
            <Tape className="-left-9 -top-2 -rotate-[40deg]" />
            <Tape className="-right-9 -top-2 rotate-[40deg]" />
            <img
              src={IMG.bmaiGuideCover}
              alt={BMAI_GUIDE.omslagAlt}
              width={909}
              height={1287}
              className="block h-auto w-full"
            />
          </div>
          <div className="min-w-0">
            <h2 className="m-0 break-words text-[34px] font-black leading-[1.1] md:text-[44px]">{BMAI_GUIDE.inhoudKop}</h2>
            <div className="mt-8 grid gap-8">
              {BMAI_GUIDE.inhoud.map((b) => (
                <div key={b.titel}>
                  <h3 className="m-0 text-[22px] font-black leading-[1.2]">{b.titel}</h3>
                  <p className="mb-0 mt-2 text-[17px] leading-[1.6]">{b.tekst}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section id="download" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
        <Container className="flex flex-wrap items-start gap-x-16 gap-y-10">
          <div className="flex-[1_1_380px]">
            <h2 className="m-0 break-words text-[40px] font-black leading-[1.05] md:text-[52px]">{BMAI_GUIDE.download.titel}</h2>
            <p className="mb-0 mt-[18px] max-w-[480px] text-[19px] leading-[1.55]">{BMAI_GUIDE.download.tekst}</p>
            <p className={`${HANDWRITTEN} mb-0 mt-[26px] -rotate-2 text-[30px] font-bold`}>
              {BMAI_GUIDE.download.handgeschreven}
            </p>
          </div>
          <PosterForm document="guide" />
        </Container>
      </section>

      {/* De afsluiter is een brede blauwe post-it op het papier, zoals de banden op de BMAI-pagina. */}
      <section className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-20`}>
        <Container>
          <div className="bmai-postit flex -rotate-[0.3deg] flex-wrap items-center justify-between gap-x-14 gap-y-7 bg-ec-sky px-8 py-10 md:px-11">
            <h2 className="m-0 min-w-0 flex-[1_1_300px] break-words text-[34px] font-black leading-[1.1] md:text-[44px]">
              {BMAI_GUIDE.afsluiter}
            </h2>
            <div className="flex flex-wrap gap-3">
              {MEER.map((m) => (
                <Pill key={m.label} href={m.href} tone="navy" size="lg" onClick={() => trackCTAClick(m.label, PLEK)}>
                  {m.label}
                </Pill>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
