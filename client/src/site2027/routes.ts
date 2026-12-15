import { WORKSHOP_BEDANKT_PAD } from "@shared/bmaiLadder";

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

// Paden van www.letsbmai.com: de BMAI-pagina, de workshop guide en de bedankpagina na het afrekenen.
export const BMAI_ROUTES = {
  bmai: "/",
  workshopGuide: "/workshop-guide",
  workshopBedankt: WORKSHOP_BEDANKT_PAD,
} as const;

// De paden die BMAI op www.eclectik.co had. Op het BMAI-domein sturen ze in een keer door
// naar een route van het domein zelf, zodat een oude link nooit een ketting vormt.
export const BMAI_INTERNE_REDIRECTS = [
  { van: "/bmai", naar: "/" },
  { van: "/bmai/workshop-guide", naar: "/workshop-guide" },
] as const;
