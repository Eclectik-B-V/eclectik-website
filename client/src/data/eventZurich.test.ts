import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SPEAKERS as PROVE_IT_SPEAKERS } from "../site2027/pages/proveIt/data";
import { SPEAKERS } from "./eventZurich";

describe("sprekers van de roundtable in Zürich", () => {
  // Stefanie Thommen vervangt Ralf Buechsenschuss, die niet kan (Olivier, 15 december 2026).
  it("noemt de moderator eerst en daarna de sprekers in de volgorde van het programma", () => {
    expect(SPEAKERS.map((s) => s.name)).toEqual([
      "Kirsten Barker",
      "Stefanie Thommen",
      "Manish Goel",
      "Roxanne Lorimer",
    ]);
  });

  it("heeft voor elke spreker een foto die bestaat", () => {
    for (const s of SPEAKERS) {
      expect(s.photo, s.name).toBeTruthy();
      expect(existsSync(new URL(`../../public${s.photo}`, import.meta.url)), s.photo).toBe(true);
    }
  });

  // De foto's mogen verschillen (Kirsten heeft op de 2027-site een andere), de mensen niet.
  it("toont op Prove it van de 2027-site dezelfde mensen, elk met een foto die bestaat", () => {
    expect(PROVE_IT_SPEAKERS.map((s) => s.naam)).toEqual(SPEAKERS.map((s) => s.name));
    for (const s of PROVE_IT_SPEAKERS) {
      expect(existsSync(new URL(`../../public${s.foto}`, import.meta.url)), s.foto).toBe(true);
    }
  });
});
