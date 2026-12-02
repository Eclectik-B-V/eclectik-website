import { heroPaddingTop } from "../components/Header2027";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, Pill } from "../components/ui";
import { IMG } from "../assets";
import { LINKS } from "../links";

// Steer it van ontwerp B, secties in de volgorde van de export.

const GAP = [
  {
    no: "01",
    titel: "Employee listening & insights",
    tekst: "Understand what employees are telling you and identify where action is needed.",
    voet: "Microsoft Viva Glint · Workvivo Seer · Other platforms",
    rand: "border-t-ec-teal",
  },
  {
    no: "02",
    titel: "Communication & activation",
    tekst: "Connect employees with the transformation, communicate priorities and close the feedback loop.",
    voet: "Workvivo by Zoom",
    rand: "border-t-[#8b58e7]",
  },
  {
    no: "03",
    titel: "Action planning & enablement",
    tekst: "Translate insights into priorities, meaningful actions and measurable progress.",
    voet: "Eclectik Customer Success & People Science",
    rand: "border-t-ec-sky",
  },
];

const LOOP = [
  {
    no: "1",
    kleur: "text-[#fd761b]",
    titel: "Listen",
    tekst: "Understand how employees experience change, using your existing listening platform.",
    label: "Viva Glint · Seer · Other platforms",
    labelKleur: "bg-[#fd761b] text-[#00031f]",
  },
  {
    no: "2",
    kleur: "text-ec-sky",
    titel: "Read",
    tekst: "Connect employee feedback with adoption and business priorities to identify where action is needed.",
    label: "Eclectik People Science",
    labelKleur: "bg-ec-sky text-ec-navy",
  },
  {
    no: "3",
    kleur: "text-[#b79cf5]",
    titel: "Adjust",
    tekst: "Turn insights into targeted actions, communication and manager enablement.",
    label: "Workvivo · Viva Glint · Eclectik",
    labelKleur: "bg-[#8b58e7] text-white",
  },
  {
    no: "4",
    kleur: "text-ec-yellow",
    titel: "Check",
    tekst: "Track progress and assess whether the actions are contributing to the intended outcomes.",
    label: "Eclectik · Connection to Prove it",
    labelKleur: "bg-ec-sky text-ec-navy",
  },
];

const WHO = [
  {
    titel: "Internal communications",
    tekst: "Know which message landed and which one needs another route, before the next campaign goes out.",
    rand: "border-t-[#8b58e7]",
  },
  {
    titel: "HR and people leaders",
    tekst: "Give managers a clear view of their team and show employees that their feedback led to something.",
    rand: "border-t-[#fd761b]",
  },
  {
    titel: "Transformation leaders",
    tekst: "See early where adoption will stall, while there is still time to change course.",
    rand: "border-t-ec-sky",
  },
  {
    titel: "Business leaders",
    tekst:
      "Turn employee insights into business priorities, clarify ownership and track whether actions are delivering the intended outcomes.",
    rand: "border-t-ec-teal",
  },
];

// Vier kaarten: een rij vanaf 1024 px, twee kolommen van 768 tot 1023 px, gestapeld eronder.
const RIJ = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4";
const RIJ_KAART = "min-w-0";

