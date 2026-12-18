// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { HOLIDAY_COPY, HOLIDAY_PATH, isHolidayPath, naamUitHash } from "./holidaySeason";

const root = resolve(__dirname, "../../..");
const lees = (pad: string) => readFileSync(resolve(root, pad), "utf8");

describe("naamUitHash", () => {
  it.each([
    ["#Anna", "Anna"],
    ["#anna", "Anna"],
    ["#ANNA", "Anna"],
    ["#Anna%20Maria", "Anna Maria"],
    ["#anna+maria", "Anna Maria"],
    ["#anna_maria", "Anna Maria"],
    ["#jean-pierre", "Jean-Pierre"],
    ["#JOS%C3%89", "José"],
    ["#José", "José"],
    ["#o'brien", "O'Brien"],
    ["#  Anna  ", "Anna"],
    ["#DeShawn", "DeShawn"],
  ])("%s wordt %s", (hash, naam) => {
    expect(naamUitHash(hash)).toBe(naam);
  });

  it.each(["", "#", "#123", "#%E0%A4%A", "#---", "#%20"])("%j geeft geen naam", (hash) => {
    expect(naamUitHash(hash)).toBeNull();
  });

  it("laat alleen letters, spaties en leestekens van een naam door", () => {
    expect(naamUitHash("#<script>alert(1)</script>")).toBe("Scriptalertscript");
    expect(naamUitHash("#Anna&utm=1")).toBe("Annautm");
  });

  it("kapt een te lange naam af op veertig tekens", () => {
    expect(naamUitHash("#" + "a".repeat(80))?.length).toBe(40);
  });
});

describe("isHolidayPath", () => {
  it("herkent de kaart en niets anders", () => {
    expect(HOLIDAY_PATH).toBe("/holidayseason");
    expect(isHolidayPath("/holidayseason")).toBe(true);
    expect(isHolidayPath("/holidayseason/")).toBe(true);
    expect(isHolidayPath("/holidayseasons")).toBe(false);
    expect(isHolidayPath("/")).toBe(false);
  });
});

describe("teksten van de kaart", () => {
  const alles = JSON.stringify({
    ...HOLIDAY_COPY,
    envelopeFor: [HOLIDAY_COPY.envelopeFor("Anna"), HOLIDAY_COPY.envelopeFor(null)],
    greeting: [HOLIDAY_COPY.greeting("Anna"), HOLIDAY_COPY.greeting(null)],
  });

  it("bevat geen em of en dashes", () => {
    expect(alles).not.toMatch(/[\u2013\u2014]/);
  });

  it("spreekt de ontvanger bij naam aan, en anders algemeen", () => {
    expect(HOLIDAY_COPY.envelopeFor("Anna")).toBe("For Anna");
    expect(HOLIDAY_COPY.greeting("Anna")).toBe("Dear Anna,");
    expect(HOLIDAY_COPY.envelopeFor(null)).not.toContain("null");
    expect(HOLIDAY_COPY.greeting(null)).not.toContain("null");
  });
});

describe("de kaart blijft buiten statistieken en zoekmachines", () => {
  it("slaat Google Analytics over in index.html", () => {
    expect(lees("client/index.html")).toContain(
      "if (path === '/holidayseason' || path.indexOf('/holidayseason/') === 0) return;",
    );
  });

  it("toont geen cookiebanner en geen LinkedIn-tag", () => {
    expect(lees("client/src/App.tsx")).toContain("isHolidayPath(location)");
  });

  it("heeft een noindex-regel in vercel.json", () => {
    const vercel = JSON.parse(lees("vercel.json")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const regel = vercel.headers.find((h) => h.source === "/holidayseason");
    expect(regel?.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]);
  });

  it("staat in de router van de testsite", () => {
    expect(lees("client/src/site2027/Router2027.tsx")).toContain("path={HOLIDAY_PATH}");
  });
});

describe("focuskader in de winterwereld", () => {
  const css = lees("client/src/pages/holiday/holiday.css");

  // De browser tekent uit zichzelf een kader om een aangeklikt svg-onderdeel. Dat kader
  // hoort alleen bij het toetsenbord.
  it("toont geen kader na een muisklik of tik", () => {
    expect(css).toMatch(/\.hs-root :focus:not\(:focus-visible\)\s*\{\s*outline:\s*none;/);
  });

  it("houdt het kader voor wie met het toetsenbord door de kaart loopt", () => {
    expect(css).toMatch(/\.hs-root :focus-visible\s*\{\s*outline:\s*2px solid/);
  });
});
