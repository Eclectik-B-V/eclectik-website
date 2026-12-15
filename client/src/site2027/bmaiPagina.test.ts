import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IMG } from "./assets";
import { LINKS } from "./links";
import { STAPPEN, WORKSHOP_APP } from "./pages/bmai/data";

describe("BMAI-pagina", () => {
  it("heeft de nieuwe links", () => {
    expect(LINKS.planWorkshop).toBe("/contact");
    expect(LINKS.bmaiApp).toBe("/bmai#app");
    expect(LINKS.bmaiWaitlist).toBe("/contact");
  });

  it("stuurt de wachtlijstknop naar het formulier en heeft de ankers en het formulier op de pagina", () => {
    expect(WORKSHOP_APP.knop).toBe("Join the waitlist");
    const app = readFileSync(new URL("./pages/bmai/WorkshopApp.tsx", import.meta.url), "utf8");
    expect(app).toContain("LINKS.bmaiWaitlist");
    expect(app).not.toContain("LINKS.contact");
    const pagina = readFileSync(new URL("./pages/Bmai2027.tsx", import.meta.url), "utf8");
    expect(pagina).toContain('id="request"');
    expect(pagina).toContain('id="waitlist"');
    expect(pagina).toContain("<AanvraagForm");
    const form = readFileSync(new URL("./pages/bmai/AanvraagForm.tsx", import.meta.url), "utf8");
    expect(form).toContain('"/api/bmai-enquiry"');
    expect(form).toContain("posterTestbron(");
  });

  it("noemt de drie manieren om te starten zoals Olivier ze op 9 december 2026 opgaf", () => {
    expect(STAPPEN.map((s) => s.titel)).toEqual([
      "Download canvas & workshop guide",
      "Use the BMAI workshop app",
      "Request a BMAI Facilitated Workshop",
    ]);
  });

  it("koppelt de stappen en de hero aan de juiste links", () => {
    // Stap 1 heeft twee downloads: het canvas op deze pagina en de guide op zijn eigen pagina.
    expect(STAPPEN[0].href).toBe("#poster");
    expect(STAPPEN[0].tweede?.href).toBe(LINKS.workshopGuide);
    expect(STAPPEN[1].href).toBe(LINKS.bmaiApp);
    expect(STAPPEN[1].tweede).toBeUndefined();
    expect(STAPPEN[2].href).toBe(LINKS.planWorkshop);
    expect(STAPPEN[2].tweede).toBeUndefined();
    const hero = readFileSync(new URL("./pages/bmai/Hero.tsx", import.meta.url), "utf8");
    expect(hero).toContain("LINKS.planWorkshop");
    expect(hero).not.toContain("LINKS.workshopGuide");
    // Overal dezelfde woorden voor de begeleide workshop: "Request a workshop" (Olivier, 9 december 2026).
    const guide = readFileSync(new URL("./pages/BmaiGuide2027.tsx", import.meta.url), "utf8");
    expect(STAPPEN[2].knop).toBe("Request a workshop");
    expect(hero).toContain("Request a workshop");
    expect(hero + guide).not.toContain("Plan a workshop");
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
    expect(JSON.stringify(STAPPEN)).not.toMatch(/[\u2013\u2014\u20ac]/);
  });
});
