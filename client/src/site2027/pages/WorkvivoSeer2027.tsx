import { trackCTAClick } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, PageIntro, Pill } from "../components/ui";
import { LINKS } from "../links";

// Workvivo en Seer: nieuw jasje van de oude pagina (client/src/pages/WorkvivoSeer.tsx). Zelfde secties,
// volgorde en tekst, met de bouwstenen en maatvoering van ontwerp B. Olivier kort de tekst later zelf in.

// Kop van een sectie: op een telefoon 28 px en pas vanaf md de 42 px van B, met break-words
// zodat een lang woord op 320 px niet buiten beeld valt.
const H2 = "mb-4 mt-3.5 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]";
const LEAD = "m-0 text-[19px] leading-[1.55] text-ec-body";

// Witte kaart met gekleurde bovenrand, zoals op Measure it.
const KAART_RAND = "rounded-xl border border-t-8 border-ec-line-3 bg-white p-[30px]";

// De twee helften van het platform.
const PLATFORM = [
  {
    name: "Why Workvivo",
    rand: "border-t-ec-sky",
    body: "Most employee platforms reach the people who already sit behind a screen. Workvivo, part of Zoom, is built for frontline and deskless workers, the part of the workforce internal communication usually misses. That reach is the foundation. You cannot measure impact on people you never reached.",
  },
  {
    name: "Why Seer",
    rand: "border-t-ec-teal",
    body: "Seer is Workvivo's people intelligence platform, built by the people science leadership behind Glint. It goes past listening and surfaces execution gaps: the distance between feedback given and change seen. Knowing where a programme stalls is a different capability from collecting scores.",
  },
];

const SERVICES = [
  {
    title: "Adoption and activation measurement",
    body: "Who is actually reached and activated on Workvivo, segment by segment, frontline included. Reach reported as reach, not as licences issued.",
  },
  {
    title: "Communication impact analysis",
    body: "Which messages land and which do not, and what that means for engagement and behaviour. The answer is usually narrower than the send list suggests.",
  },
  {
    title: "Seer-certified survey onboarding and programme design",
    body: "Listening programmes on Seer designed to drive action rather than collect scores. What to measure, when to listen, and how you will respond, settled before the instrument is configured.",
  },
];

const LEAD_OFFER = {
  title: "Execution gap assessment",
  body: "Four to six weeks. We establish whether the gap is real in your organisation, quantify what closing it is worth, and turn that into a business case a CFO can read without a translator.",
  items: [
    { tekst: "Is the gap real here, and how large", rand: "border-ec-sky" },
    { tekst: "What closing it is worth, with the assumptions stated", rand: "border-ec-teal" },
    { tekst: "What we cannot claim from your data", rand: "border-ec-red" },
  ],
};

