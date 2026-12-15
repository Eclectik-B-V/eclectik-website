// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BMAI_PADEN } from "./links";
import { BMAI_INTERNE_REDIRECTS, BMAI_ROUTES, SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

const lees = (pad: string) => readFileSync(new URL(pad, import.meta.url), "utf8");
const routes = new Set<string>(Object.values(BMAI_ROUTES));

describe("routes van het BMAI-domein", () => {
  it("heeft precies de BMAI-pagina, de guide en de bedankpagina", () => {
    expect(BMAI_ROUTES).toEqual({ bmai: "/", workshopGuide: "/workshop-guide", workshopBedankt: "/workshop/thanks" });
  });

  it.each(Object.entries(BMAI_PADEN))("link %s (%s) komt uit op een route van het domein", (_naam, pad) => {
    expect(routes.has(pad.split("#")[0])).toBe(true);
  });

  it("de oude paden sturen door naar een route van het domein, zonder ketting", () => {
    expect(BMAI_INTERNE_REDIRECTS).toEqual([
      { van: "/bmai", naar: "/" },
      { van: "/bmai/workshop-guide", naar: "/workshop-guide" },
    ]);
    for (const r of BMAI_INTERNE_REDIRECTS) expect(routes.has(r.van)).toBe(false);
  });

  it("kent geen pagina van de Eclectik-site", () => {
    const eclectik = [...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES].filter((p) => p !== "/");
    const bron = lees("./RouterBmai.tsx");
    for (const pad of ["/contact", "/measure-it", "/platform-services", "/privacy-policy"]) {
      expect(eclectik).toContain(pad);
      expect(bron).not.toContain(`"${pad}"`);
    }
    expect(bron).toContain("NotFound2027");
    expect(bron).not.toContain("SITE2027_SHARED_ROUTES");
  });
});

describe("App.tsx op een BMAI-host", () => {
  const app = lees("../App.tsx");
  it("zet cookiebanner en LinkedIn-tag uit", () => {
    expect(app).toMatch(/const opBmai = isBmaiSite\(\);/);
    expect(app).toMatch(/const bare = [^;]*\bopBmai\b[^;]*;/);
  });
  it("kiest de BMAI-router voor de andere routers", () => {
    expect(app).toMatch(/lazy\(\(\) => import\("@\/site2027\/RouterBmai"\)\)/);
    expect(app.indexOf("<RouterBmai />")).toBeGreaterThan(-1);
    expect(app.indexOf("<RouterBmai />")).toBeLessThan(app.indexOf("<Router2027 />"));
  });
});

describe("NotFound2027", () => {
  it("houdt een verdwaalde bezoeker op het BMAI-domein", () => {
    expect(lees("./pages/NotFound2027.tsx")).toContain("isBmaiSite() ? LINKS.bmai : LINKS.home");
  });
});

describe("bedankpagina na het afrekenen", () => {
  it("staat als route in de BMAI-router", () => {
    const bron = lees("./RouterBmai.tsx");
    expect(bron).toContain("BMAI_ROUTES.workshopBedankt");
    expect(bron).toContain("BmaiBedankt2027");
  });

  it("is een statische noindex-pagina met de vaste tekst en de testregel", () => {
    const bron = lees("./pages/BmaiBedankt2027.tsx");
    expect(bron).toContain('<meta name="robots" content="noindex" />');
    expect(bron).toContain("Thank you. Your seat is booked.");
    expect(bron).toContain("A confirmation is on its way to your inbox.");
    expect(bron).toContain("TESTREGEL");
    expect(bron).toContain("LINKS.bmai");
    expect(bron).not.toContain("fetch(");
  });
});
