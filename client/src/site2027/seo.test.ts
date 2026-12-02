import { describe, expect, it } from "vitest";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";
import { SEO } from "./seo";

const PADEN: readonly string[] = [...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES];

describe("SEO", () => {
  it("heeft de vijf B-pagina's", () => {
    for (const sleutel of ["home", "measureIt", "steerIt", "proveIt", "bmai"]) {
      expect(SEO).toHaveProperty(sleutel);
    }
  });

  describe.each(Object.entries(SEO))("%s", (sleutel, { pad, titel, omschrijving }) => {
    it("wijst naar een route van de nieuwe site", () => expect(PADEN).toContain(pad));

    it("heeft de juiste titel", () => {
      if (sleutel === "home") expect(titel).toBe("Eclectik | Independent AI Transformation Assurance");
      else expect(titel.endsWith(" | Eclectik")).toBe(true);
    });

    it("heeft een omschrijving van 50 tot 160 tekens", () => {
      expect(omschrijving.length).toBeGreaterThanOrEqual(50);
      expect(omschrijving.length).toBeLessThanOrEqual(160);
    });

    it("bevat geen em dash of en dash", () => {
      expect(`${titel}${omschrijving}`).not.toMatch(/[–—]/);
    });
  });
});
