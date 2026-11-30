import { LINKS } from "../../links";

// Teksten en kleuren van /bmai, letterlijk uit de export (docs/design-b/bmai.html).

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
    kaart: "bg-ec-on-dark -rotate-[0.5deg]",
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
    kleur: "bg-ec-on-dark",
  },
];

export const STAPPEN = [
  {
    pil: "01 · Explore BMAI",
    label: "FREE",
    titel: "BMAI Canvas",
    tekst: "Download the free BMAI canvas and a short introduction to the framework.",
    knop: "Download the canvas",
    href: "#poster",
    kaart: "bg-[#fff3cc] text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    pil: "02 · Run your own workshop",
    label: "SELF-SERVICE",
    titel: "BMAI Workshop Guide",
    tekst: "A structured, step-by-step guide to help your team apply the BMAI framework independently.",
    knop: "Get the workshop guide",
    href: LINKS.workshopGuide,
    kaart: "bg-white text-ec-navy",
    pilKleur: "bg-ec-navy text-ec-yellow",
    tekstKleur: "text-ec-navy",
    knopKleur: "bg-ec-navy text-white",
  },
  {
    pil: "03 · Work with Eclectik",
    label: "WITH US",
    titel: "BMAI Facilitated Workshop",
    tekst:
      "Work with Eclectik to map your AI initiatives, identify value opportunities, clarify ownership and agree on next steps.",
    knop: "Plan a workshop",
    href: LINKS.workshopGuide,
    kaart: "bg-ec-navy text-white shadow-[8px_8px_0_#ffc000]",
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
