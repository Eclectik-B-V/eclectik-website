import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { IMG } from "./assets";
import * as klanten from "./customers";
import { COPILOT, CUSTOMERS_AFSLUITER, CUSTOMERS_INTRO, KLANTLOGOS, WARBURTONS } from "./customers";

const ENTITIES: Array<[string, string]> = [
  ["&ldquo;", "“"],
  ["&rdquo;", "”"],
  ["&rsquo;", "’"],
  ["&amp;", "&"],
  ["&middot;", "·"],
];
const normaliseer = (s: string) => {
  let t = s;
  for (const [van, naar] of ENTITIES) t = t.split(van).join(naar);
  return t.replace(/\s+/g, " ").trim();
};

const GLINT = normaliseer(readFileSync(new URL("../pages/GlintValue.tsx", import.meta.url), "utf8"));
const PUBLIC = new URL("../../public", import.meta.url).pathname;

// Alle Warburtons-teksten behalve de nieuwe eyebrow.
const TEKSTEN: string[] = [
  WARBURTONS.titel,
  ...WARBURTONS.profiel,
  ...WARBURTONS.cijfers.flatMap((c) => [c.cijfer, c.onderschrift]),
  ...WARBURTONS.alineas,
  ...WARBURTONS.pijlers,
  WARBURTONS.citaat,
  ...WARBURTONS.toeschrijving,
  WARBURTONS.ketenEyebrow,
  ...WARBURTONS.ketenKoppen,
  ...WARBURTONS.keten.flatMap((r) => [r.said, r.did, r.changed]),
  WARBURTONS.tweedeCitaat,
  WARBURTONS.knop,
];

describe("customers", () => {
  it.each(TEKSTEN)("Warburtons: %s staat letterlijk op /glint", (tekst) => {
    expect(GLINT).toContain(normaliseer(tekst));
  });

  it("toont de klantlogo's in de afgesproken volgorde", () => {
    expect(KLANTLOGOS.map((l) => l.naam)).toEqual([
      "Alex Lee",
      "EFTA",
      "IMC",
      "Almirall",
      "TD Industries",
      "Warburtons",
      "Westfalen",
      "Breitling",
      "Pepkor",
    ]);
  });

  it("alle beelden bestaan onder client/public", () => {
    const paden = [...KLANTLOGOS.map((l) => l.src), WARBURTONS.logo, IMG.warburtonsTruck];
    for (const pad of paden) expect(existsSync(`${PUBLIC}${pad}`), pad).toBe(true);
  });

  it("bevat geen em dash of en dash", () => {
    const data = { CUSTOMERS_INTRO, WARBURTONS, COPILOT, KLANTLOGOS, CUSTOMERS_AFSLUITER };
    expect(Object.keys(klanten).sort()).toEqual(Object.keys(data).sort());
    expect(JSON.stringify(data)).not.toMatch(new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`));
  });
});
