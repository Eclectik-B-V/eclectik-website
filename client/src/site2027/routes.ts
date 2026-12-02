// Paden van de testsite. De eigen pagina's staan in SITE2027_PAGES.
export const SITE2027_PAGES = {
  home: "/",
  measureIt: "/measure-it",
  steerIt: "/steer-it",
  proveIt: "/prove-it",
  bmai: "/bmai",
} as const;

// Bestaande pagina's die de testsite ook moet kunnen tonen, omdat knoppen ernaar wijzen,
// plus de pagina's in de schil "standaard" zonder eigen navigatie (zoals Platform Services).
export const SITE2027_SHARED_ROUTES = [
  "/consulting",
  "/hrtechservices",
  "/platform-services",
  "/scorecard",
  "/contact",
  "/privacy-policy",
  "/terms-of-service",
  "/cookie-settings",
  "/glint-support",
  "/workvivo",
  "/benchmark",
  "/insights",
  "/about",
  "/sectors",
  "/careers",
  "/proof-of-value",
  "/events/zurich-2027",
] as const;
