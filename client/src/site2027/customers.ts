// Inhoud van /customers. De Warburtons-tekst is door de klant goedgekeurd en staat letterlijk
// in client/src/pages/GlintValue.tsx; customers.test.ts bewaakt dat. Citaten staan hier zonder
// aanhalingstekens (de pagina zet de gekrulde tekens eromheen), met dezelfde apostrof (U+2019) als /glint.
import { IMG } from "./assets";

export const CUSTOMERS_INTRO = {
  eyebrow: "Customers",
  titel: "What our customers measured, and what they did next.",
  tekst:
    "Two pieces of work with two different questions. Warburtons wanted to know which few things to act on after an employee survey. A Fortune Global 500 staffing company wanted to know whether Microsoft 365 Copilot was making a measurable difference, and for whom.",
};

export const WARBURTONS = {
  eyebrow: "Viva Glint · Customer Success & People Science",
  titel: "How Warburtons turned focused listening into visible action",
  profiel: [
    "Food manufacturing, bakery",
    "United Kingdom",
    "nearly 5,000 colleagues across 29 sites",
    "Microsoft Viva Glint",
    "two annual insight cycles to date",
  ],
  logo: "/images/clients/warburtons.png",
  logoAlt: "Warburtons",
  cijfers: [
    { cijfer: "3 years", onderschrift: "without a single declining question, out of 29 asked annually" },
    { cijfer: "+3 to 4 pts", onderschrift: "across priority areas in the latest cycle" },
    { cijfer: "83%", onderschrift: "survey participation, and still rising" },
  ],
  alineas: [
    "Warburtons has listened to colleagues for years. The challenge was never a lack of data or a disengaged workforce. It was how to turn a rich set of results into a small number of priorities across a sixth-generation family business with an average length of service of eleven years. In their own words: when we went after engagement actions before, we probably went after too much.",
    "Each cycle, the results are distilled into three strengths and three focus areas, a story the business can understand and act on. Analysis by site, age, gender, length of service and grade shows where action will have the greatest value, and the comments explain the experience behind the scores. The output is built to be used, not filed: practical recommendations for line managers, and an executive story presented to the board.",
    "Three strong years are not a finish line, and a 150th anniversary is not repeatable. The harder question is how you hold that level in a year with nothing to celebrate. That is the work in front of them now: sustaining focus, strengthening locally relevant action, and keeping employee feedback as a live source of evidence for business decisions.",
  ],
  pijlers: ["Communication", "Empowerment & Growth", "Career Development & Care"],
  foto: IMG.warburtonsTruck,
  fotoAlt: "A Warburtons delivery lorry on a town street",
  citaat:
    "We’ve got a very passionate workforce already, so improving from that position is hard to do. Eclectik has played a massive part in it.",
  toeschrijving: [
    "Stephen Friel",
    "Internal Communications Professional & Engagement Specialist",
    "Warburtons",
  ],
  ketenEyebrow: "From insight to action",
  ketenKoppen: ["What the data said", "What Warburtons did", "What changed"],
  keten: [
    {
      said: "Recognition was a focus area. Comments highlighted the need to make it more visible, and the nomination journey easier for manufacturing and distribution colleagues.",
      did: "Launched a new recognition programme, supported by visible Legends post boxes and locally celebrated awards across sites.",
      changed: "Up 5 points. Nominations through the programme have tripled.",
    },
    {
      said: "Insights highlighted the need to make communication more visible and accessible for a geographically dispersed frontline workforce.",
      did: "Installed 72 digital communication screens across sites, supported by the colleague magazine, the intranet and pilots on SMS and WhatsApp.",
      changed: "A more visible feedback loop. Frontline colleagues can see how feedback is being turned into action.",
    },
    {
      said: "Open comments ahead of the 150th anniversary said colleagues wanted more fun, and missed aspects of the culture they had known.",
      did: "Used the evidence to shape proposals including a bespoke Warburtons Monopoly board for colleagues and an additional day's holiday.",
      changed: "Evidence-led investment. Employee feedback gave leaders greater confidence in the proposals.",
    },
  ],
  tweedeCitaat:
    "The comments showed us how to make recognition visible for manufacturing and distribution colleagues, and how to make the journey easy. We wouldn’t have known that without Eclectik.",
  knop: "Ask for the full Warburtons case",
};

