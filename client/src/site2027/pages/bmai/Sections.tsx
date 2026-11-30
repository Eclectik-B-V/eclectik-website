import { IMG } from "../../assets";
import { Container, Eyebrow, HANDWRITTEN, SmartLink } from "../../components/ui";
import { LINKS } from "../../links";
import { VOORLOPIG } from "../../voorlopig";
import { BANDEN, STAPPEN, VRAGEN, ZITPLAATSEN } from "./data";

// Kopband van de secties met illustratie: kop links, plaatje rechts, onderlijn van 3 px.
const KOPBAND = "flex flex-wrap items-end justify-between gap-x-12 gap-y-4 border-b-[3px] border-ec-navy";

export function Vragen() {
  return (
    <section className="overflow-x-clip border-t-2 border-ec-navy bg-white py-[88px]">
      <Container>
        <div className={KOPBAND}>
          {/* Max-breedte afgestemd op de schermafbeelding (Aptos): breekt na "questions.". */}
          <h2 className="m-0 max-w-[760px] flex-[1_1_420px] pb-7 text-[44px] font-black leading-[1.1]">
            Three questions. Can your team answer them today?
          </h2>
          <img
            src={IMG.illustrationThinking}
            alt="A person thinking, with three question marks on sticky notes"
            className="block h-auto w-[210px] max-w-full flex-none"
          />
        </div>
        <div className="mt-[52px] flex flex-wrap gap-8">
          {VRAGEN.map((v) => (
            <div
              key={v.no}
              className={`min-w-0 flex-[1_1_280px] rounded-[18px] border-2 border-ec-navy p-[30px] shadow-[8px_8px_0_#19273d] ${v.kaart}`}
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
    <section id="model" className="border-t-2 border-ec-navy bg-ec-cream py-[88px]">
      <Container>
        <Eyebrow>THE CANVAS</Eyebrow>
        <h2 className="mb-3.5 mt-3 text-[44px] font-black leading-[1.1]">Three bands. One owner for each.</h2>
        <p className="mb-10 mt-0 max-w-[640px] text-[19px] leading-[1.55]">
          Increased AI usage does not automatically translate into business impact. The canvas helps identify where gaps
          exist across people, process and technology.
        </p>
        <div className="flex flex-col gap-[18px]">
          {BANDEN.map((b) => (
            <div
              key={b.titel}
              className={`flex flex-wrap items-center gap-x-7 gap-y-3.5 rounded-2xl border-2 border-ec-navy px-[30px] py-[26px] ${b.kleur}`}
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
    <section id="start" className="border-t-2 border-ec-navy bg-white py-[88px]">
      <Container>
        <div className={`${KOPBAND} mb-12`}>
          <h2 className="m-0 flex-[1_1_360px] pb-7 text-[44px] font-black leading-[1.1]">Three ways to start</h2>
          <img
            src={IMG.illustrationWall}
            alt="Three colleagues sticking notes on the canvas poster"
            className="block h-auto w-[440px] max-w-full flex-none"
          />
        </div>
        <div className="flex flex-wrap gap-7">
          {STAPPEN.map((s) => (
            <div
              key={s.titel}
              className={`flex min-w-0 flex-[1_1_280px] flex-col rounded-[18px] border-2 border-ec-navy p-[30px] ${s.kaart}`}
            >
              <div className={`self-start rounded-full px-3.5 py-1.5 text-[15px] font-black ${s.pilKleur}`}>{s.pil}</div>
              <div className="mt-[18px] text-[13px] font-extrabold tracking-[2px]">{s.label}</div>
              <h3 className="mb-2.5 mt-1.5 break-words text-[28px] font-black leading-[1.15]">{s.titel}</h3>
              <p className={`mb-5 mt-0 text-[17px] leading-[1.55] ${s.tekstKleur}`}>{s.tekst}</p>
              {/* Gewone a, geen wouter-Link: een anker (ook "/bmai#poster" op deze pagina) laat de browser zelf naar de sectie scrollen. */}
              <a
                href={s.href}
                className={`mt-auto self-start rounded-xl px-[22px] py-3.5 text-base font-extrabold no-underline hover:opacity-90 ${s.knopKleur}`}
              >
                {s.knop}
              </a>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Zitplaatsen() {
  return (
    <section id="seats" className="border-t-2 border-ec-navy bg-[#fff3cc] py-[88px]">
      <Container>
        <div className={`${KOPBAND} mb-11`}>
          <div className="flex-[1_1_380px] pb-7">
            <Eyebrow tone="navy" className="font-extrabold">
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
          {ZITPLAATSEN.map((z) => (
            <div key={z.titel} className="min-w-0 flex-[1_1_300px] rounded-2xl border-2 border-ec-navy bg-white p-[26px]">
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
    <section id="listening" className="border-t-2 border-ec-navy bg-white py-20">
      <Container>
        <div className="flex flex-wrap items-center gap-x-14 gap-y-7 rounded-[20px] border-2 border-ec-navy bg-ec-on-dark p-11">
          <div className="flex-[2_1_420px]">
            <Eyebrow tone="navy" className="font-extrabold">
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
            href={LINKS.measureIt}
            className="flex-none rounded-xl bg-ec-navy px-[26px] py-4 text-base font-extrabold text-white no-underline hover:opacity-90"
          >
            See Platform Services
          </SmartLink>
        </div>
      </Container>
    </section>
  );
}
