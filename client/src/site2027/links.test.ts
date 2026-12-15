import { describe, expect, it } from "vitest";
import { BMAI_PADEN, LINKS, PADEN, huidigeLinkSituatie, maakLinks, type LinkNaam } from "./links";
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

const TEST = { bmaiOpEigenDomein: false, eclectikOrigin: "https://2027.eclectik.co" };
const BMAI_NAMEN = ["bmai", "bmaiPoster", "workshopGuide", "bmaiApp", "planWorkshop", "bmaiWaitlist"] as const;

describe("maakLinks", () => {
  it("oude site: exact de paden van nu, wat de schakelaar ook zegt", () => {
    expect(maakLinks("oud", TEST)).toEqual(PADEN);
    expect(maakLinks("oud", { ...TEST, bmaiOpEigenDomein: true })).toEqual(PADEN);
  });

  it("nieuwe Eclectik-site met de schakelaar uit: exact de paden van nu", () => {
    expect(maakLinks("eclectik", TEST)).toEqual(PADEN);
    expect(PADEN.planWorkshop).toBe("/contact");
    expect(PADEN.bmaiWaitlist).toBe("/contact");
  });

  it("nieuwe Eclectik-site met de schakelaar aan: BMAI-links naar het eigen domein, de rest gelijk", () => {
    const links = maakLinks("eclectik", { ...TEST, bmaiOpEigenDomein: true });
    expect(links.bmai).toBe("https://www.letsbmai.com/");
    expect(links.bmaiPoster).toBe("https://www.letsbmai.com/#poster");
    expect(links.workshopGuide).toBe("https://www.letsbmai.com/workshop-guide");
    expect(links.bmaiApp).toBe("https://www.letsbmai.com/#app");
    expect(links.planWorkshop).toBe("https://www.letsbmai.com/#request");
    expect(links.bmaiWaitlist).toBe("https://www.letsbmai.com/#waitlist");
    for (const naam of Object.keys(PADEN) as LinkNaam[]) {
      if (!(BMAI_NAMEN as readonly string[]).includes(naam)) expect(links[naam]).toBe(PADEN[naam]);
    }
  });

  it("BMAI-host: eigen pagina's binnen het domein, de rest volledig naar de Eclectik-site", () => {
    const links = maakLinks("bmai", TEST);
    expect(links).toMatchObject(BMAI_PADEN);
    expect(links.planWorkshop).toBe("/#request");
    expect(links.bmaiWaitlist).toBe("/#waitlist");
    expect(links.email).toBe("mailto:info@eclectik.co");
    expect(links.home).toBe("https://2027.eclectik.co/");
    expect(links.contact).toBe("https://2027.eclectik.co/contact");
    expect(links.privacy).toBe("https://2027.eclectik.co/privacy-policy");
    expect(links.platformServices).toBe("https://2027.eclectik.co/platform-services");
    for (const naam of Object.keys(PADEN) as LinkNaam[]) {
      if ((BMAI_NAMEN as readonly string[]).includes(naam) || naam === "email") continue;
      expect(links[naam]).toBe("https://2027.eclectik.co" + PADEN[naam]);
    }
  });

  it("BMAI-host na de overstap: de rest gaat naar www", () => {
    expect(maakLinks("bmai", { ...TEST, eclectikOrigin: "https://www.eclectik.co" }).measureIt).toBe(
      "https://www.eclectik.co/measure-it",
    );
  });

  it("BMAI-host: de schakelaar van de Eclectik-site doet er niet toe", () => {
    expect(maakLinks("bmai", { ...TEST, bmaiOpEigenDomein: true })).toEqual(maakLinks("bmai", TEST));
  });
});

describe("LINKS zonder window", () => {
  it("de situatie is de oude site en het laden gooit niet", () => {
    expect(huidigeLinkSituatie()).toBe("oud");
    expect(LINKS).toEqual(PADEN);
  });
});
