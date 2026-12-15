import { IMG } from "../../assets";

// Teksten en gegevens van Prove it, letterlijk uit de export.
export const RECEIVE = ["What AI contributed", "Where the value concentrated", "What the next investment decision should assume"];

export const PROOFS = [
  {
    rand: "border-t-ec-navy",
    label: "PROOF OF VALUE · CFO & CIO",
    titel: "What is AI delivering in the P&L?",
    intro: "We model ROI, TCO and adoption economics on your available licence, usage, telemetry, operational and financial data.",
    tekst:
      "Cohorts, outcome definitions and analytical methods are established upfront. Where the available data supports it, counterfactual estimation is used to assess the contribution of AI while accounting for other factors influencing business outcomes.",
    ontvang: "An independent, evidence-based value statement your CFO can interrogate",
    voet: ["Feasibility check: typically 2 weeks", "Analysis: typically 4 to 6 weeks"],
  },
  {
    rand: "border-t-ec-sky",
    label: "PROOF OF CHANGE · TRANSFORMATION LEADERS",
    titel: "Is your workforce actually changing?",
    intro: "Rollout numbers tell you what was implemented. They do not tell you what changed in the work.",
    tekst:
      "We combine employee listening data, adoption insights and relevant behavioural indicators with people science to understand how AI is changing the way people work, where it creates value and where additional support is needed.",
    ontvang: "An independent picture of how working patterns are actually moving, tied back to real adoption.",
    voet: ["Levers: transparency, perceived fairness, human oversight"],
  },
];

// Methodeteksten letterlijk uit de export (nog in validatie, niet bijschaven).
export const METHOD = [
  { no: "01", titel: "Cohorts named in advance", tekst: "Who is compared with whom is settled before the data is read." },
  {
    no: "02",
    titel: "One stable outcome definition",
    tekst: "Fixed for the whole analysis, so the goalposts cannot move.",
  },
  {
    no: "03",
    titel: "An estimator chosen up front",
    tekst:
      "Where the data supports it, counterfactual estimation assesses the contribution of AI while accounting for other factors that influence business outcomes.",
  },
];

export const RUNS = [
  {
    stijl: "bg-ec-navy text-white",
    kop: "text-ec-sky",
    tekst: "text-[#c9d3ea]",
    label: "TYPICALLY 2 WEEKS",
    titel: "Data feasibility check",
    uitleg: "We assess whether the available data can support a meaningful analysis and define the proposed scope.",
  },
  {
    stijl: "border border-[#d9d6cc]",
    kop: "text-[#2f6f80]",
    tekst: "text-ec-body",
    label: "TYPICALLY 4 TO 6 WEEKS",
    titel: "Analysis",
    uitleg: "Financial and human impact analysis, based on the agreed methodology and available data.",
  },
  {
    stijl: "border border-[#d9d6cc]",
    kop: "text-[#2f6f80]",
    tekst: "text-ec-body",
    label: "DELIVERY",
    titel: "Value statement",
    uitleg: "Evidence, findings, limitations and implications for future investment decisions.",
  },
];

export const ORGS = [
  {
    label: "MICROSOFT",
    kleur: "text-[#c9d3ea]",
    titel: "What's next?",
    tekst: "How organisations are preparing for the era of agentic work, drawing on Microsoft's New Future of Work research.",
  },
  {
    label: "ECLECTIK",
    kleur: "text-ec-yellow",
    titel: "What's real?",
    tekst:
      "Evidence beyond AI usage. How data and analytics reveal the real impact of AI transformation, and where change is needed most.",
  },
  {
    label: "PWC",
    kleur: "text-[#c9d3ea]",
    titel: "How do people feel?",
    tekst:
      "What PwC's global Hopes and Fears survey says about how employees are experiencing AI and the changing world of work.",
  },
];

export const AGENDA = [
  { tijd: "14:30", titel: "What's next?", wie: "MICROSOFT" },
  { tijd: "15:00", titel: "What's real?", wie: "ECLECTIK" },
  { tijd: "16:00", titel: "How do people feel?", wie: "PWC" },
  { tijd: "16:30", titel: "Roundtable discussion", wie: "" },
];

export const SPEAKERS = [
  { foto: IMG.portraitKirstenBarker, naam: "Kirsten Barker", rol: "PwC Switzerland, moderator" },
  { foto: IMG.portraitStefanieThommen, naam: "Stefanie Thommen", rol: "Microsoft Switzerland" },
  { foto: IMG.portraitManishGoel, naam: "Manish Goel", rol: "Eclectik" },
  { foto: IMG.portraitRoxanneLorimer, naam: "Roxanne Lorimer", rol: "PwC Switzerland" },
];

