// Alle links van de testsite staan hier. Pagina's gebruiken alleen LINKS.
export const LINKS = {
  home: "/",
  measureIt: "/measure-it",
  steerIt: "/steer-it",
  proveIt: "/prove-it",
  bmai: "/bmai",
  // Opvolger van /hrtechservices (besluit Olivier).
  platformServices: "/platform-services",
  scorecard: "/scorecard",
  contact: "/contact",
  privacy: "/privacy-policy",
  glintSupport: "/glint-support",
  seerSupport: "/workvivo",
  benchmark: "/benchmark",
  about: "/about",
  sectors: "/sectors",
  customers: "/customers",
  careers: "/careers",
  zurichEvent: "/events/zurich-2027",
  // "Start with a feasibility check" gaat naar het contactformulier (besluit Olivier).
  feasibilityCheck: "/contact",
  // Voorlopig: de Action Gap Scan bestaat nog niet, dus tijdelijk naar het contactformulier.
  actionGapScan: "/contact",
  // De gele knop in de header, in plaats van de scorecard (Olivier, 1 december 2026).
  bmaiPoster: "/bmai#poster",
  // Voorlopig: de workshopgids is er nog niet, dus naar het postergedeelte op de BMAI-pagina.
  workshopGuide: "/bmai#poster",
  // "Plan a workshop" gaat naar het contactformulier.
  planWorkshop: "/contact",
  // De sectie over de workshopapp op de BMAI-pagina.
  bmaiApp: "/bmai#app",
  // Geen pagina maar het e-mailadres van de contactpagina.
  email: "mailto:info@eclectik.co",
} as const;
