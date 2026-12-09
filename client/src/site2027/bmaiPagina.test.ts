import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IMG } from "./assets";
import { LINKS } from "./links";
import { STAPPEN, WORKSHOP_APP } from "./pages/bmai/data";

describe("BMAI-pagina", () => {
  it("heeft de nieuwe links", () => {
    expect(LINKS.planWorkshop).toBe("/contact");
    expect(LINKS.bmaiApp).toBe("/bmai#app");
  });

  it("koppelt de stappen en de hero aan de juiste links", () => {
    expect(STAPPEN[1].href).toBe(LINKS.workshopGuide);
    expect(STAPPEN[2].href).toBe(LINKS.planWorkshop);
    const hero = readFileSync(new URL("./pages/bmai/Hero.tsx", import.meta.url), "utf8");
    expect(hero).toContain("LINKS.planWorkshop");
    expect(hero).not.toContain("LINKS.workshopGuide");
  });

  it("heeft vier punten over de workshopapp in vaste volgorde", () => {
    expect(WORKSHOP_APP.punten.map((p) => p.titel)).toEqual([
      "Silent writing rounds",
      "Notes land where they belong",
      "A result you can act on",
      "Only your team can read it",
    ]);
  });

  it("verwijst naar bestaande schermafbeeldingen", () => {
    for (const pad of [IMG.bmaiAppBegeleider, IMG.bmaiAppDeelnemer, IMG.bmaiAppResultaat]) {
      expect(existsSync(new URL(`../../public${pad}`, import.meta.url))).toBe(true);
    }
  });

  it("heeft de papiertegel waar de stylesheet naar verwijst", () => {
    const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");
    const pad = css.match(/\.bmai-kraft \{[^}]*url\("(\/images\/[^"]+)"\)/)?.[1];
    expect(pad).toBe("/images/site2027/bmai-kraft.svg");
    expect(existsSync(new URL(`../../public${pad}`, import.meta.url))).toBe(true);
  });

  it("bevat geen em dash, en dash of euroteken", () => {
    expect(JSON.stringify(WORKSHOP_APP)).not.toMatch(/[\u2013\u2014\u20ac]/);
  });
});