export const COPILOT = {
  eyebrow: "Microsoft 365 Copilot · Independent impact analysis",
  titel: "Where Copilot's value landed in a recruitment business",
  profiel: "Staffing and recruitment · North America · Fortune Global 500 · client not named",
  cijfers: [
    { cijfer: "$250 to $300", onderschrift: "positive impact per full-time employee per month" },
    { cijfer: "~200", onderschrift: "individual contributors in the analysis" },
    { cijfer: "3 to 4 months", onderschrift: "observation period" },
  ],
  alineas: [
    "In late 2024 a Fortune Global 500 staffing company rolled out Microsoft 365 Copilot in its North American recruitment solutions business. It had four goals: grow and stay ahead of competitors, deliver faster and at a higher standard, make people more productive and responsive, and improve the quality of its data.",
    "The company asked us for an independent analysis. We followed about 200 people in individual contributor roles for three to four months and measured what active use of Copilot changed in their work.",
    "Copilot produced between $250 and $300 of positive impact per full-time employee per month. The effect was largest among lower performers and people who had joined recently. Active users held more candidate interviews and rated more candidates, built stronger networks outside the company, and contributed more to the financial result.",
  ],
  adviesKop: "What we advised",
  advies: [
    "Aim adoption first at specific mid-tier performers who show the profile of early adopters. That gives the largest financial impact.",
    "Keep measuring impact during the rollout, using leading indicators.",
    "Select the next cohorts with the same precision, to speed up adoption across the rollout.",
  ],
  link: "How we measure this: Prove it",
};

// Gemeten aan het zichtbare deel van elk bestand (3 december 2026), lege rand niet meegeteld.
// verhouding: breedte gedeeld door hoogte. dichtheid: welk deel van dat vlak gevuld is.
const LOGO_METING = [
  { naam: "Alex Lee", src: IMG.clientAlexLee, verhouding: 1.2, dichtheid: 0.34 },
  { naam: "EFTA", src: IMG.clientEfta, verhouding: 1.59, dichtheid: 0.4 },
  { naam: "IMC", src: IMG.clientImc, verhouding: 5.42, dichtheid: 0.53 },
  { naam: "Almirall", src: IMG.clientAlmirall, verhouding: 2.76, dichtheid: 0.21 },
  { naam: "TD Industries", src: IMG.clientTdIndustries, verhouding: 1.49, dichtheid: 0.54 },
  { naam: "Warburtons", src: IMG.clientWarburtons, verhouding: 4, dichtheid: 0.48 },
  { naam: "Westfalen", src: IMG.clientWestfalen, verhouding: 4, dichtheid: 0.28 },
  { naam: "Breitling", src: IMG.clientBreitling, verhouding: 2.58, dichtheid: 0.17 },
  { naam: "Pepkor", src: IMG.clientPepkor, verhouding: 5.54, dichtheid: 0.55 },
];

// Optisch even groot: in een referentievak van 200 bij 100 krijgt elk logo hetzelfde oppervlak,
// zodat een smal woordmerk en een bijna vierkant beeldmerk even zwaar wegen. Een dun lijnlogo
// oogt lichter dan een vol woordmerk, dus de maat schuift mee met de dichtheid (vierdemachtswortel,
// een milde correctie). De breedte is een percentage van het vak, zodat de verhoudingen op elke
// schermbreedte gelijk blijven.
const VAK_BREEDTE = 200;
const LOGO_OPPERVLAK = 4600;
const GEMIDDELDE_DICHTHEID = LOGO_METING.reduce((som, l) => som + l.dichtheid, 0) / LOGO_METING.length;

// Volgorde van de oude homepage.
export const KLANTLOGOS = LOGO_METING.map(({ naam, src, verhouding, dichtheid }) => {
  const breedtePx = Math.sqrt(LOGO_OPPERVLAK * verhouding) * (GEMIDDELDE_DICHTHEID / dichtheid) ** 0.25;
  return { naam, src, verhouding, breedte: Math.round((breedtePx / VAK_BREEDTE) * 1000) / 10 };
});

export const CUSTOMERS_AFSLUITER = {
  titel: "What would you want to know about your own programme?",
  knop: "Talk to us",
};
