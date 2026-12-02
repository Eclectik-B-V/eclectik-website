import { useEffect } from "react";
import { trackGlintPage } from "@/lib/tracking";
import PaginaMeta from "../components/PaginaMeta";
import Shell2027 from "../components/Shell2027";
import { Container, Eyebrow, PageIntro, Pill } from "../components/ui";
import { LINKS } from "../links";

// Glint support: nieuw jasje van de oude pagina (client/src/pages/GlintSupport.tsx). Zelfde secties,
// volgorde en tekst, met de bouwstenen en maatvoering van ontwerp B. Olivier kort de tekst later zelf in.

// Kop van een sectie en de tekst eronder, in de maat van de B-pagina's. De koppen hier zijn langer
// dan op de B-pagina's, dus op een telefoon 28 px (zoals de oude pagina) en pas vanaf md de 42 px van B.
// break-words zodat een lang woord op 320 px niet buiten beeld valt.
const H2 = "mb-4 mt-3.5 break-words text-[28px] font-extrabold leading-[1.12] md:text-[42px]";
const LEAD = "m-0 text-[19px] leading-[1.55] text-ec-body";

// Witte kaart met gekleurde bovenrand, zoals op Measure it.
const KAART_RAND = "rounded-xl border border-t-8 border-ec-line-3 bg-white p-[30px]";

// Slotzin met rode streep links, zoals de uitgelichte zinnen op de oude pagina.
const UITGELICHT = "mb-0 max-w-[760px] border-l-4 border-ec-red pl-6 text-[19px] leading-[1.55]";

// De drie momenten van een cyclus. Bovenrand en opsommingsteken in de kleur van de oude pagina
// (cyaan, teal, rood), in de tinten van B.
const PHASES = [
  {
    step: "Before you press send",
    rand: "border-t-ec-sky",
    stip: "text-ec-sky",
    body: "One structured validation pass removes most of what goes wrong later. Activation happens once or twice a year, which is exactly why nobody has it in their fingers.",
    items: [
      "Population and segmentation logic",
      "Demographic structure, and whether it will still slice cleanly next cycle",
      "Technical configuration and link validation",
      "Reminder planning, per language and per shift pattern",
      "Governance: who sees which dashboard, agreed before launch rather than after",
      "Stakeholder clarity, timelines and what leadership has been told to expect",
      "Escalation paths, settled while nothing is on fire",
    ],
  },
  {
    step: "While it runs",
    rand: "border-t-ec-teal",
    stip: "text-ec-teal",
    body: "We watch the cycle with you and advise on steering actions while there is still time to steer. Not a report afterwards explaining why response rates were low.",
    items: [
      "Response progress against where the cycle should be by now",
      "Participation dynamics by team, language and location",
      "Steering actions, with the trade-offs of each one spelled out",
      "Adjustments to reminders and comms mid-cycle",
    ],
  },
  {
    step: "After the results",
    rand: "border-t-ec-red",
    stip: "text-ec-red",
    body: "The part most programmes leave to the platform. Results land, dashboards open, and then the organisation waits for someone to do something with them.",
    items: [
      "Manager briefings and dashboards people actually open",
      "Action tracking that survives the second month",
      "Reporting that ties sentiment back to the outcomes your board asked about",
      "An honest read on what to change in the next cycle, while this one is fresh",
    ],
  },
];

const FAILURES = [
  "Wrong population selected",
  "Demographics that do not reconcile",
  "Broken links",
  "Language mismatches",
  "Reminder flows firing at the wrong people",
  "Executive expectations nobody aligned",
];

// Het Customer Success-werk buiten het surveyseizoen.
const BETWEEN = [
  {
    title: "Adoption and proficiency",
    body: "Getting the platform used, and used well. There is a difference between a manager who opens the dashboard and one who can run a team conversation off it.",
  },
  {
    title: "What the licence returns",
    body: "What you pay set against what you get out of it. Worth having before a renewal conversation, and worth more a year before one.",
  },
  {
    title: "Alignment and governance",
    body: "The platform's measures tied to objectives the business already has, and the governance that stops both from decaying between cycles.",
  },
];