export default function SteerIt2027() {
  return (
    <Shell2027 page="steerIt">
      <PaginaMeta pagina="steerIt" />

      {/* Hero: donker met foto en verloop van boven naar onder, de header ligt er absoluut overheen */}
      <section
        className="bg-[#00031f] bg-cover bg-[center_top] text-white"
        style={{
          backgroundImage: `linear-gradient(to bottom,rgba(0,3,31,.6) 0%,rgba(0,3,31,.12) 22%,rgba(0,3,31,.18) 44%,rgba(0,3,31,.86) 62%,rgba(0,3,31,.97) 100%),url(${IMG.heroSteer})`,
          paddingTop: heroPaddingTop(300),
        }}
      >
        <Container className="pb-[72px]">
          <div className="flex max-w-[900px] flex-col gap-6">
            <Eyebrow tone="violet" className="tracking-[2.5px]">
              STEER IT · FROM INSIGHT TO ACTION
            </Eyebrow>
            <h1 className="m-0 text-[clamp(38px,4.4vw,58px)] font-extrabold leading-[1.08] tracking-[-1.1px]">
              Your people told you how the change feels. Now{" "}
              <span className="bg-gradient-to-r from-[#fd761b] to-[#db216e] bg-clip-text text-transparent">steer it.</span>
            </h1>
            <p className="m-0 max-w-[660px] text-xl leading-[1.55] text-[#e3e4ea]">
              Employee insights only create value when they lead to action. Eclectik connects employee listening,
              communication, manager enablement and action planning to help organisations steer their transformation
              while it is still happening.
            </p>
            <div className="mt-1.5 flex flex-wrap gap-4">
              <Pill href={LINKS.actionGapScan} tone="orange" size="cta">
                Take the Action Gap Scan
              </Pill>
              <Pill href={LINKS.contact} tone="ghostSky" size="cta">
                Talk to us
              </Pill>
            </div>
          </div>
        </Container>
      </section>

      <section id="gap" className="bg-white py-[88px]">
        <Container>
          <Eyebrow tone="purple">THE GAP</Eyebrow>
          <h2 className="mb-4 mt-3.5 max-w-[760px] text-[44px] font-extrabold leading-[1.1]">Feedback given. Change seen?</h2>
          <p className="mb-12 mt-0 max-w-[700px] text-[19px] leading-[1.55] text-ec-body">
            Organisations collect more employee feedback than ever, yet many workers do not feel the impact (Workvivo, The
            Listening Gap). During an AI rollout that gap decides whether people move with you.
          </p>
          <div className="flex flex-wrap gap-7">
            {GAP.map((g) => (
              <div
                key={g.no}
                className={`flex flex-1 basis-[300px] flex-col gap-3.5 rounded-xl border-t-8 bg-ec-cream p-8 ${g.rand}`}
              >
                <div className="text-[15px] font-extrabold tracking-[2px] text-ec-body">{g.no}</div>
                <h3 className="m-0 text-[26px] font-extrabold leading-[1.15]">{g.titel}</h3>
                <p className="m-0 text-[17px] leading-[1.55] text-ec-navy">{g.tekst}</p>
                <div className="mt-auto border-t border-[#dcd8cc] pt-3.5 text-[15px] font-bold text-ec-navy">{g.voet}</div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="loop" className="bg-ec-navy py-[88px] text-white">
        <Container>
          <Eyebrow tone="sky">HOW IT WORKS</Eyebrow>
          <h2 className="mb-12 mt-3.5 text-[44px] font-extrabold leading-[1.1]">One loop, four moments to steer</h2>
          <div className={`${RIJ} gap-5`}>
            {LOOP.map((l) => (
              <div key={l.no} className={`${RIJ_KAART} flex flex-col gap-3 rounded-xl bg-[#223250] p-7`}>
                <div className={`text-[44px] font-extrabold leading-none ${l.kleur}`}>{l.no}</div>
                <h3 className="m-0 break-words text-2xl font-extrabold">{l.titel}</h3>
                <p className="m-0 text-base leading-[1.55] text-[#d5dbea]">{l.tekst}</p>
                {/* Export: 13 px. Figtree is breder dan Aptos, dus 12 px, anders breekt "Viva Glint · Seer · Other platforms" op 1440 af. */}
                <div
                  className={`mt-auto self-start xl:whitespace-nowrap rounded-full px-[11px] py-[5px] text-xs font-extrabold ${l.labelKleur}`}
                >
                  {l.label}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="who" className="bg-white py-[88px]">
        <Container>
          <Eyebrow tone="purple">WHO IT IS FOR</Eyebrow>
          <h2 className="mb-11 mt-3.5 text-[44px] font-extrabold leading-[1.1]">For the people who carry the change</h2>
          <div className={`${RIJ} gap-7`}>
            {WHO.map((w) => (
              <div key={w.titel} className={`${RIJ_KAART} rounded-xl border border-t-8 border-ec-line-3 p-[30px] ${w.rand}`}>
                <h3 className="mb-3 mt-0 break-words text-[22px] font-extrabold">{w.titel}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{w.tekst}</p>
              </div>
            ))}
          </div>
          <p className="mb-0 mt-10 max-w-[760px] text-base leading-[1.6] text-ec-body">
            <strong className="text-ec-navy">Agnostic by design.</strong> Copilot, Viva Glint, Workvivo Seer or something
            you built yourself: the method does not change.
          </p>
        </Container>
      </section>

      <section id="start" className="bg-[#8b58e7] py-20 text-white">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-8">
          <div className="flex-1 basis-[480px]">
            {/* Max-breedte afgestemd op de schermafbeelding (Aptos): breekt na "turning". */}
            <h2 className="m-0 max-w-[700px] text-[42px] font-extrabold leading-[1.1]">
              Are your employee insights turning into action?
            </h2>
            <p className="mb-0 mt-4 max-w-[600px] text-[19px] font-medium leading-[1.55]">
              Take our free Action Gap Scan to identify where your organisation can improve the connection between
              employee feedback, communication and meaningful action.
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
            <Pill href={LINKS.actionGapScan} tone="ink" size="cta">
              Take the Action Gap Scan
            </Pill>
            <Pill href={LINKS.contact} tone="white" size="cta">
              Talk to us
            </Pill>
          </div>
        </Container>
      </section>
    </Shell2027>
  );
}
