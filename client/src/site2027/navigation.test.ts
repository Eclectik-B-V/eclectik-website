import { describe, expect, it } from "vitest";
import { LINKS } from "./links";
import { FOOTER_COLUMNS, HOOFDNAVIGATIE, NAVIGATION, TRACKS } from "./navigation";
import { SITE2027_PAGES } from "./routes";

const toegestaan = new Set<string>(Object.values(LINKS));
const isOk = (href: string) => href.startsWith("#") || toegestaan.has(href);

describe("navigatie", () => {
  it("heeft een configuratie voor elke pagina", () => {
    expect(Object.keys(NAVIGATION).sort()).toEqual([...Object.keys(SITE2027_PAGES), "standaard"].sort());
  });

  it("standaard (gedeelde pagina's) heeft de items en knoppen van home, een lichte header en de volledige footer", () => {
    expect(NAVIGATION.standaard.items).toEqual(NAVIGATION.home.items);
    expect(NAVIGATION.standaard.buttons).toEqual(NAVIGATION.home.buttons);
    expect(NAVIGATION.standaard.tone).toBe("light");
    expect(NAVIGATION.standaard.footer.kind).toBe("full");
  });

  it.each(Object.entries(NAVIGATION))("%s: elke href is een LINKS-waarde of een anker", (_pagina, nav) => {
    for (const item of nav.items) {
      if (item.kind === "menu") for (const l of item.links) expect(isOk(l.href)).toBe(true);
      else expect(isOk(item.href)).toBe(true);
    }
    for (const knop of nav.buttons) expect(isOk(knop.href)).toBe(true);
  });

  it("Platform Services linkt in elke navigatie naar de pagina", () => {
    const platform = Object.values(NAVIGATION).flatMap((nav) => nav.items.filter((i) => i.kind === "platform"));
    expect(platform.length).toBeGreaterThan(0);
    for (const item of platform) expect(item.href).toBe(LINKS.platformServices);
  });

  it("footerlinks zijn LINKS-waarden", () => {
    for (const lijst of Object.values(FOOTER_COLUMNS)) for (const l of lijst) expect(isOk(l.href)).toBe(true);
    for (const t of Object.values(TRACKS)) expect(isOk(t.href)).toBe(true);
  });

  it("de korte footer toont de andere tracks, nooit de eigen", () => {
    const eigen = { measureIt: "measureIt", steerIt: "steerIt", proveIt: "proveIt" } as const;
    for (const [pagina, key] of Object.entries(eigen)) {
      const f = NAVIGATION[pagina as keyof typeof NAVIGATION].footer;
      expect(f.kind === "short" && f.tracks.includes(key)).toBe(false);
    }
  });

  it("de footerkolom Company is About us, Customers, Sectors, Careers en Contact", () => {
    expect(FOOTER_COLUMNS.company.map((l) => l.label)).toEqual(["About us", "Customers", "Sectors", "Careers", "Contact"]);
  });

  it("het hoofdmenu heeft Company als uitklapmenu met de footerlinks (ook Contact), en Contact apart ernaast", () => {
    expect(HOOFDNAVIGATIE.map((i) => i.label)).toEqual([
      "Measure it",
      "Steer it",
      "Prove it",
      "BMAI",
      "Platform Services",
      "Company",
      "Contact",
    ]);
    const company = HOOFDNAVIGATIE.find((i) => i.label === "Company");
    expect(company?.kind).toBe("menu");
    expect(company?.kind === "menu" && company.links.map((l) => l.label)).toEqual([
      "About us",
      "Customers",
      "Sectors",
      "Careers",
      "Contact",
    ]);
    expect(company?.kind === "menu" && company.links).toEqual(FOOTER_COLUMNS.company);
    const contact = HOOFDNAVIGATIE.find((i) => i.label === "Contact");
    expect(contact?.kind === "link" && contact.href).toBe(LINKS.contact);
  });

  it("geen em dash of en dash in de labels", () => {
    expect(JSON.stringify([NAVIGATION, FOOTER_COLUMNS, TRACKS])).not.toMatch(new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`));
  });
});
