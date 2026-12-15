import {
  BMAI_OP_EIGEN_DOMEIN,
  BMAI_ORIGIN,
  NIEUWE_SITE_OP_WWW,
  eclectikOriginVoorBmai,
  isBmaiSite,
  isNieuweSite,
} from "./host";

// De paden van de nieuwe Eclectik-site. Dit is de basis: maakLinks() leidt er de links per situatie van af.
export const PADEN = {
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
  // De downloadpagina van de BMAI workshop guide.
  workshopGuide: "/bmai/workshop-guide",
  // "Request a workshop" gaat naar het contactformulier.
  planWorkshop: "/contact",
  // De sectie over de workshopapp op de BMAI-pagina.
  bmaiApp: "/bmai#app",
  // De wachtlijst voor de online tool: op de oude site het contactformulier, op de BMAI-pagina het aanvraagformulier.
  bmaiWaitlist: "/contact",
  // Geen pagina maar het e-mailadres van de contactpagina.
  email: "mailto:info@eclectik.co",
} as const;

export type LinkNaam = keyof typeof PADEN;
export type Links = Readonly<Record<LinkNaam, string>>;

// "oud": de oude site en elke onbekende host. "eclectik": de nieuwe Eclectik-site (testhost, later www).
// "bmai": www.letsbmai.com.
export type LinkSituatie = "oud" | "eclectik" | "bmai";

// De BMAI-pagina's binnen het eigen domein.
export const BMAI_PADEN = {
  bmai: "/",
  bmaiPoster: "/#poster",
  workshopGuide: "/workshop-guide",
  bmaiApp: "/#app",
  // Het aanvraagformulier op de BMAI-pagina, met de keuze via het anker.
  planWorkshop: "/#request",
  bmaiWaitlist: "/#waitlist",
} as const;

const BMAI_NAMEN = Object.keys(BMAI_PADEN) as (keyof typeof BMAI_PADEN)[];

// Pure functie: de links voor een situatie. Zie de tabel onder "Links" in het ontwerp.
export function maakLinks(
  situatie: LinkSituatie,
  opties: { bmaiOpEigenDomein: boolean; eclectikOrigin: string },
): Links {
  if (situatie === "oud") return PADEN;

  if (situatie === "eclectik") {
    if (!opties.bmaiOpEigenDomein) return PADEN;
    const links: Record<LinkNaam, string> = { ...PADEN };
    for (const naam of BMAI_NAMEN) links[naam] = BMAI_ORIGIN + BMAI_PADEN[naam];
    return links;
  }

  // BMAI-host: eigen pagina's binnen het domein, de rest volledig naar de Eclectik-site.
  // Het e-mailadres verandert nooit.
  const links: Record<LinkNaam, string> = { ...PADEN };
  for (const naam of Object.keys(PADEN) as LinkNaam[]) {
    if (naam !== "email") links[naam] = opties.eclectikOrigin + PADEN[naam];
  }
  for (const naam of BMAI_NAMEN) links[naam] = BMAI_PADEN[naam];
  return links;
}

export function huidigeLinkSituatie(): LinkSituatie {
  if (isBmaiSite()) return "bmai";
  if (isNieuweSite()) return "eclectik";
  return "oud";
}

// Deze module wordt ook op de oude site geladen (Layout.tsx via Shell2027 en navigation.ts,
// en ContactForm.tsx importeert LINKS zelf). Daar moet dit exact de paden van nu opleveren en
// nooit een fout gooien, ook niet zonder window (tests): host.ts vangt dat af en de situatie is dan "oud".
// Pagina's gebruiken alleen LINKS.
export const LINKS: Links = maakLinks(huidigeLinkSituatie(), {
  bmaiOpEigenDomein: BMAI_OP_EIGEN_DOMEIN,
  eclectikOrigin: eclectikOriginVoorBmai(NIEUWE_SITE_OP_WWW),
});
