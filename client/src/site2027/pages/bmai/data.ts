import { pilTekst, type BmaiStapId } from "@shared/bmaiLadder";
import { LINKS } from "../../links";

// Teksten van /bmai, letterlijk uit de export (docs/design-b/bmai.html). De kleuren zijn sinds
// 9 december 2026 de notitiekleuren van de workshopapp (zie papier.tsx).

export const VRAGEN = [
  {
    no: "1",
    titel: "What changed in the work?",
    tekst: "Not which tools you switched on.",
    kaart: "bg-ec-yellow -rotate-[1.5deg]",
  },
  {
    no: "2",
    titel: "Who owns that change?",
    tekst: "One name. Not a committee.",
    kaart: "bg-ec-sky rotate-1",
  },
  {
    no: "3",
    titel: "What is it worth?",
    tekst: "In measurable business outcomes, not just perceptions.",
    kaart: "bg-[#c9d4ff] -rotate-[0.5deg]",
  },
];

export const BANDEN = [
  {
    titel: "1 People",
    tekst: "Whether people use the tools, trust them, and have the conditions to change how they work.",
    kleur: "bg-ec-yellow",
  },
  {
    titel: "2 Process",
    tekst: "Where the work itself is redesigned around what the tools can now do.",
    kleur: "bg-ec-sky",
  },
  {
    titel: "3 Technology",
    tekst: "The platforms and data behind it, what they cost, and whether they can be trusted.",
    kleur: "bg-[#c9d4ff]",
  },
];

type Stap = {
  id: BmaiStapId;
  pil: string;
  titel: string;
  tekst: string;
  knop: string;
  href?: string;
  // "afrekenen" start de Stripe Checkout in plaats van een link te volgen.
  actie?: "afrekenen";
  kaart: string;
  pilKleur: string;
  tekstKleur: string;
  knopKleur: string;
};

// De ladder van 1 december 2026, met prijzen sinds het ontwerp van 14 december 2026. De pil
// (nummer en prijs) komt uit shared/bmaiLadder.ts, zodat de prijs op een plek staat.
export const STAPPEN: Stap[] = [
  {
    id: "canvas",
    pil: pilTekst("canvas"),
    titel: "Download the canvas",
    tekst:
      "Get the BMAI canvas with a short introduction to the framework.",
    knop: "Download the canvas",
    href: "#poster",
    kaart: "text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    id: "guide",
    pil: pilTekst("guide"),
    titel: "Get the workshop guide",
    tekst:
      "A step-by-step guide to run the workshop with your own team.",
    knop: "Get the workshop guide",
    href: LINKS.workshopGuide,
    kaart: "text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    id: "tool",
    pil: pilTekst("tool"),
    titel: "Use the BMAI Canvas online tool",
    tekst:
      "Run the workshop on screens instead of sticky notes. One-time price per session leader. Not available yet: join the waitlist. Workshop participants get a discount.",
    knop: "Join the waitlist",
    href: LINKS.bmaiWaitlist,
    kaart: "text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    id: "workshop",
    pil: pilTekst("workshop"),
    titel: "Become a BMAI session leader",
    tekst:
      "An online workshop that teaches you to lead a BMAI session with your own teams or clients. Price per participant. We agree on the date with you after booking.",
    knop: "Book your seat",
    actie: "afrekenen",
    kaart: "text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    id: "facilitated",
    pil: pilTekst("facilitated"),
    titel: "Request a BMAI Facilitated Workshop",
    tekst:
      "Work with Eclectik to map your AI initiatives, identify value opportunities, clarify ownership and agree on next steps. Online, led by a certified session leader. You receive an invoice after we agree on the date.",
    knop: "Request a workshop",
    href: LINKS.planWorkshop,
    kaart: "bg-ec-navy text-white",
    pilKleur: "bg-ec-yellow text-ec-navy",
    tekstKleur: "text-ec-on-dark",
    knopKleur: "bg-ec-yellow text-ec-navy",
  },
];

export const ZITPLAATSEN = [
  {
    titel: "Business owners",
    pijn: "AI spend with no visible return.",
    tekst: "One page that shows which AI work changes results, which is stuck, and what to fix first.",
  },
  {
    titel: "HR and people leads",
    pijn: "Tools are used, but not trusted or fully adopted.",
    tekst: "A people band that is measured and owned, so adoption is tracked instead of assumed.",
  },
  {
    titel: "IT leads",
    pijn: "Tools deployed that nobody owns or uses.",
    tekst: "A clear list of what runs, who owns it, and what to fix, merge or retire.",
  },
  {
    titel: "Change and AI leads",
    pijn: "Every team talks about AI in a different language.",
    tekst: "One shared page to run the conversation from, with an owner named for each layer.",
  },
  {
    titel: "Finance leaders",
    pijn: "AI investments without a clear connection to business value.",
    tekst:
      "A structured view of investment, expected outcomes and measurable value drivers, supporting better investment decisions.",
  },
];

// De sectie over de BMAI-workshopapp.
export const WORKSHOP_APP = {
  pil: "Coming soon \u00b7 BMAI workshop app",
  kop: "Run the workshop on screens instead of sticky notes",
  intro:
    "The BMAI workshop app takes the agenda from the workshop guide and runs it in the room. The facilitator puts the shared canvas on the big screen. Everyone else writes on their own laptop or phone, in silence, one idea per note.",
  punten: [
    {
      titel: "Silent writing rounds",
      tekst:
        "Each step opens with a few minutes of silent writing, with questions for each role. Notes stay hidden until the facilitator shows them all at once.",
    },
    {
      titel: "Notes land where they belong",
      tekst:
        "Every note appears in its band and step, in the colour of the writer's seat. Empty cells show up under Discuss first. The facilitator stacks duplicates and marks clashes.",
    },
    {
      titel: "A result you can act on",
      tekst:
        "The session ends with an owner for each band, actions with owners and dates, the three riskiest assumptions and what to measure.",
    },
    {
      titel: "Only your team can read it",
      tekst: "Notes are encrypted in the browser before they are sent. Eclectik cannot read your workshop.",
    },
  ],
  bijschrift: "Screens from the app, filled in with Kestrel Insurance, the fictional example in the workshop guide.",
  alt: {
    begeleider: "The facilitator's screen: the BMAI canvas with the group's notes",
    deelnemer: "A participant writing a note on a phone",
    resultaat: "The result screen with owners, actions, assumptions and measures",
  },
  knop: "Join the waitlist",
  regel: "The app is not available yet. Join the waitlist and we will tell you when it is.",
};
