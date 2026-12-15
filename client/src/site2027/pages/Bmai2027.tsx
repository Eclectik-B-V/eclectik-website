import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, HANDWRITTEN } from "../components/ui";
import AanvraagForm from "./bmai/AanvraagForm";
import Hero from "./bmai/Hero";
import PosterForm from "./bmai/PosterForm";
import WorkshopApp from "./bmai/WorkshopApp";
import { KRAFT, STIPPEL } from "./bmai/papier";
import { Canvas, Luisteren, Starten, Vragen, Zitplaatsen } from "./bmai/Sections";

// BMAI van ontwerp B, secties in de volgorde van de export.
export default function Bmai2027() {
  return (
    <Shell2027 page="bmai">
      <PaginaMeta pagina="bmai" />
      <Hero />
      <Vragen />
      <Canvas />
      <Starten />
      <WorkshopApp />

      <section id="request" className={`relative overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
        <span id="waitlist" aria-hidden="true" className="block" />
        <Container className="flex flex-wrap items-start gap-x-16 gap-y-10">
          <div className="flex-[1_1_380px]">
            <h2 className="m-0 break-words text-[52px] font-black leading-[1.05]">Join the waitlist or request a workshop.</h2>
            <p className="mb-0 mt-[18px] max-w-[480px] text-[19px] leading-[1.55]">
              Leave your details and we will reply. Nothing is agreed until we have spoken.
            </p>
            <p className={`${HANDWRITTEN} mb-0 mt-[26px] -rotate-2 text-[30px] font-bold`}>For business customers.</p>
          </div>
          <AanvraagForm />
        </Container>
      </section>
      <Zitplaatsen />
      <Luisteren />

      <section id="poster" className={`overflow-x-clip ${STIPPEL} ${KRAFT} py-[88px]`}>
        <Container className="flex flex-wrap items-start gap-x-16 gap-y-10">
          <div className="flex-[1_1_380px]">
            <h2 className="m-0 break-words text-[52px] font-black leading-[1.05]">Get the canvas on your wall (or whiteboard).</h2>
            <p className="mb-0 mt-[18px] max-w-[480px] text-[19px] leading-[1.55]">
              Download your free BMAI canvas and introduction to the framework.
            </p>
            <p className={`${HANDWRITTEN} mb-0 mt-[26px] -rotate-2 text-[30px] font-bold`}>
              Rather do it together? Tick the workshop box.
            </p>
          </div>
          <PosterForm />
        </Container>
      </section>
    </Shell2027>
  );
}
