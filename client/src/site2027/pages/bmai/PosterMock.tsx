import { HANDWRITTEN } from "../../components/ui";
import { POSTIT, Tape } from "./papier";

// Plaknotitie op de voorbeeldposter: Caveat 700, 19 px.
const NOTE = `${HANDWRITTEN} text-[19px] font-bold leading-[1.05]`;
const NOTE_GESTALD = `${NOTE} bg-white border-2 border-dashed border-ec-red px-[9px] py-1.5 max-w-[120px]`;
const NOTE_VOL = `${NOTE} bmai-postit px-2.5 py-2 max-w-[110px]`;
// Wrap: op smalle schermen vallen de plaknotities onder elkaar in plaats van buiten de poster (export: geen wrap, past daar altijd).
const RIJ = "flex flex-wrap items-center gap-2.5 p-3 min-h-[84px]";
const RIJ_TITEL = "w-[78px] shrink-0 text-xs font-black";
const BALK = "text-[10px] font-extrabold tracking-[1.5px] [writing-mode:vertical-rl]";

// Voorbeeldposter rechts in de hero, met fictieve plaknotities: een wit vel dat met tape op het brown paper hangt.
export default function PosterMock() {
  return (
    <div
      role="img"
      aria-label="The BMAI poster filled in with example sticky notes on the People, Process and Technology bands"
      className="bmai-vel relative w-full max-w-[540px] rotate-2 p-5"
    >
      <Tape className="-left-9 -top-2 -rotate-[40deg]" />
      <Tape className="-right-9 -top-2 rotate-[40deg]" />
      <div className="mb-3 text-[22px] font-black">Business Model AI</div>
      <div className="overflow-hidden rounded-md border-2 border-ec-navy">
        <div className="border-b-2 border-ec-navy bg-ec-cream p-2 text-center text-[11px] font-extrabold tracking-[1.5px]">
          CONTEXT · VALUE PROPOSITION
        </div>
        <div className="flex">
          <div className="flex w-[26px] shrink-0 items-center justify-center border-r-2 border-ec-navy bg-ec-cream">
            <span className={`${BALK} rotate-180`}>GOVERNANCE</span>
          </div>
          <div className="flex min-w-0 grow flex-col">
            <div className={`${RIJ} border-b-2 border-ec-navy`}>
              <div className={RIJ_TITEL}>PEOPLE</div>
              <div className={`${NOTE_VOL} -rotate-3 ${POSTIT.geel}`}>Team adoption, claims</div>
              <div className={`${NOTE_GESTALD} rotate-2`}>Enablement: no sessions yet</div>
            </div>
            <div className={`${RIJ} border-b-2 border-ec-navy`}>
              <div className={RIJ_TITEL}>PROCESS</div>
              <div className={`${NOTE_VOL} rotate-2 ${POSTIT.blauw}`}>Intake redesigned</div>
            </div>
            <div className={RIJ}>
              <div className={RIJ_TITEL}>TECHNOLOGY</div>
              <div className={`${NOTE_VOL} -rotate-2 ${POSTIT.lila}`}>Assistant v2</div>
              <div className={`${NOTE_GESTALD} rotate-3`}>Data layer incomplete</div>
            </div>
          </div>
          <div className="flex w-[26px] shrink-0 items-center justify-center border-l-2 border-ec-navy bg-ec-cream">
            <span className={BALK}>RESPONSIBILITIES</span>
          </div>
        </div>
        <div className="flex border-t-2 border-ec-navy bg-ec-cream">
          <div className="flex-1 basis-0 border-r-2 border-ec-navy px-2.5 py-2 text-[10px] font-extrabold tracking-[1px]">
            LEADING · MOVES FIRST
          </div>
          <div className="flex-1 basis-0 px-2.5 py-2 text-[10px] font-extrabold tracking-[1px]">
            LAGGING · WHERE VALUE SHOWS
          </div>
        </div>
      </div>
      <div className="mt-2.5 flex justify-between gap-3 text-xs font-semibold">
        <span>Example data, fictional</span>
        <span className="font-extrabold text-ec-red">Dashed = stalled at "deployed"</span>
      </div>
    </div>
  );
}
