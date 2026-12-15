import { trackCTAClick } from "@/lib/tracking";
import { IMG } from "../../assets";
import { Container } from "../../components/ui";
import { LINKS } from "../../links";
import { WORKSHOP_APP as T } from "./data";

// Kader om een schermafbeelding: wit op het donkere vlak, met de gele harde schaduw.
const KADER = "overflow-hidden rounded-[18px] border-2 border-white bg-white shadow-[8px_8px_0_#ffc000]";

export default function WorkshopApp() {
  return (
    <section id="app" className="overflow-x-clip border-t-2 border-ec-navy bg-ec-navy py-[88px] text-white">
      <Container>
        <div className="inline-block rounded-full bg-ec-yellow px-3.5 py-1.5 text-[15px] font-black text-ec-navy">
          {T.pil}
        </div>
        <h2 className="mb-0 mt-5 max-w-[760px] break-words text-[34px] font-black leading-[1.1] md:text-[44px]">{T.kop}</h2>
        <p className="mb-0 mt-5 max-w-[720px] text-[19px] leading-[1.55] text-ec-on-dark">{T.intro}</p>

        <div className="relative mt-12 lg:pb-16">
          <div className={KADER}>
            <img
              src={IMG.bmaiAppBegeleider}
              alt={T.alt.begeleider}
              width={2160}
              height={1350}
              loading="lazy"
              className="block h-auto w-full"
            />
          </div>
          <p className="mb-0 mt-5 text-sm text-ec-on-dark lg:pr-[300px]">{T.bijschrift}</p>
          <div
            className={`${KADER} mx-auto mt-8 w-full max-w-[260px] lg:absolute lg:bottom-0 lg:right-8 lg:mt-0 lg:w-[220px]`}
          >
            <img
              src={IMG.bmaiAppDeelnemer}
              alt={T.alt.deelnemer}
              width={780}
              height={1572}
              loading="lazy"
              className="block h-auto w-full"
            />
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-start gap-x-14 gap-y-10">
          <div className="grid min-w-0 flex-[1_1_380px] gap-7">
            {T.punten.map((p) => (
              <div key={p.titel}>
                <h3 className="m-0 break-words text-[22px] font-black">{p.titel}</h3>
                <p className="mb-0 mt-2 text-[17px] leading-[1.55] text-ec-on-dark">{p.tekst}</p>
              </div>
            ))}
          </div>
          <div className={`${KADER} min-w-0 flex-[1_1_380px]`}>
            <img
              src={IMG.bmaiAppResultaat}
              alt={T.alt.resultaat}
              width={2160}
              height={1800}
              loading="lazy"
              className="block h-auto w-full"
            />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href={LINKS.bmaiWaitlist}
            onClick={() => trackCTAClick(T.knop, "bmai")}
            className="rounded-xl bg-ec-yellow px-[22px] py-3.5 text-base font-extrabold text-ec-navy no-underline hover:opacity-90"
          >
            {T.knop}
          </a>
          <p className="m-0 max-w-[520px] text-[17px] leading-[1.55] text-ec-on-dark">{T.regel}</p>
        </div>
      </Container>
    </section>
  );
}