// Het laatste blok loopt over de volle breedte, zoals op de oude pagina.
const SCIENCE: { title: string; body: string; wide?: boolean }[] = [
  {
    title: "Listening strategy and design",
    body: "What to measure, when to listen, and how you will respond, settled before the instrument is configured rather than after. Usually that means fewer questions, asked on purpose.",
  },
  {
    title: "Signal against noise",
    body: "A three point move is not automatically a change. We separate real shifts from sampling, seasonality, a restructure still working through, and comparison groups that were never comparable.",
  },
  {
    title: "Employee experience insight",
    body: "Survey science applied to your own data. We cut the reporting down to the findings that would change a decision, and say plainly which ones we are not confident about.",
  },
  {
    title: "Sentiment against outcomes",
    body: "Driver scores read alongside what the business already tracks: retention, absence, cycle times, safety, whatever sits on the board pack. Correlation described as correlation.",
  },
  {
    title: "Leadership and manager enablement",
    body: "Managers shape how a finding feels day to day, and most of them were handed a dashboard and left to it. We give them the insight and the practical tools to read their own data, act on it with intent, and stop treating the report as something that happened to them.",
    wide: true,
  },
];

const INFLUENCE = [
  "Emotional ownership instead of announcements",
  "Social modelling by the managers people already watch",
  "Well-timed influence, while the results are still warm",
];

const CAPABILITIES = [
  {
    title: "Write the script",
    body: "Agree the outcome, define what progress looks like, and work out which behaviours actually have to shift.",
  },
  {
    title: "Build the cast",
    body: "Identify the early adopters and allies who form a Delta Team and champion the change inside their own networks. Then give them something worth carrying.",
  },
  {
    title: "Rehearse for ideas",
    body: "Structured sessions that generate and test behaviour-based solutions against the goal, before anything is announced.",
  },
  {
    title: "Set the stage",
    body: "Design the moments, cues and nudges that make the new behaviour visible, easy and repeatable.",
  },
  {
    title: "Engage the audience",
    body: "Widen adoption through experiences where people try the behaviour rather than hear about it.",
  },
  {
    title: "Plan for improvisation",
    body: "Coach leaders to read which stage a team is in and adapt, instead of repeating the launch message louder.",
  },
];

// Wat Eclectik draait op de licentie die de klant al heeft (verhuisd van de oude Solutions-pagina).
const DELIVERY = [
  {
    title: "Programme design and launch",
    body: "A full listening cycle stood up on the licence you already own: configuration, manager enablement and action tracking included.",
  },
  {
    title: "Always-on listening during transformation",
    body: "Lifecycle programmes, smart alerts and executive reporting.",
  },
  {
    title: "Manager enablement",
    body: "Action libraries, guided conversations and workflows so managers act without HR hand-holding.",
  },
  {
    title: "Attrition risk monitoring",
    body: "Index configuration, routing and intervention tracking.",
  },
  {
    title: "Global survey delivery",
    body: "Pre-translated questionnaires and multi-language rollout.",
  },
];

// Klantcitaten letterlijk van de oude pagina, elk in de sectie over het werk waar het over gaat.
const QUOTE = {
  cs: {
    label: "On survey season",
    text: "Their thoughtfulness, responsiveness, and creative problem-solving were truly off the charts. We hit several unexpected snags, and their deep expertise and proactive support were absolutely critical, we would have been lost without it.",
    who: "Communication Director",
    where: "Fintech organisation",
  },
  ps: {
    label: "On working together",
    text: "I want to express my appreciation for the exceptional support provided by the team. Their attentiveness, reliable follow up, and timely communication have had a clear positive effect on our workflow. Their commitment to delivering on every detail has been highly valuable to our team.",
    who: "HR Director",
    where: "Fintech organisation",
  },
  change: {
    label: "On Infectious Change",
    text: "Before this work, we had strong insights but no clear way to turn them into progress. Infectious Change helped our leaders influence the few who move the many, and we watched new behaviors spread naturally through the organization. The result is a lasting shift in how teams collaborate and take ownership, and it continues to grow without external pressure.",
  },
};

