// Paden van de testsite. De eigen pagina's staan in SITE2027_PAGES.
export const SITE2027_PAGES = {
  home: "/",
  measureIt: "/measure-it",
  steerIt: "/steer-it",
  proveIt: "/prove-it",
  bmai: "/bmai",
} as const;

// Bestaande pagina's die de testsite ook moet kunnen tonen, omdat knoppen ernaar wijzen,
// plus de pagina's in de schil "standaard" zonder eigen navigatie (zoals Platform Services
// en de BMAI workshop guide).
export const SITE2027_SHARED_ROUTES = [
  "/platform-services",
  "/contact",
  "/privacy-policy",
  "/terms-of-service",
  "/cookie-settings",
  "/glint-support",
  "/workvivo",
  "/about",
  "/sectors",
  "/customers",
  "/bmai/workshop-guide",
  "/careers",
  "/events/zurich-2027",
  "/glint",
  "/microsoft",
  "/events/amsterdam-2026/registrations",
] as const;
