// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  HOLIDAY_COPY,
  HOLIDAY_PATH,
  HOLIDAY_RELATIONS_PATH,
  HOLIDAY_ROUTES,
  HOLIDAY_VERLOOP,
  HOLIDAY_VERVOLG,
  isHolidayPath,
  naamUitHash,
} from "./holidaySeason";
import { naamBreedte, vuurwerkPlan } from "../pages/holiday/vuurpijlen";
import { aantalInBui, maakVallendeSter, pauzeTotVolgende } from "../pages/holiday/vallendeSter";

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

  it("staat in de router van de testsite, met beide varianten", () => {
    const router = lees("client/src/site2027/Router2027.tsx");
    expect(router).toContain("HOLIDAY_ROUTES.map(");
    expect(router).toContain("<HolidaySeason variant={variant} />");
  });

  it("houdt zoekmachines ook weg van het adres voor relaties", () => {
    const vercel = JSON.parse(lees("vercel.json")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const regel = vercel.headers.find((h) => h.source === "/holidayseason/(.*)");
    expect(regel?.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]);
  });
});

describe("de kaart op www", () => {
  const app = lees("client/src/App.tsx");
  const begin = app.indexOf("function Router()");
  const router = app.slice(begin, app.indexOf("function App()"));

  it("heeft een route in de router van www, voor de terugval naar de 404-pagina", () => {
    expect(begin).toBeGreaterThan(-1);
    const route = router.indexOf("HOLIDAY_ROUTES.map(");
    expect(route).toBeGreaterThan(-1);
    expect(router).toContain("<HolidaySeason variant={variant} />");
    expect(route).toBeLessThan(router.indexOf("<Route component={NotFound} />"));
  });

  it("laadt de kaart pas als iemand hem opent, zodat hij niet in de bundle van elke www-pagina zit", () => {
    expect(app).toMatch(/const HolidaySeason = lazy\(\(\) => import\("@\/pages\/HolidaySeason"\)\)/);
    expect(app).not.toMatch(/^import HolidaySeason from/m);
  });

  it("toont een donker vlak tijdens het laden, geen wit scherm", () => {
    const blok = router.slice(router.indexOf("HOLIDAY_ROUTES.map("));
    expect(blok.slice(0, blok.indexOf("</Route>"))).toMatch(/<Suspense fallback=\{<div style=\{\{[^}]*background: "#070d1f"/);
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

describe("de kerstman", () => {
  const wereld = lees("client/src/pages/holiday/WinterWorld.tsx");
  const css = lees("client/src/pages/holiday/holiday.css");

  it("roept ho ho hooo", () => {
    expect(HOLIDAY_COPY.santa).toBe("Ho ho hooo!");
    expect(wereld).toContain("HOLIDAY_COPY.santa");
  });

  it("vliegt tussen de bergen en het dorp door", () => {
    const bergen = wereld.indexOf("<Bergen />");
    const kerstman = wereld.indexOf("<Kerstman />");
    const dorp = wereld.indexOf('className="hs-layer hs-l-village"');
    expect(bergen).toBeGreaterThan(-1);
    expect(kerstman).toBeGreaterThan(bergen);
    expect(dorp).toBeGreaterThan(kerstman);
  });

  it("vliegt alleen in de geopende winterwereld", () => {
    expect(css).toMatch(/@keyframes hs-vlucht\s*\{/);
    expect(css).toMatch(/\[data-stage="world"\] \.hs-santa\s*\{[^}]*animation:\s*hs-vlucht/);
  });

  // Wie minder beweging wil, ziet hem stilstaan in beeld en niet buiten beeld wachten.
  it("staat stil in beeld bij minder beweging", () => {
    const minder = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(minder).toMatch(/\[data-stage="world"\] \.hs-santa\s*\{[^}]*transform:\s*translate3d\(4vw/);
  });
});

describe("Rudolph", () => {
  const wereld = lees("client/src/pages/holiday/WinterWorld.tsx");

  it("rent tussen de bomen door: een deel staat achter hem, een deel voor hem", () => {
    const achter = wereld.indexOf("{bomenAchter.map(");
    const rudolf = wereld.indexOf("<Rudolf actief={actief} />");
    const voor = wereld.indexOf("{bomenVoor.map(");
    const dorp = wereld.indexOf("<path d={heuvelPad(dorpGrond)}");
    expect(achter).toBeGreaterThan(-1);
    expect(rudolf).toBeGreaterThan(achter);
    expect(voor).toBeGreaterThan(rudolf);
    expect(dorp).toBeGreaterThan(voor);
  });

  it("heeft als enige de rode neus", () => {
    expect(wereld.match(/<Rendier [^>]*\bneus\b/g)).toHaveLength(1);
    expect(wereld).toMatch(/<Rendier x=\{0\} y=\{-24\} neus \/>/);
  });

  // De ren loopt via de browser en niet via css, dus de css-regel voor minder beweging
  // houdt hem niet tegen. Daarom moet het onderdeel dat zelf nagaan.
  it("rent niet voor wie minder beweging wil", () => {
    const onderdeel = wereld.slice(wereld.indexOf("function Rudolf("), wereld.indexOf("/* ---------- De wereld"));
    expect(onderdeel).toContain("prefers-reduced-motion: reduce");
  });
});

describe("vallende sterren", () => {
  const wereld = lees("client/src/pages/holiday/WinterWorld.tsx");
  const css = lees("client/src/pages/holiday/holiday.css");
  const vast = (n: number) => () => n;
  const WAARDEN = [0, 0.25, 0.5, 0.75, 0.999];

  it("vallen in de lucht en blijven binnen het scherm", () => {
    for (const n of WAARDEN) {
      for (const [breedte, hoogte] of [[375, 812], [812, 375], [1440, 900], [1920, 1080]]) {
        const s = maakVallendeSter(breedte, hoogte, vast(n));
        expect(s.x).toBeGreaterThanOrEqual(0);
        expect(s.x).toBeLessThanOrEqual(breedte);
        expect(s.y).toBeGreaterThanOrEqual(hoogte * 0.04);
        expect(s.y).toBeLessThanOrEqual(hoogte * 0.4);
      }
    }
  });

  it("vallen schuin naar beneden, naar rechts of naar links", () => {
    for (const n of WAARDEN) {
      const { hoek } = maakVallendeSter(1440, 900, vast(n));
      const naarRechts = hoek >= 18 && hoek <= 38;
      const naarLinks = hoek >= 142 && hoek <= 162;
      expect(naarRechts || naarLinks).toBe(true);
    }
    expect(maakVallendeSter(1440, 900, vast(0)).hoek).toBeGreaterThan(90);
    expect(maakVallendeSter(1440, 900, vast(0.999)).hoek).toBeLessThan(90);
  });

  it("hebben een staart die korter is dan de baan, en duren ongeveer een seconde", () => {
    for (const n of WAARDEN) {
      const s = maakVallendeSter(1440, 900, vast(n));
      expect(s.lengte).toBeLessThan(s.weg);
      expect(s.lengte).toBeGreaterThan(40);
      expect(s.duur).toBeGreaterThanOrEqual(800);
      expect(s.duur).toBeLessThanOrEqual(1500);
      expect(s.dik).toBeGreaterThanOrEqual(1.5);
      expect(s.dik).toBeLessThanOrEqual(3);
    }
  });

  it("leggen op een telefoon een kortere baan af dan op een breed scherm", () => {
    for (const n of WAARDEN) {
      const telefoon = maakVallendeSter(375, 812, vast(n));
      const breed = maakVallendeSter(1440, 900, vast(n));
      expect(telefoon.weg).toBeLessThan(breed.weg);
      expect(telefoon.weg).toBeLessThanOrEqual(260);
    }
  });

  it("vallen door het punt waar in de lucht geklikt is", () => {
    const s = maakVallendeSter(1440, 900, vast(0.5), { x: 321, y: 123 });
    expect(s.x).toBe(321);
    expect(s.y).toBe(123);
  });

  it("komen om de paar tellen, soms met twee of drie tegelijk", () => {
    expect(pauzeTotVolgende(vast(0))).toBe(3000);
    expect(pauzeTotVolgende(vast(0.999))).toBeLessThanOrEqual(7000);
    expect(aantalInBui(vast(0))).toBe(1);
    expect(aantalInBui(vast(0.5))).toBe(1);
    expect(aantalInBui(vast(0.8))).toBe(2);
    expect(aantalInBui(vast(0.999))).toBe(3);
  });

  it("worden door de winterwereld vanzelf gestart, zonder vaste tussenpoos", () => {
    expect(wereld).toContain("maakVallendeSter(");
    expect(wereld).toContain("pauzeTotVolgende()");
    expect(wereld).toContain("aantalInBui()");
    expect(wereld).not.toContain("11000");
  });

  it("hebben een lichtende kop en blijven weg bij minder beweging", () => {
    expect(css).toMatch(/\.hs-shoot::after\s*\{[^}]*box-shadow:/);
    const rustig = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(rustig).toMatch(/\.hs-shoot\s*\{[^}]*display:\s*none/);
  });
});

describe("het verloop van de wens", () => {
  const pagina = lees("client/src/pages/HolidaySeason.tsx");
  const wereld = lees("client/src/pages/holiday/WinterWorld.tsx");
  const css = lees("client/src/pages/holiday/holiday.css");
  const rustig = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));

  it("splitst de tekst in een bedankje en een wens", () => {
    const klanten = HOLIDAY_COPY.thanks.customers;
    expect(klanten[0]).toMatch(/^Thank you/);
    expect(klanten[klanten.length - 1]).toMatch(/a delight to work with you\.$/);
    // "and we really appreciate it" is geschrapt: de eerste zin bedankt al, en "it" verwees nergens naar.
    expect(klanten.join(" ")).not.toMatch(/appreciate it/);
    expect(HOLIDAY_COPY.wish).toMatch(/^We wish you/);
    expect(HOLIDAY_COPY.wish).toMatch(/prosperous 2027\.$/);
  });

  it("laat het bedankje vijftien tellen staan en gaat dan in vaste volgorde verder", () => {
    expect(HOLIDAY_VERLOOP.dank).toBe(15000);
    expect(HOLIDAY_VERVOLG.dank).toEqual({ naar: "vuurwerk", na: HOLIDAY_VERLOOP.inloop + HOLIDAY_VERLOOP.dank });
    expect(HOLIDAY_VERVOLG.vuurwerk).toEqual({ naar: "wens", na: HOLIDAY_VERLOOP.wens });
    expect(HOLIDAY_VERVOLG.wens).toEqual({ naar: "slot", na: HOLIDAY_VERLOOP.afzender });
    expect(HOLIDAY_VERVOLG.slot).toBeNull();
  });

  it("laat de bezoeker het vuurwerk zelf eerder aansteken", () => {
    expect(HOLIDAY_COPY.lightFireworks).toBe("Light the fireworks");
    const knop = pagina.slice(pagina.indexOf('className="hs-aansteken"') - 200, pagina.indexOf("HOLIDAY_COPY.lightFireworks"));
    expect(knop).toContain("<button");
    expect(knop).toContain('disabled={stage !== "world" || deel !== "dank"}');
    expect(knop).toContain('setDeel("vuurwerk")');
    // Elk deel plant zelf het volgende in, dus na een vroege klik lopen de wens en de afzender gewoon door.
    expect(pagina).toContain("HOLIDAY_VERVOLG[deel]");
    expect(pagina).toMatch(/\}, \[stage, deel\]\);/);
    expect(css).toMatch(/\.hs-text\[data-deel="dank"\] \.hs-aansteken\s*\{[^}]*opacity:\s*1/);
    expect(rustig).toMatch(/\.hs-aansteken\s*\{[^}]*display:\s*none/);
  });

  it("zet de aanhef, het bedankje, de wens en de afzender in die volgorde op de pagina", () => {
    const plekken = ['className="hs-greeting"', "hs-dank", "hs-wens", 'className="hs-sign"'].map((deel) =>
      pagina.indexOf(deel),
    );
    expect(plekken.every((plek) => plek > 0)).toBe(true);
    expect([...plekken].sort((a, b) => a - b)).toEqual(plekken);
    expect(pagina).toContain("data-deel={deel}");
    expect(pagina).toContain("HOLIDAY_COPY.thanks[variant].join(\" \")");
    expect(pagina).toContain("HOLIDAY_COPY.wish");
  });

  it("houdt de aanhef altijd in beeld en de afzender tot het slot verborgen", () => {
    expect(css).toMatch(/\.hs-text:not\(\[data-deel="slot"\]\) > \.hs-sign/);
    expect(css).not.toMatch(/data-deel[^{]*\.hs-greeting/);
  });

  it("laat het bedankje los zodra het vuurwerk begint en toont de wens daarna", () => {
    expect(css).toMatch(/\.hs-text\[data-deel="vuurwerk"\] \.hs-dank/);
    expect(css).toMatch(/\.hs-text\[data-deel="wens"\] \.hs-wens/);
    expect(css).toMatch(/\.hs-text\[data-deel="slot"\] \.hs-wens/);
  });

  it("tekent het vuurwerk achter de bergen", () => {
    const vuurwerk = wereld.indexOf("<Vuurwerk");
    expect(vuurwerk).toBeGreaterThan(0);
    expect(vuurwerk).toBeLessThan(wereld.indexOf("<Bergen />"));
  });

  it("toont zonder beweging de hele tekst in één keer, zonder vuurwerk", () => {
    expect(rustig).toMatch(/\.hs-wens[^{]*\{[^}]*opacity:\s*1/);
    expect(rustig).toMatch(/\.hs-sign[^{]*\{[^}]*opacity:\s*1/);
    expect(pagina).toContain("prefers-reduced-motion: reduce");
    expect(lees("client/src/pages/holiday/Vuurwerk.tsx")).toContain("prefers-reduced-motion: reduce");
  });
});

describe("het vuurwerk", () => {
  const vast = (n: number) => () => n;
  const WAARDEN = [0, 0.25, 0.5, 0.75, 0.999];
  const SCHERMEN = [
    [375, 812],
    [812, 375],
    [768, 1024],
    [1440, 900],
    [1920, 1080],
  ];
  const knal = (pijl: { start: number; stijg: number }) => pijl.start + pijl.stijg;

  it("stijgt op van achter de bergen en ontploft in de lucht", () => {
    for (const n of WAARDEN) {
      for (const [breedte, hoogte] of SCHERMEN) {
        const plan = vuurwerkPlan(breedte, hoogte, vast(n));
        expect(plan.length).toBeGreaterThanOrEqual(22);
        for (const pijl of plan) {
          expect(pijl.vanY).toBeGreaterThanOrEqual(hoogte * 0.6);
          expect(pijl.y).toBeLessThan(pijl.vanY);
          expect(pijl.y).toBeGreaterThanOrEqual(hoogte * 0.1);
          expect(pijl.y).toBeLessThanOrEqual(hoogte * 0.55);
          expect(pijl.x).toBeGreaterThanOrEqual(breedte * 0.04);
          expect(pijl.x).toBeLessThanOrEqual(breedte * 0.96);
          expect(pijl.stijg).toBeGreaterThanOrEqual(900);
          expect(pijl.vonken).toBeGreaterThanOrEqual(30);
        }
      }
    }
  });

  it("ontploft eerst, en pas daarna verschijnt de wens", () => {
    for (const n of WAARDEN) {
      const plan = vuurwerkPlan(1440, 900, vast(n));
      const voorDeWens = plan.filter((pijl) => knal(pijl) < HOLIDAY_VERLOOP.wens);
      expect(voorDeWens.length).toBeGreaterThanOrEqual(2);
      expect(plan.map((pijl) => pijl.start)).toEqual([...plan.map((pijl) => pijl.start)].sort((a, b) => a - b));
    }
  });

  it("gaat nog ruim tien tellen door nadat de afzender er staat", () => {
    const afzender = HOLIDAY_VERLOOP.wens + HOLIDAY_VERLOOP.afzender;
    for (const n of WAARDEN) {
      const plan = vuurwerkPlan(1440, 900, vast(n));
      const laatste = Math.max(...plan.map(knal));
      expect(laatste).toBeGreaterThan(afzender + 10000);
      expect(laatste).toBeLessThan(afzender + 14000);
    }
  });

  it("laat de lucht tussendoor niet lang leeg", () => {
    for (const n of WAARDEN) {
      const knallen = vuurwerkPlan(1440, 900, vast(n)).map(knal).sort((a, b) => a - b);
      for (let i = 1; i < knallen.length; i += 1) expect(knallen[i] - knallen[i - 1]).toBeLessThanOrEqual(1500);
    }
  });

  it("eindigt met een slotsalvo van de grootste pijlen", () => {
    for (const n of WAARDEN) {
      for (const [breedte, hoogte] of SCHERMEN) {
        const plan = [...vuurwerkPlan(breedte, hoogte, vast(n))].sort((a, b) => knal(a) - knal(b));
        const slot = plan.slice(-6);
        const rest = plan.slice(0, -6);
        expect(knal(slot[5]) - knal(slot[0])).toBeLessThanOrEqual(1500);
        const kleinsteVanHetSlot = Math.min(...slot.map((pijl) => pijl.straal));
        for (const pijl of rest) expect(pijl.straal).toBeLessThan(kleinsteVanHetSlot);
      }
    }
  });

  it("houdt het slot het grootst, ook als het toeval elke pijl anders maakt", () => {
    // Een vaste reeks die zich als toeval gedraagt, zodat de test elke keer hetzelfde doet.
    const reeks = (zaad: number) => () => {
      zaad = (zaad * 1664525 + 1013904223) % 4294967296;
      return zaad / 4294967296;
    };
    for (let zaad = 1; zaad <= 40; zaad += 1) {
      for (const [breedte, hoogte] of SCHERMEN) {
        const plan = [...vuurwerkPlan(breedte, hoogte, reeks(zaad))].sort((a, b) => knal(a) - knal(b));
        const slot = plan.slice(-6);
        const rest = plan.slice(0, -6);
        expect(knal(slot[5]) - knal(slot[0])).toBeLessThanOrEqual(1500);
        expect(Math.max(...rest.map((pijl) => pijl.straal))).toBeLessThan(Math.min(...slot.map((pijl) => pijl.straal)));
        for (const pijl of plan) {
          expect(pijl.x).toBeGreaterThanOrEqual(breedte * 0.04);
          expect(pijl.x).toBeLessThanOrEqual(breedte * 0.96);
          expect(pijl.y).toBeGreaterThanOrEqual(hoogte * 0.1);
          expect(pijl.y).toBeLessThanOrEqual(hoogte * 0.55);
        }
      }
    }
  });

  it("knalt op een breed scherm groot genoeg om de lucht te vullen", () => {
    for (const n of WAARDEN) {
      const plan = vuurwerkPlan(1440, 900, vast(n));
      for (const pijl of plan) expect(pijl.straal).toBeGreaterThanOrEqual(160);
      expect(Math.max(...plan.map((pijl) => pijl.straal))).toBeGreaterThanOrEqual(225);
      // Niet zo groot dat één knal het hele scherm vult.
      expect(Math.max(...plan.map((pijl) => pijl.straal))).toBeLessThanOrEqual(330);
    }
  });

  it("ontploft op een breed scherm naast de wens zodra die er staat", () => {
    for (const n of WAARDEN) {
      for (const [breedte, hoogte] of [[1440, 900], [1920, 1080]]) {
        const naDeWens = vuurwerkPlan(breedte, hoogte, vast(n)).filter((pijl) => knal(pijl) >= HOLIDAY_VERLOOP.wens);
        expect(naDeWens.length).toBeGreaterThanOrEqual(4);
        for (const pijl of naDeWens) expect(Math.abs(pijl.x - breedte / 2)).toBeGreaterThan(340);
      }
    }
  });

  it("is op een telefoon kleiner dan op een breed scherm", () => {
    for (const n of WAARDEN) {
      const telefoon = vuurwerkPlan(375, 812, vast(n));
      const breed = vuurwerkPlan(1440, 900, vast(n));
      expect(telefoon[0].straal).toBeLessThan(breed[0].straal);
      expect(Math.max(...telefoon.map((pijl) => pijl.straal))).toBeLessThanOrEqual(120);
      expect(Math.min(...telefoon.map((pijl) => pijl.straal))).toBeGreaterThanOrEqual(62);
    }
  });
});

describe("de namen in het vuurwerk", () => {
  const NAMEN = HOLIDAY_COPY.team;
  const wereld = lees("client/src/pages/holiday/WinterWorld.tsx");
  const vuurwerk = lees("client/src/pages/holiday/Vuurwerk.tsx");
  const css = lees("client/src/pages/holiday/holiday.css");
  const rustig = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  const SCHERMEN = [
    [375, 812],
    [812, 375],
    [768, 1024],
    [1024, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ];
  const knal = (pijl: { start: number; stijg: number }) => pijl.start + pijl.stijg;
  // Een vaste reeks die zich als toeval gedraagt, zodat de test elke keer hetzelfde doet.
  const reeks = (zaad: number) => () => {
    zaad = (zaad * 1664525 + 1013904223) % 4294967296;
    return zaad / 4294967296;
  };
  const plannen = () =>
    SCHERMEN.flatMap(([breedte, hoogte]) =>
      Array.from({ length: 25 }, (_, zaad) => ({
        breedte,
        hoogte,
        plan: [...vuurwerkPlan(breedte, hoogte, reeks(zaad + 1), NAMEN)].sort((a, b) => knal(a) - knal(b)),
      })),
    );

  it("noemt het hele team, in de volgorde waarin de namen zijn opgegeven", () => {
    expect([...NAMEN]).toEqual([
      "Marco",
      "Yarmilla",
      "Olivier",
      "Kirsty",
      "Ezra",
      "Paul",
      "Manish",
      "Eric",
      "Stephanie",
      "Heidi",
    ]);
  });

  it("geeft elke naam een eigen pijl, na de afzender en voor het slot", () => {
    const afzender = HOLIDAY_VERLOOP.wens + HOLIDAY_VERLOOP.afzender;
    for (const { plan } of plannen()) {
      const metNaam = plan.filter((pijl) => pijl.naam);
      expect(metNaam.map((pijl) => pijl.naam)).toEqual([...NAMEN]);
      for (const pijl of metNaam) expect(knal(pijl)).toBeGreaterThan(afzender);
      // Elke naam krijgt even de lucht voor zichzelf.
      for (let i = 1; i < metNaam.length; i += 1) expect(knal(metNaam[i]) - knal(metNaam[i - 1])).toBeGreaterThanOrEqual(650);
      const slot = plan.slice(-6);
      for (const pijl of slot) expect(pijl.naam).toBeUndefined();
      expect(knal(slot[0])).toBeGreaterThan(knal(metNaam[metNaam.length - 1]) + 800);
    }
  });

  it("zet de namen om en om links en rechts", () => {
    for (const { breedte, plan } of plannen()) {
      const kanten = plan.filter((pijl) => pijl.naam).map((pijl) => pijl.x < breedte / 2);
      for (let i = 1; i < kanten.length; i += 1) expect(kanten[i]).not.toBe(kanten[i - 1]);
    }
  });

  it("houdt elke naam leesbaar, binnen beeld en buiten de tekst", () => {
    for (const { breedte, hoogte, plan } of plannen()) {
      for (const pijl of plan.filter((v) => v.naam)) {
        const half = naamBreedte(pijl.naam as string, pijl.letter as number) / 2;
        expect(pijl.letter).toBeGreaterThanOrEqual(20);
        expect(pijl.letter).toBeLessThanOrEqual(72);
        expect(pijl.x - half).toBeGreaterThanOrEqual(8);
        expect(pijl.x + half).toBeLessThanOrEqual(breedte - 8);
        if (breedte >= 1024) {
          // Breed scherm: naast de tekstkolom, die 680 pixels breed is.
          expect(Math.abs(pijl.x - breedte / 2) - half).toBeGreaterThanOrEqual(340);
          expect(pijl.y).toBeLessThanOrEqual(hoogte * 0.44);
        } else {
          // Smal scherm: onder de tekst en boven de bergen, elk op zijn eigen helft.
          expect(Math.abs(pijl.x - breedte / 2) - half).toBeGreaterThanOrEqual(0);
          const liggend = hoogte < 480;
          expect(pijl.y).toBeGreaterThanOrEqual(hoogte * (liggend ? 0.34 : 0.4));
          expect(pijl.y).toBeLessThanOrEqual(hoogte * (liggend ? 0.42 : 0.47));
        }
      }
    }
  });

  it("schat de breedte van een naam ruim genoeg in", () => {
    // Gemeten in Caveat 700 op 100 pixels: Stephanie 342, Yarmilla 282, Manish 264, Marco 226.
    expect(naamBreedte("Stephanie", 100)).toBeGreaterThanOrEqual(342);
    expect(naamBreedte("Yarmilla", 100)).toBeGreaterThanOrEqual(282);
    expect(naamBreedte("Manish", 100)).toBeGreaterThanOrEqual(264);
    expect(naamBreedte("Marco", 100)).toBeGreaterThanOrEqual(226);
  });

  it("duurt even lang als er geen namen zijn", () => {
    const zonder = vuurwerkPlan(1440, 900, reeks(3));
    const met = vuurwerkPlan(1440, 900, reeks(3), NAMEN);
    expect(zonder.length).toBe(met.length);
    expect(zonder.some((pijl) => pijl.naam)).toBe(false);
  });

  it("laat de naam verschijnen op het moment van de knal, in een laag voor de bergen", () => {
    expect(wereld).toContain("namen={HOLIDAY_COPY.team}");
    expect(vuurwerk).toMatch(/opNaam\??\.?\(/);
    const laag = wereld.indexOf('className="hs-namen"');
    expect(laag).toBeGreaterThan(wereld.indexOf("<Bergen />"));
    expect(laag).toBeLessThan(wereld.indexOf("<Kerstman />"));
    expect(wereld).toMatch(/className="hs-namen"\s+aria-hidden="true"/);
    expect(wereld).toContain('className="hs-naam"');
    expect(css).toMatch(/\.hs-naam\s*\{[^}]*animation:\s*hs-naam/);
    expect(css).toContain("@keyframes hs-naam");
    expect(css).toMatch(/\.hs-naam\s*\{[^}]*font-family:\s*var\(--hs-script\)/);
  });

  it("houdt het midden van de knal vrij voor de naam", () => {
    expect(vuurwerk).toMatch(/p\.naam/);
  });

  it("leest de namen voor en toont ze onder de afzender voor wie geen vuurwerk krijgt", () => {
    const pagina = lees("client/src/pages/HolidaySeason.tsx");
    expect(pagina).toMatch(/className="hs-team"/);
    // Gewoon: de regel is er alleen voor voorleessoftware. Minder beweging: hij staat er zichtbaar.
    expect(css).toMatch(/\.hs-team\s*\{[^}]*clip-path:\s*inset\(50%\)/);
    expect(rustig).toMatch(/\.hs-team\s*\{[^}]*clip-path:\s*none/);
    expect(rustig).toMatch(/\.hs-namen\s*\{[^}]*display:\s*none/);
  });
});

describe("twee varianten: klanten en relaties", () => {
  const pagina = lees("client/src/pages/HolidaySeason.tsx");

  it("heeft voor elke variant een eigen adres, en het bestaande adres blijft dat van de klanten", () => {
    expect(HOLIDAY_RELATIONS_PATH).toBe("/holidayseason/greetings");
    expect(HOLIDAY_ROUTES).toEqual([
      { path: HOLIDAY_PATH, variant: "customers" },
      { path: HOLIDAY_RELATIONS_PATH, variant: "relations" },
    ]);
  });

  it("houdt ook het adres voor relaties kaal: geen banner, geen LinkedIn-tag, geen Google Analytics", () => {
    expect(isHolidayPath(HOLIDAY_RELATIONS_PATH)).toBe(true);
    // index.html slaat alles onder /holidayseason/ over.
    expect(lees("client/index.html")).toContain("path.indexOf('/holidayseason/') === 0");
  });

  it("bedankt relaties zonder te doen alsof er is samengewerkt", () => {
    expect(HOLIDAY_COPY.thanks.relations).toEqual([
      "Thank you so much for your trust and for the conversations we had this year.",
      "We really appreciate having you in our network.",
    ]);
    expect(HOLIDAY_COPY.thanks.relations.join(" ")).not.toMatch(/collaboration|work with you/);
  });

  it("laat klanten de tekst over de samenwerking houden", () => {
    expect(HOLIDAY_COPY.thanks.customers.join(" ")).toBe(
      "Thank you so much for your trust, the open conversations and the great collaboration this year. It has been a delight to work with you.",
    );
  });

  it("toont zonder opgegeven variant de tekst voor klanten", () => {
    expect(pagina).toMatch(/export default function HolidaySeason\(\{ variant = "customers" \}: \{ variant\?: HolidayVariant \}\)/);
  });
});
