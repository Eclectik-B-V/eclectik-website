// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import type { ReviewAnchor } from "@shared/reviewNotes";
import { kiesDoel, selectorVoor, fragmentVan, maakAnker, vindElement, pinPositie } from "./plek";

const HTML =
  '<main><section id="model"><div><h2>Kop <span id="s">een</span></h2><p>Eerste</p><p>Tweede <strong id="b">vet</strong></p></div></section><a href="/x" id="lnk"><svg><path id="pad"></path></svg></a><div data-review-ui><button id="eigen">x</button></div><div id="los">tekst</div></main>';

const q = (sel: string) => document.querySelector(sel) as HTMLElement;

function rect(el: Element, r: { left: number; top: number; width: number; height: number }) {
  el.getBoundingClientRect = () => ({ ...r, right: r.left + r.width, bottom: r.top + r.height, x: r.left, y: r.top, toJSON() {} }) as DOMRect;
}

beforeEach(() => {
  document.body.innerHTML = HTML;
});

describe("kiesDoel", () => {
  it("kiest het juiste element", () => {
    expect(kiesDoel(q("#s"))?.tagName).toBe("H2");
    expect(kiesDoel(q("#b"))).toBe(document.querySelectorAll("p")[1]);
    expect(kiesDoel(q("#pad"))).toBe(q("#lnk"));
    expect(kiesDoel(q("#eigen"))).toBeNull();
    expect(kiesDoel(q("#los"))).toBe(q("#los"));
    expect(kiesDoel(document.body)).toBeNull();
  });
});

describe("selectorVoor", () => {
  it("bouwt een selector die het element terugvindt", () => {
    const p = document.querySelectorAll("p")[1];
    expect(selectorVoor(p)).toBe("#model > div:nth-of-type(1) > p:nth-of-type(2)");
    expect(document.querySelector(selectorVoor(p))).toBe(p);
    for (const el of Array.from(document.body.querySelectorAll("*"))) {
      expect(document.querySelector(selectorVoor(el))).toBe(el);
    }
  });

  it("begint met body > zonder voorouder met id", () => {
    document.body.innerHTML = "<main><p>a</p><p>b</p></main>";
    const p = document.querySelectorAll("p")[1];
    expect(selectorVoor(p)).toBe("body > main:nth-of-type(1) > p:nth-of-type(2)");
    expect(document.querySelector(selectorVoor(p))).toBe(p);
  });

  it("slaat een id over dat escaping nodig heeft", () => {
    document.body.innerHTML = '<main><div id=":r1:"><p>a</p></div></main>';
    const p = q("p");
    const sel = selectorVoor(p);
    expect(sel.startsWith("body > ")).toBe(true);
    expect(sel).not.toContain(":r1:");
    expect(document.querySelector(sel)).toBe(p);
  });
});

describe("fragmentVan", () => {
  it("voegt witruimte samen en kapt af", () => {
    document.body.innerHTML = "<p>  Veel   witruimte\n hier </p>";
    expect(fragmentVan(q("p"))).toBe("Veel witruimte hier");
    document.body.innerHTML = `<p>${"a".repeat(300)}</p>`;
    expect(fragmentVan(q("p"))).toHaveLength(160);
  });

  it("leest alt, placeholder, aria-label en name", () => {
    document.body.innerHTML = '<img alt="Vrachtwagen"><input placeholder="Naam"><input aria-label="Zoek" placeholder="p"><textarea name="msg"></textarea>';
    expect(fragmentVan(q("img"))).toBe("Vrachtwagen");
    expect(fragmentVan(document.querySelectorAll("input")[0])).toBe("Naam");
    expect(fragmentVan(document.querySelectorAll("input")[1])).toBe("Zoek");
    expect(fragmentVan(q("textarea"))).toBe("msg");
  });
});

describe("maakAnker", () => {
  it("bepaalt de relatieve klikpositie", () => {
    document.body.innerHTML = "<p>Hallo</p>";
    const p = q("p");
    rect(p, { left: 100, top: 200, width: 200, height: 50 });
    const a = maakAnker(p, { clientX: 150, clientY: 225 }, 1200);
    expect(a).toMatchObject({ x: 0.25, y: 0.5, tag: "p", snippet: "Hallo", viewport: 1200 });
    expect(a.selector).toBe("body > p:nth-of-type(1)");
  });

  it("begrenst op 0 tot 1 en gebruikt 0.5 zonder afmeting", () => {
    document.body.innerHTML = "<p>Hallo</p>";
    const p = q("p");
    rect(p, { left: 100, top: 200, width: 200, height: 50 });
    expect(maakAnker(p, { clientX: 0, clientY: 900 }, 1200)).toMatchObject({ x: 0, y: 1 });
    rect(p, { left: 0, top: 0, width: 0, height: 0 });
    expect(maakAnker(p, { clientX: 5, clientY: 5 }, 1200)).toMatchObject({ x: 0.5, y: 0.5 });
  });
});

describe("vindElement", () => {
  const maak = (): ReviewAnchor => {
    document.body.innerHTML = '<main><div id="a"><p>Alpha</p></div><div id="b"><p>Beta</p></div></main>';
    const p = document.querySelectorAll("p")[0];
    rect(p, { left: 0, top: 0, width: 10, height: 10 });
    return maakAnker(p, { clientX: 5, clientY: 5 }, 1200);
  };

  it("exact als alles klopt", () => {
    const anker = maak();
    expect(vindElement(document, anker)).toMatchObject({ staat: "exact", el: document.querySelectorAll("p")[0] });
  });

  it("verplaatst als de tekst elders staat", () => {
    const anker = maak();
    const p = document.querySelectorAll("p")[0];
    q("#b").appendChild(p);
    const v = vindElement(document, anker);
    expect(v?.staat).toBe("verplaatst");
    expect(v?.el).toBe(p);
  });

  it("gewijzigd als de tekst op dezelfde plek anders is", () => {
    const anker = maak();
    document.querySelectorAll("p")[0].textContent = "Heel iets anders";
    expect(vindElement(document, anker)?.staat).toBe("gewijzigd");
  });

  it("null als het element weg is en geen fout bij een ongeldige selector", () => {
    const anker = maak();
    document.body.innerHTML = "<main></main>";
    expect(vindElement(document, anker)).toBeNull();
    expect(vindElement(document, { ...anker, selector: "p:::" })).toBeNull();
  });
});

describe("pinPositie", () => {
  const anker: ReviewAnchor = { selector: "p", tag: "p", snippet: "", x: 0.5, y: 0.5, viewport: 1200 };
  it("null zonder afmeting", () => {
    document.body.innerHTML = "<p>a</p>";
    rect(q("p"), { left: 0, top: 0, width: 0, height: 0 });
    expect(pinPositie(q("p"), anker, { x: 0, y: 0 })).toBeNull();
  });
  it("rekent de positie uit met scroll", () => {
    document.body.innerHTML = "<p>a</p>";
    rect(q("p"), { left: 10, top: 20, width: 100, height: 40 });
    expect(pinPositie(q("p"), anker, { x: 0, y: 300 })).toEqual({ left: 60, top: 340 });
  });
});