export default function WorkvivoSeer2027() {
  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="workvivo" />

      {/* Opening */}
      <PageIntro eyebrow="Workvivo and Seer partner" title="Feedback given. No change seen. We close that gap.">
        <p className="m-0 text-ec-body">
          Eclectik is a Workvivo and Seer partner for organisations that want their employee experience investment to
          show up in the numbers. We measure what reaches people, what they do with it, and what it is worth.
        </p>
        <div className="mt-8">
          <Pill
            href={LINKS.contact}
            tone="navy"
            onClick={() => trackCTAClick("Book an execution gap assessment", "workvivo-hero")}
          >
            Book an execution gap assessment
          </Pill>
        </div>
      </PageIntro>

      {/* De execution gap, in de twee cijfers waar de pagina op draait */}
      <section className="bg-ec-navy py-[88px] text-ec-on-dark">
        <Container>
          <div className="max-w-[860px]">
            <Eyebrow>The execution gap</Eyebrow>
            <h2 className="mb-0 mt-3.5 break-words text-[28px] font-extrabold leading-[1.12] text-white md:text-[42px]">
              The industry does not have a listening problem. It has an execution problem.
            </h2>
          </div>

          <div className="mt-10 grid gap-9 lg:grid-cols-2 lg:items-start lg:gap-14">
            <div className="flex gap-9 sm:gap-12">
              <div>
                <p className="m-0 text-[48px] font-extrabold leading-none tabular-nums text-ec-sky lg:text-[64px]">62%</p>
                <p className="mb-0 mt-3 max-w-[180px] text-[15px] leading-[1.5] text-[#c9d3ea]">
                  feel comfortable giving feedback
                </p>
              </div>
              <div>
                <p className="m-0 text-[48px] font-extrabold leading-none tabular-nums text-ec-red lg:text-[64px]">49%</p>
                <p className="mb-0 mt-3 max-w-[180px] text-[15px] leading-[1.5] text-[#c9d3ea]">
                  see meaningful change follow
                </p>
              </div>
            </div>
            <p className="m-0 border-l-4 border-ec-yellow pl-6 text-[19px] leading-[1.55] text-white">
              The distance between those two numbers is the gap. Workvivo reports it from their own Seer research. Every
              organisation we have worked in has a version of it, and almost none of them can say how large theirs is.
            </p>
          </div>

          <p className="mb-0 mt-10 max-w-[760px] text-[19px] leading-[1.55] text-[#c9d3ea]">
            Every partner in this ecosystem promises adoption. That is the easy half, and it is measured in logins. The
            hard half is proving that reach, adoption and feedback actually produced change, and putting a number on what
            that is worth. That is the part we do.
          </p>
        </Container>
      </section>

      {/* Het platform: eerst bereik, dan intelligentie */}
      <section className="bg-white py-[88px]">
        <Container>
          <div className="mb-12 max-w-[700px]">
            <Eyebrow>The platform</Eyebrow>
            <h2 className={H2}>Reach first, then intelligence</h2>
            <p className={LEAD}>The two halves do different jobs, and they have to be in that order.</p>
          </div>
          <div className="flex flex-wrap gap-7">
            {PLATFORM.map((p) => (
              <div key={p.name} className={`min-w-0 flex-1 basis-[300px] ${KAART_RAND} ${p.rand}`}>
                <h3 className="mb-3 mt-0 text-[24px] font-extrabold leading-[1.2]">{p.name}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{p.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Wat we doen */}
      <section className="bg-ec-cream py-[88px]">
        <Container>
          <div className="mb-12 max-w-[720px]">
            <Eyebrow>What we do</Eyebrow>
            <h2 className={H2}>Measurement, not another rollout</h2>
            <p className={LEAD}>
              We did not sell you the licence and we do not resell it. So when the honest read is that the data does not
              support the conclusion someone in the room wants, that is the read you get.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <div key={s.title} className={`min-w-0 ${KAART_RAND} border-t-ec-sky`}>
                <h3 className="mb-3 mt-0 break-words text-[22px] font-extrabold leading-[1.2]">{s.title}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{s.body}</p>
              </div>
            ))}
          </div>

          {/* Het aanbod waar de knop voor staat krijgt een eigen blok. */}
          <div className="mt-12 rounded-xl border border-ec-line-3 bg-white p-8 lg:p-10">
            <Eyebrow>Where most engagements start</Eyebrow>
            <h3 className="mb-3.5 mt-3 break-words text-[26px] font-extrabold leading-[1.2] md:text-[30px]">
              {LEAD_OFFER.title}
            </h3>
            <p className="mb-6 mt-0 max-w-[660px] text-[17px] leading-[1.6] text-ec-body">{LEAD_OFFER.body}</p>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-3 p-0 text-base leading-[1.5] sm:grid-cols-3">
              {LEAD_OFFER.items.map((i) => (
                <li key={i.tekst} className={`border-l-4 pl-4 ${i.rand}`}>
                  {i.tekst}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Positionering */}
      <section className="bg-white py-[88px]">
        <Container>
          <div className="max-w-[820px]">
            <Eyebrow>Where we sit</Eyebrow>
            <p className="mb-0 mt-3.5 break-words text-[22px] font-extrabold leading-[1.4] md:text-[28px]">
              Eclectik is the measurement and people intelligence partner in the Workvivo ecosystem. Workvivo reaches the
              people other platforms miss. Seer shows where feedback stalls. We add the third piece: proof.
            </p>
          </div>
        </Container>
      </section>

      {/* Slotband zoals op Platform Services: cyaan voor de navy footer, met de navy pilknop */}
      <section className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className="m-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[40px]">
              Ready to know what your employee experience is worth?
            </h2>
            <p className="mb-0 mt-3.5 max-w-[600px] text-[19px] leading-[1.55]">
              Tell us what you run and where you are in the rollout. If an assessment would not tell you anything you do
              not already know, we will say so.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Pill
              href={LINKS.contact}
              tone="navy"
              size="cta"
              onClick={() => trackCTAClick("Book an execution gap assessment", "workvivo-close")}
            >
              Book an execution gap assessment
            </Pill>
            <Pill
              href={LINKS.contact}
              tone="white"
              size="cta"
              onClick={() => trackCTAClick("Talk to our team", "workvivo-close")}
            >
              Talk to our team
            </Pill>
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
