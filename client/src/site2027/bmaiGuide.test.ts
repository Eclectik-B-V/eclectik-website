import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IMG } from "./assets";
import { BMAI_GUIDE } from "./bmaiGuide";
import { LINKS } from "./links";
import { SITE2027_SHARED_ROUTES } from "./routes";
import { SEO } from "./seo";

describe("BMAI workshop guide", () => {
  it("heeft een eigen route en link", () => {
    expect(LINKS.workshopGuide).toBe("/bmai/workshop-guide");
    expect(SITE2027_SHARED_ROUTES).toContain("/bmai/workshop-guide");
    expect(SEO.bmaiGuide.pad).toBe(LINKS.workshopGuide);
  });

  it("heeft vier blokken in vaste volgorde", () => {
    expect(BMAI_GUIDE.inhoud.map((b) => b.titel)).toEqual([
      "Preparing the workshop",
      "The agenda",
      "Running each step",
      "After the workshop",
    ]);
  });

  it("verwijst naar een bestaande omslag", () => {
    expect(existsSync(new URL(`../../public${IMG.bmaiGuideCover}`, import.meta.url))).toBe(true);
  });

  it("bevat geen streepjes of eurotekens", () => {
    expect(JSON.stringify(BMAI_GUIDE)).not.toMatch(/[–—€]/);
  });

  it("gebruikt de standaardschil en het gidsformulier", () => {
    const bron = readFileSync(new URL("./pages/BmaiGuide2027.tsx", import.meta.url), "utf8");
    expect(bron).toContain('document="guide"');
    expect(bron).toContain('page="standaard"');
  });
});
