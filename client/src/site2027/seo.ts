// Titel, omschrijving en canonical per pagina van de nieuwe site. Platte data,
// zodat de test dit zonder React kan lezen. Omschrijvingen komen uit zinnen die
// al op de pagina staan.
import { BMAI_ORIGIN } from "./host";
import { BMAI_ROUTES } from "./routes";
import { VOORLOPIG } from "./voorlopig";

export type PaginaSeo = { pad: string; titel: string; omschrijving: string };

export const CANONICAL_ORIGIN = "https://www.eclectik.co";

export const SEO = {
  // De tweede zin stond in de hero tot die op 9 december 2026 werd ingekort tot alleen de vraag.
  home: {
    pad: "/",
    titel: "Eclectik | Independent AI Transformation Assurance",
    omschrijving:
      "Is your AI transformation actually working? Measure it. Steer it. Prove it. Three ways to find out, in your people and in the P&L.",
  },
  measureIt: {
    pad: "/measure-it",
    titel: "Measure it, what AI is doing to the work | Eclectik",
    omschrijving:
      "For some groups AI is a resource. For others it is one more demand. Which one dominates differs per group, so it has to be measured, not assumed.",
  },
  steerIt: {
    pad: "/steer-it",
    titel: "Steer it, Eclectik with Workvivo and Seer | Eclectik",
    omschrijving:
      "Employee insights only create value when they lead to action. Eclectik connects employee listening, communication, manager enablement and action planning.",
  },
  proveIt: {
    pad: "/prove-it",
    titel: `Prove it, independent evidence with ${VOORLOPIG.partnerNamen} | Eclectik`,
    omschrijving:
      "We combine econometric modelling, people science and business insights to provide evidence that supports better investment decisions.",
  },
  bmai: {
    pad: "/bmai",
    titel: "BMAI, the canvas | Eclectik",
    omschrijving:
      "BMAI (Business Model AI) is a practical framework that connects people, process and technology to business value.",
  },
  // Kop en eerste zin van de intro van de pagina (tekst van de oude pagina HR Tech Services).
  platformServices: {
    pad: "/platform-services",
    titel: "Platform Services | Eclectik",
    omschrijving:
      "Independent support for the platform you already run. We run Customer Success and People Science for organisations on Viva Glint and on Workvivo Seer.",
  },
  // Omschrijving van de oude pagina (client/src/pages/Contact.tsx) zonder de zin over de nieuwsbrief.
  contact: {
    pad: "/contact",
    titel: "Contact | Eclectik",
    omschrijving: "Get in touch with Eclectik. Contact us directly to start your AI transformation.",
  },
  // Kop en de eerste twee zinnen van de intro. De omschrijving van de oude pagina
  // (client/src/pages/GlintSupport.tsx) is met 184 tekens te lang.
  glintSupport: {
    pad: "/glint-support",
    titel: "Glint Support | Eclectik",
    omschrijving:
      "The results are in. That is when the hard part starts. Your challenge was never finding out what needs attention. Glint tells you that.",
  },
  // Eerste twee zinnen van de intro. De omschrijving van de oude pagina
  // (client/src/pages/WorkvivoSeer.tsx) is met 275 tekens te lang.
  workvivo: {
    pad: "/workvivo",
    titel: "Workvivo and Seer | Eclectik",
    omschrijving:
      "Eclectik is a Workvivo and Seer partner for organisations that want their employee experience investment to show up in the numbers.",
  },
  // Omschrijving van de oude pagina (client/src/pages/Sectors.tsx), die al binnen de maat valt.
  sectors: {
    pad: "/sectors",
    titel: "Sectors we serve | Eclectik",
    omschrijving:
      "Workplace signals and AI measurement across manufacturing, agriculture, telecommunications, utilities, transport, retail, finance and life sciences.",
  },
  // Eerste en laatste zin van de intro. De omschrijving van de oude pagina (client/src/pages/AboutUs.tsx)
  // is met 164 tekens te lang.
  about: {
    pad: "/about",
    titel: "About us | Eclectik",
    omschrijving:
      "Eclectik is an independent AI transformation measurement specialist. Partners deliver the transformation; we prove whether it works.",
  },
  customers: {
    pad: "/customers",
    titel: "Customers | Eclectik",
    omschrijving:
      "How Warburtons and a Fortune Global 500 staffing company used independent evidence on Viva Glint and Microsoft 365 Copilot.",
  },
  bmaiGuide: {
    pad: "/bmai/workshop-guide",
    titel: "BMAI workshop guide | Eclectik",
    omschrijving:
      "A practical guide for the person who runs a BMAI workshop with colleagues: preparation, agenda, questions per part of the canvas and what to do afterwards.",
  },
} satisfies Record<string, PaginaSeo>;

// De twee BMAI-pagina's en hun route op het BMAI-domein. Het enige punt waar de SEO-sleutels
// (bmaiGuide) op de sleutels van BMAI_ROUTES (workshopGuide) worden afgebeeld.
const BMAI_PAGINA_ROUTE = {
  bmai: BMAI_ROUTES.bmai,
  bmaiGuide: BMAI_ROUTES.workshopGuide,
} as const;

// Op het BMAI-domein wijzen alleen de twee BMAI-pagina's naar zichzelf; al het andere houdt de www-canonical.
export function canonicalVoor(pagina: keyof typeof SEO, opBmai: boolean): string {
  if (opBmai && pagina in BMAI_PAGINA_ROUTE) {
    return BMAI_ORIGIN + BMAI_PAGINA_ROUTE[pagina as keyof typeof BMAI_PAGINA_ROUTE];
  }
  return CANONICAL_ORIGIN + SEO[pagina].pad;
}
