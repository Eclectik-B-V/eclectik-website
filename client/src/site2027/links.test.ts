import { describe, expect, it } from "vitest";
import { LINKS } from "./links";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

describe("LINKS", () => {
  const bekend = new Set<string>([...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES]);

  it.each(Object.entries(LINKS))("%s wijst naar een route van de testsite", (_naam, pad) => {
    expect(bekend.has(pad.split("#")[0])).toBe(true);
  });

  it("platformServices is /platform-services en een route van de testsite", () => {
    expect(LINKS.platformServices).toBe("/platform-services");
    expect(bekend.has(LINKS.platformServices)).toBe(true);
  });
});

describe("www-header en -footer op de testsite", () => {
  // Met de hand overgenomen uit client/src/components/site/SiteHeader.tsx en SiteFooter.tsx,
  // die de gedeelde www-pagina's (/contact, /scorecard, ...) tonen. Ontbreekt hier een pad, dan
  // geeft een link in die header of footer op de testsite een 404.
  const wwwPaden = [
    "/",
    "/consulting",
    "/hrtechservices",
    "/bmai",
    "/about",
    "/sectors",
    "/careers",
    "/contact",
    "/scorecard",
    "/privacy-policy",
    "/terms-of-service",
    "/cookie-settings",
    "/events/zurich-2027",
  ];
  const bekend = new Set<string>([...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES]);

  it.each(wwwPaden)("%s is een route van de testsite", (pad) => {
    expect(bekend.has(pad)).toBe(true);
  });
});
