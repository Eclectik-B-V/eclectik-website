import { heroPaddingTop } from "../../components/Header2027";
import { Container, Eyebrow, HANDWRITTEN, SmartLink } from "../../components/ui";
import { LINKS } from "../../links";
import { KRAFT, SCHADUW } from "./papier";
import PosterMock from "./PosterMock";

// Hero op brown paper, de header ligt er absoluut overheen (84 px) en de export begint 56 px onder de balk.
export default function Hero() {
  return (
    <section className={`overflow-x-clip ${KRAFT}`} style={{ paddingTop: heroPaddingTop(56) }}>
      <Container className="flex flex-wrap gap-x-14 gap-y-12 pb-24">
        {/* Grow 1.5: Figtree is breder dan Aptos, en "ask who owns it." moet op 1440 op een regel passen (542 px) zoals in de schermafbeelding. */}
        <div className="flex flex-[1.5_1_440px] flex-col gap-6">
          <Eyebrow tone="navy" weight="extrabold">
            BMAI BY ECLECTIK
          </Eyebrow>
          {/* Min-breedte 0 en break-words: op 375 px mag een lang woord niet buiten het scherm duwen. */}
          <h1 className="m-0 break-words text-[clamp(42px,5.6vw,72px)] font-black leading-[1.04] tracking-[-1.5px]">
            Put your AI on{" "}
            <span className="bmai-postit inline-block -rotate-2 bg-ec-yellow px-3">one page.</span> Then ask who owns
            it.
          </h1>
          <p className="m-0 max-w-[540px] text-xl leading-[1.55]">
            BMAI (Business Model AI) is a practical framework that connects people, process and technology to business
            value. It helps organisations understand where AI creates value, where progress is blocked and who is
            responsible for moving forward.
          </p>
          <p className="m-0 max-w-[540px] text-[17px] font-semibold leading-[1.55]">
            BMAI helps bring these questions together on one page, providing a structured starting point for your team
            in a single workshop.
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-[18px]">
            <SmartLink
              href="#poster"
              className={`flex items-center gap-2.5 rounded-[14px] bg-ec-navy px-7 py-[18px] text-[17px] font-extrabold text-white no-underline hover:text-white hover:opacity-90 ${SCHADUW}`}
            >
              Download the canvas
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4v12M6 11l6 6 6-6M5 20h14" />
              </svg>
            </SmartLink>
            <a
              href={LINKS.planWorkshop}
              className={`rounded-[14px] border-2 border-ec-navy bg-white px-[26px] py-4 text-[17px] font-extrabold text-ec-navy no-underline hover:opacity-90 ${SCHADUW}`}
            >
              Request a workshop
            </a>
          </div>
          <div className="flex items-center gap-2.5">
            <svg
              width="64"
              height="44"
              viewBox="0 0 64 44"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M58 38C44 40 20 34 10 10" />
              <path d="M4 22l6-13 12 7" />
            </svg>
            <span className={`${HANDWRITTEN} -rotate-2 text-[30px] font-bold`}>free, and best printed big</span>
          </div>
        </div>
        <div className="flex flex-[1_1_460px] justify-center">
          <PosterMock />
        </div>
      </Container>
    </section>
  );
}
