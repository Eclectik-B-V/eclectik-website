import { describe, expect, it } from "vitest";
import { LINKS } from "./links";
import { OVERSTAP_REDIRECTS } from "./redirects";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

describe("LINKS", () => {
  const bekend = new Set<string>([...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES]);

  // Scorecard en benchmark staan nog achter uitgeschakelde secties op Prove it en gaan via een doorverwijzing.
  const viaDoorverwijzing = ["scorecard", "benchmark"];
  const vanPaden = new Set(OVERSTAP_REDIRECTS.map((r) => r.van));
  // Geen pagina: het e-mailadres heeft een eigen test.
  const geenPagina = ["email"];

  it.each(Object.entries(LINKS).filter(([naam]) => !viaDoorverwijzing.includes(naam) && !geenPagina.includes(naam)))(
    "%s wijst naar een route van de testsite",
    (_naam, pad) => {
      expect(bekend.has(pad.split("#")[0])).toBe(true);
    },
  );

  it.each(viaDoorverwijzing)("%s is een doorverwijzing in de overstaptabel", (naam) => {
    expect(vanPaden.has(LINKS[naam as keyof typeof LINKS])).toBe(true);
  });

  it("email is een mailto-link naar info@eclectik.co", () => {
    expect(LINKS.email).toBe("mailto:info@eclectik.co");
  });

  it("platformServices is /platform-services en een route van de testsite", () => {
    expect(LINKS.platformServices).toBe("/platform-services");
    expect(bekend.has(LINKS.platformServices)).toBe(true);
  });
});
