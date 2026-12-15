import { IMG } from "../../assets";
import { Container, Eyebrow, HANDWRITTEN, SmartLink } from "../../components/ui";
import { LINKS } from "../../links";
import { VOORLOPIG } from "../../voorlopig";
import { BANDEN, STAPPEN, VRAGEN, ZITPLAATSEN } from "./data";
import { BoekKnop } from "./BoekKnop";
import { KRAFT, POSTIT, SCHADUW, STIPPEL, Tape } from "./papier";

// Elke stoel aan tafel krijgt een eigen notitiekleur, en elke post-it hangt net iets anders.
const STOELKLEUR = [POSTIT.geel, POSTIT.blauw, POSTIT.lila, POSTIT.zalm, POSTIT.mint];
const SCHEEF = ["-rotate-1", "rotate-[0.6deg]", "-rotate-[0.4deg]", "rotate-1", "-rotate-[0.7deg]"];

// Breedte per vel in het raster van zes kolommen: drie smalle boven, twee brede onder, zodat vanaf
// tabletbreedte geen vel alleen in een halve rij staat. Hele klassenamen, want Tailwind leest de bron.
const STAPBREEDTE = ["lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3", "sm:col-span-2 lg:col-span-3"];

// Kopband van de secties met illustratie: kop links, plaatje rechts, onderlijn van 3 px.
const KOPBAND = "flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-b-[3px] border-ec-navy";

