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

  it("laat het formulier ook op een klik op een link naar het formulier de keuze zetten", () => {
    const form = readFileSync(new URL("./pages/bmai/AanvraagForm.tsx", import.meta.url), "utf8");
    expect(form).toContain("keuzeUitHref");
    expect(form).toContain('addEventListener("click"');
    const luisteraar = form.slice(form.indexOf("useEffect"), form.indexOf("async function verstuur"));
    expect(luisteraar).not.toContain("preventDefault");
  });

  it("zet de boekknop terug na terugkeren uit de back/forward-cache en logt de fout", () => {
    const knop = readFileSync(new URL("./pages/bmai/BoekKnop.tsx", import.meta.url), "utf8");
    expect(knop).toContain("pageshow");
    expect(knop).toContain("persisted");
    expect(knop).toContain('console.error("[bmai-checkout]", fout)');
  });

  it("noemt de vijf stappen van de ladder met hun prijzen", () => {
    expect(STAPPEN.map((s) => s.titel)).toEqual([
      "Download the canvas",
      "Get the workshop guide",
      "Use the BMAI Canvas online tool",
      "Become a BMAI session leader",
      "Request a BMAI Facilitated Workshop",
    ]);
    expect(STAPPEN.map((s) => s.pil)).toEqual(["01 \u00b7 Free", "02 \u00b7 Free", "03 \u00b7 \u20ac395", "04 \u00b7 \u20ac495", "05 \u00b7 \u20ac7,995"]);
  });

  it("koppelt de stappen en de hero aan de juiste links", () => {
    expect(STAPPEN.map((s) => s.href)).toEqual(["#poster", LINKS.workshopGuide, LINKS.bmaiWaitlist, undefined, LINKS.planWorkshop]);
    expect(STAPPEN.map((s) => s.actie)).toEqual([undefined, undefined, undefined, "afrekenen", undefined]);
    const hero = readFileSync(new URL("./pages/bmai/Hero.tsx", import.meta.url), "utf8");
    expect(hero).toContain("LINKS.planWorkshop");
    expect(hero).not.toContain("LINKS.workshopGuide");
    // Overal dezelfde woorden voor de begeleide workshop: "Request a workshop" (Olivier, 9 december 2026).
    const guide = readFileSync(new URL("./pages/BmaiGuide2027.tsx", import.meta.url), "utf8");
    expect(STAPPEN[4].knop).toBe("Request a workshop");
    expect(hero).toContain("Request a workshop");
    expect(hero + guide).not.toContain("Plan a workshop");
  });

  it("toont de ladder en de afrekenknop op de pagina", () => {
    const sections = readFileSync(new URL("./pages/bmai/Sections.tsx", import.meta.url), "utf8");
    expect(sections).toContain("Five steps. Start where you are.");
    expect(sections).toContain("All prices exclude VAT. For business customers.");
    expect(sections).not.toContain("Three ways to start");
    const knop = readFileSync(new URL("./pages/bmai/BoekKnop.tsx", import.meta.url), "utf8");
    expect(knop).toContain("vraagCheckoutUrl(");
    expect(knop).toContain("TESTREGEL");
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

  it("bevat geen em dash of en dash, en buiten de ladder geen euroteken", () => {
    expect(JSON.stringify(WORKSHOP_APP)).not.toMatch(/[\u2013\u2014\u20ac]/);
    expect(JSON.stringify(STAPPEN)).not.toMatch(/[\u2013\u2014]/);
  });
});