// Citaat met het label in de kleine kapitalen van B en een cyaan lijn erboven.
function Quote({ label, text, who, where }: { label: string; text: string; who?: string; where?: string }) {
  return (
    <figure className="m-0 mt-14 max-w-[760px] border-t-[3px] border-ec-sky pt-7">
      <p className="mb-4 mt-0 text-[13px] font-bold uppercase tracking-[2.5px] text-ec-body">{label}</p>
      <blockquote className="m-0 text-xl leading-[1.55] text-ec-navy">&ldquo;{text}&rdquo;</blockquote>
      {who && (
        <figcaption className="mt-5 text-[15px] leading-normal">
          <span className="block font-extrabold">{who}</span>
          <span className="block text-ec-body">{where}</span>
        </figcaption>
      )}
    </figure>
  );
}

export default function GlintSupport2027() {
  // Dezelfde tracking als op de oude pagina, met dezelfde labels.
  useEffect(() => {
    trackGlintPage("glint_page_viewed", "glint-support");
  }, []);

  const onCta = (cta: string) => trackGlintPage("glint_cta_clicked", "glint-support", { cta });

  return (
    <Shell2027 page="standaard">
      <PaginaMeta pagina="glintSupport" />

      {/* Opening: het probleem dat de lezer al heeft */}
      <PageIntro eyebrow="Glint Support" title="The results are in. That is when the hard part starts.">
        <p className="m-0 text-ec-body">
          Your challenge was never finding out what needs attention. Glint tells you that. The challenge is getting
          leaders to act on it, in the weeks before the findings go quiet and the next cycle comes round.
        </p>
      </PageIntro>

      {/* Waarom het meestal stokt */}
      <section className="bg-ec-navy py-[88px] text-ec-on-dark">
        <Container>
          <div className="max-w-[820px]">
            <h2 className="m-0 break-words text-[28px] font-extrabold leading-[1.12] text-white md:text-[42px]">
              Standard programmes focus on structure and communication. Behaviour does not travel that way.
            </h2>
            <p className="mb-0 mt-5 text-[19px] leading-[1.55] text-[#c9d3ea]">
              Plans are announced, dashboards are shared, and the organisation waits. Real change spreads person to
              person, not top down. Progress starts when leaders stop trying to manage change and start designing how it
              spreads.
            </p>
            <p className="mb-0 mt-5 text-[19px] leading-[1.55] text-[#c9d3ea]">
              So we bring three things to a Glint programme, and the same team carries all three: the Customer Success
              work that keeps the cycle sound, the People Science that reads what the data is really saying, and the
              change design that gets a finding out of the deck and into how people behave.
            </p>
          </div>
        </Container>
      </section>

      {/* Customer Success */}
      <section className="bg-white py-[88px]">
        <Container>
          <div className="mb-12 max-w-[700px]">
            <Eyebrow>Customer Success</Eyebrow>
            <h2 className={H2}>Three moments where a cycle is won or lost</h2>
            <p className={LEAD}>
              Survey and cycle design, manager enablement, and managed reporting. One team from validation through to
              the action review, so nothing is handed over at the point it matters.
            </p>
          </div>
          <div className="flex flex-wrap gap-7">
            {PHASES.map((p) => (
              <div key={p.step} className={`flex min-w-0 flex-1 basis-[300px] flex-col gap-3.5 ${KAART_RAND} ${p.rand}`}>
                <h3 className="m-0 text-[24px] font-extrabold leading-[1.2]">{p.step}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{p.body}</p>
                <ul className="m-0 mt-1 flex list-none flex-col gap-2.5 p-0 text-[15px] leading-[1.55]">
                  {p.items.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span aria-hidden="true" className={`${p.stip} shrink-0 font-extrabold`}>
                        &bull;
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Waar de validatieronde naar zoekt */}
          <div className="mt-12 rounded-xl bg-ec-cream p-8 lg:p-10">
            <h3 className="mb-3 mt-0 text-[26px] font-extrabold leading-[1.2]">
              What we are looking for before you press send
            </h3>
            <p className="mb-6 mt-0 max-w-[640px] text-[17px] leading-[1.6] text-ec-body">
              None of this is difficult. It is just easy to miss when the launch date is fixed, the setup is a
              once-a-year job, and the whole organisation is about to see the result.
            </p>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-3 p-0 text-base leading-[1.5] sm:grid-cols-2">
              {FAILURES.map((f) => (
                <li key={f} className="border-l-4 border-ec-red pl-4">
                  {f}
                </li>
              ))}
            </ul>
          </div>

          {/* De rest van het jaar */}
          <div className="mt-14 border-t border-ec-line-3 pt-12">
            <div className="mb-9 max-w-[680px]">
              <h3 className="mb-3.5 mt-0 text-[30px] font-extrabold leading-[1.2]">Survey season is only the visible part</h3>
              <p className="m-0 text-[17px] leading-[1.6] text-ec-body">
                A cycle is two busy months. The licence is twelve, and most of what decides whether it was worth buying
                happens in the other ten.
              </p>
            </div>
            <div className="flex flex-wrap gap-7">
              {BETWEEN.map((b) => (
                <div
                  key={b.title}
                  className="min-w-0 flex-1 basis-[300px] rounded-xl border-t-[6px] border-t-ec-sky bg-ec-cream p-8"
                >
                  <h4 className="mb-2.5 mt-0 text-xl font-extrabold leading-[1.25]">{b.title}</h4>
                  <p className="m-0 text-base leading-[1.6] text-ec-body">{b.body}</p>
                </div>
              ))}
            </div>
          </div>

          <Quote {...QUOTE.cs} />
        </Container>
      </section>

      {/* People Science */}
      <section className="bg-ec-cream py-[88px]">
        <Container>
          <div className="mb-12 max-w-[720px]">
            <Eyebrow>People Science</Eyebrow>
            <h2 className={H2}>Reading what the data is actually saying</h2>
            <p className={LEAD}>
              Glint gives you scores, drivers and comments. It does not tell you which of those is a real signal, which is
              an artefact of how the question was asked, and which one is worth spending a leadership team&rsquo;s
              attention on.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {SCIENCE.map((s) => (
              <div key={s.title} className={`min-w-0 ${KAART_RAND} border-t-ec-teal${s.wide ? " md:col-span-2" : ""}`}>
                <h3 className="mb-3 mt-0 text-[22px] font-extrabold leading-[1.2]">{s.title}</h3>
                <p className="m-0 max-w-[760px] text-base leading-[1.6] text-ec-body">{s.body}</p>
              </div>
            ))}
          </div>
          <p className={`mt-11 ${UITGELICHT}`}>
            We did not sell you the licence and we do not resell it. So when the honest read is that your data does not
            support the conclusion someone in the room wants, that is the read you get.
          </p>

          <Quote {...QUOTE.ps} />
        </Container>
      </section>

      {/* Verandermanagement: de methode */}
      <section className="bg-white py-[88px]">
        <Container>
          <div className="flex flex-wrap items-center gap-x-14 gap-y-10">
            <div className="min-w-0 flex-[1.15_1_440px]">
              <Eyebrow>Infectious Change</Eyebrow>
              <h2 className={H2}>People follow people. Not plans.</h2>
              <p className="mb-4 mt-0 text-[17px] leading-[1.6] text-ec-body">
                We pinpoint the cultural signals, the influencers and the habits that decide whether a finding turns into
                a movement or a slide. Then we equip the few who move the many.
              </p>
              <p className="m-0 text-[17px] leading-[1.6] text-ec-body">
                It is behavioural science applied to your own listening data, which is a different thing from a change
                programme bolted on beside it.
              </p>
            </div>
            <ul className="m-0 flex min-w-0 flex-[0.85_1_300px] list-none flex-col gap-4 p-0 text-[17px] font-bold leading-[1.5]">
              {INFLUENCE.map((i) => (
                <li key={i} className="border-l-4 border-ec-teal pl-4">
                  {i}
                </li>
              ))}
            </ul>
          </div>

          {/* De zes onderdelen */}
          <div className="mt-14 border-t border-ec-line-3 pt-12">
            <div className="mb-11 max-w-[720px]">
              <h3 className="mb-3.5 mt-0 text-[30px] font-extrabold leading-[1.2]">Six capabilities, one live initiative</h3>
              <p className="m-0 text-[17px] leading-[1.6] text-ec-body">
                Infectious Change Design &copy; works through applied practice rather than workshops alone. Leaders learn
                the behavioural science of influence while running a real change initiative inside their own
                organisation, not a case study about someone else&rsquo;s. Every session leaves them with something
                usable: a stakeholder map, a behaviour script, an influence plan, a coaching approach.
              </p>
            </div>
            <ol className="m-0 grid list-none grid-cols-1 gap-7 p-0 md:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((c, i) => (
                <li key={c.title} className="min-w-0 rounded-xl border border-ec-line-3 p-[30px]">
                  <span className="block text-[15px] font-extrabold tracking-[2px] text-ec-body">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h4 className="mb-3 mt-2.5 text-[22px] font-extrabold leading-[1.2]">{c.title}</h4>
                  <p className="m-0 text-base leading-[1.6] text-ec-body">{c.body}</p>
                </li>
              ))}
            </ol>
            <p className={`mt-10 ${UITGELICHT}`}>
              Taken together those deliverables are a change playbook your own leaders wrote, and the influence to use it.
              That is what turns isolated improvements into a self-sustaining shift instead of a programme somebody has to
              keep pushing. A movement designed rather than declared.
            </p>
          </div>

          <Quote {...QUOTE.change} />
        </Container>
      </section>

      {/* Wat we voor je draaien */}
      <section className="bg-ec-cream py-[88px]">
        <Container>
          <div className="mb-12 max-w-[720px]">
            <Eyebrow>What we run for you</Eyebrow>
            <h2 className={H2}>On the licence you already own</h2>
            <p className={LEAD}>
              We do not sell you the platform and we do not resell the licence. These are the things we run on the one you
              already have, whether that is a first cycle or a programme that has been going for years.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {DELIVERY.map((d) => (
              <div key={d.title} className={`min-w-0 ${KAART_RAND} border-t-ec-sky`}>
                <h3 className="mb-3 mt-0 text-[22px] font-extrabold leading-[1.2]">{d.title}</h3>
                <p className="m-0 text-base leading-[1.6] text-ec-body">{d.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Slotband zoals op Platform Services: cyaan voor de navy footer, met de navy pilknop */}
      <section className="bg-ec-sky py-20">
        <Container className="flex flex-wrap items-center justify-between gap-x-14 gap-y-7">
          <div className="min-w-0 flex-[1_1_480px]">
            <h2 className="m-0 break-words text-[28px] font-extrabold leading-[1.12] md:text-[40px]">
              Your next cycle is already close.
            </h2>
            <p className="mb-0 mt-3.5 max-w-[600px] text-[19px] leading-[1.55]">
              Tell us where you are in it, and we will tell you honestly whether we can help before it launches or whether
              it is better to start with the one after.
            </p>
          </div>
          <Pill href={LINKS.contact} tone="navy" size="cta" onClick={() => onCta("Talk to us")}>
            Talk to us
          </Pill>
        </Container>
      </section>
    </Shell2027>
  );
}