export function Vragen() {
  return (
    <section className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
      <Container>
        <div className={KOPBAND}>
          {/* Max-breedte afgestemd op de schermafbeelding (Aptos): breekt na "questions.". */}
          <h2 className="m-0 max-w-[760px] flex-[1_1_420px] pb-7 text-[44px] font-black leading-[1.1]">
            Three questions. Can your team answer them today?
          </h2>
          <img
            src={IMG.illustrationThinking}
            alt="An executive thinking, with three question marks on sticky notes"
            className="block h-auto w-[210px] max-w-full flex-none"
          />
        </div>
        <div className="mt-[52px] flex flex-wrap gap-8">
          {VRAGEN.map((v) => (
            <div
              key={v.no}
              className={`bmai-postit min-w-0 flex-[1_1_280px] p-[30px] ${v.kaart}`}
            >
              <div className="text-[64px] font-black leading-none">{v.no}</div>
              <h3 className="mb-2.5 mt-3.5 break-words text-[28px] font-black leading-[1.15]">{v.titel}</h3>
              <p className={`${HANDWRITTEN} m-0 text-[26px] font-bold leading-[1.15]`}>{v.tekst}</p>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-[52px] text-xl font-bold leading-[1.5]">If one of them stays blank, that is where you start.</p>
      </Container>
    </section>
  );
}

export function Canvas() {
  return (
    <section id="model" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
      <Container>
        <Eyebrow tone="navy" weight="extrabold">
          THE CANVAS
        </Eyebrow>
        <h2 className="mb-3.5 mt-3 text-[44px] font-black leading-[1.1]">Three bands. One owner for each.</h2>
        <p className="mb-10 mt-0 max-w-[640px] text-[19px] leading-[1.55]">
          Increased AI usage does not automatically translate into business impact. The canvas helps identify where gaps
          exist across people, process and technology.
        </p>
        <div className="flex flex-col gap-[18px]">
          {BANDEN.map((b, i) => (
            <div
              key={b.titel}
              className={`bmai-postit flex flex-wrap items-center gap-x-7 gap-y-3.5 px-[30px] py-[26px] ${b.kleur} ${["-rotate-[0.3deg]", "rotate-[0.25deg]", "-rotate-[0.15deg]"][i]}`}
            >
              <div className="min-w-[190px] flex-none text-[30px] font-black">{b.titel}</div>
              <p className="m-0 flex-[1_1_360px] text-lg font-medium leading-[1.5]">{b.tekst}</p>
              <div className={`${HANDWRITTEN} flex-none text-[28px] font-bold`}>
                Owner: <span className="inline-block w-[150px] border-b-[3px] border-ec-navy" />
              </div>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-7 text-[17px] font-semibold leading-[1.5]">
          Context, governance and measures sit around the bands.
        </p>
      </Container>
    </section>
  );
}

export function Starten() {
  return (
    <section id="start" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
      <Container>
        <div className={`${KOPBAND} mb-12`}>
          <h2 className="m-0 flex-[1_1_360px] pb-7 text-[44px] font-black leading-[1.1]">Five steps. Start where you are.</h2>
          <img
            src={IMG.illustrationWall}
            alt="Three colleagues sticking notes on the canvas poster"
            className="block h-auto w-[440px] max-w-full flex-none"
          />
        </div>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-6">
          {STAPPEN.map((s, i) => (
            <div
              key={s.id}
              className={`bmai-vel relative flex min-w-0 flex-col p-[30px] pt-10 ${s.kaart} ${STAPBREEDTE[i]}`}
            >
              <Tape className={`-top-3.5 left-1/2 -ml-14 ${SCHEEF[i]}`} />
              <div className={`self-start rounded-full px-3.5 py-1.5 text-[15px] font-black ${s.pilKleur}`}>{s.pil}</div>
              <h3 className="mb-2.5 mt-[18px] break-words text-[28px] font-black leading-[1.15]">{s.titel}</h3>
              <p className={`mb-5 mt-0 text-[17px] leading-[1.55] ${s.tekstKleur}`}>{s.tekst}</p>
              {/* Gewone a, geen wouter-Link: de links gaan naar ankers op deze pagina (#poster, /#waitlist, /#request) en naar de guide, en bij een anker laat de browser zelf naar de sectie scrollen. */}
              <div className="mt-auto flex flex-wrap items-center gap-3">
                {s.actie === "afrekenen" ? (
                  <BoekKnop
                    className={`rounded-xl px-[22px] py-3.5 text-base font-extrabold hover:opacity-90 ${s.knopKleur}`}
                    tekstKleur={s.tekstKleur}
                  />
                ) : (
                  <a
                    href={s.href}
                    className={`rounded-xl px-[22px] py-3.5 text-base font-extrabold no-underline hover:opacity-90 ${s.knopKleur}`}
                  >
                    {s.knop}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-8 text-[17px] font-bold leading-[1.5] text-ec-navy">
          All prices exclude VAT. For business customers.
        </p>
      </Container>
    </section>
  );
}

export function Zitplaatsen() {
  return (
    <section id="seats" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
      <Container>
        <div className={`${KOPBAND} mb-11`}>
          <div className="flex-[1_1_380px] pb-7">
            <Eyebrow tone="navy" weight="extrabold">
              WHO IS AT THE TABLE
            </Eyebrow>
            <h2 className="mb-0 mt-3 text-[44px] font-black leading-[1.1]">Each seat gets a problem solved.</h2>
          </div>
          <img
            src={IMG.illustrationTable}
            alt="Four colleagues around a table with the canvas, a laptop and sticky notes"
            className="block h-auto w-[480px] max-w-full flex-none"
          />
        </div>
        <div className="flex flex-wrap gap-6">
          {ZITPLAATSEN.map((z, i) => (
            <div key={z.titel} className={`bmai-postit min-w-0 flex-[1_1_300px] p-[26px] ${STOELKLEUR[i]} ${SCHEEF[i]}`}>
              <h3 className="mb-2.5 mt-0 break-words text-[22px] font-black">{z.titel}</h3>
              <p className="mb-3 mt-0 text-base font-bold leading-[1.5]">{z.pijn}</p>
              <p className="m-0 text-base leading-[1.55]">{z.tekst}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

// Alleen getoond als Platform Services op de testsite meedoet, net als in header en footer.
export function Luisteren() {
  if (!VOORLOPIG.toonPlatformServices) return null;
  return (
    <section id="listening" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-20`}>
      <Container>
        <div className="bmai-vel relative flex flex-wrap items-center gap-x-14 gap-y-7 p-11">
          <Tape className="-left-9 -top-2 -rotate-[40deg]" />
          <Tape className="-bottom-2 -right-9 -rotate-[40deg]" />
          <div className="flex-[2_1_420px]">
            <Eyebrow tone="navy" weight="extrabold">
              PLATFORM SERVICES
            </Eyebrow>
            <h2 className="mb-3.5 mt-3 text-[34px] font-black leading-[1.15]">
              Already listening with Glint, Seer or another employee listening platform?
            </h2>
            <p className="m-0 max-w-[620px] text-lg leading-[1.55]">
              Your People band does not have to start from scratch. Our Customer Success and People Science expertise
              helps you connect existing employee insights with your AI transformation priorities.
            </p>
          </div>
          <SmartLink
            href={LINKS.platformServices}
            className={`flex-none rounded-xl bg-ec-navy px-[26px] py-4 text-base font-extrabold text-white no-underline hover:opacity-90 ${SCHADUW}`}
          >
            See Platform Services
          </SmartLink>
        </div>
      </Container>
    </section>
  );
}
