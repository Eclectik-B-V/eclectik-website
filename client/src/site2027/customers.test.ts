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

// Breedte en hoogte uit de kop van het bestand. Breitling en Pepkor zijn WebP met de extensie .png.
const afmetingen = (b: Buffer): [number, number] => {
  // PNG: IHDR-chunk, breedte op byte 16 en hoogte op byte 20.
  if (b.toString("latin1", 1, 4) === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  // WebP met VP8X-kop: breedte min 1 en hoogte min 1 als 24-bits getallen op byte 24 en 27.
  if (b.toString("latin1", 8, 16) === "WEBPVP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error("onbekend beeldformaat");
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

  it.each(KLANTLOGOS)("logo $naam past met lucht in het vak van 2 bij 1", (l) => {
    expect(l.breedte).toBeLessThanOrEqual(80);
    // Hoogte als percentage van de vakhoogte: het vak is twee keer zo breed als hoog.
    expect((l.breedte * 2) / l.verhouding).toBeLessThanOrEqual(70);
  });

  it.each(KLANTLOGOS)("bestand van $naam heeft de gemeten verhouding, zonder grote lege rand", (l) => {
    const [breedte, hoogte] = afmetingen(readFileSync(`${PUBLIC}${l.src}`));
    expect(Math.abs(breedte / hoogte / l.verhouding - 1)).toBeLessThan(0.06);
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
