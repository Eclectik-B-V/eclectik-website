# BMAI op www.letsbmai.com Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** De BMAI-pagina's van de testsite draaien op `www.letsbmai.com`, verborgen voor zoekmachines, en de nieuwe Eclectik-site kan er met een schakelaar naar doorlinken.

**Architecture:** Een hostregel in de bestaande app, naast die van `2027.eclectik.co`. `host.ts` kent de BMAI-hosts en twee schakelaars, `links.ts` geeft de links voor de situatie waarin de app draait, en `App.tsx` kiest op een BMAI-host een eigen kleine router. Noindex, analytics en doorverwijzingen staan in `vercel.json` en `client/index.html` en worden door tests gelijk gehouden met `host.ts`.

**Tech Stack:** React 19, Vite, wouter, TypeScript, vitest (omgeving `node`), Vercel-functies in `api/` met zod en Resend.

**Spec:** `docs/superpowers/specs/2026-12-14-bmai-eigen-domein-design.md`

## Global Constraints

- Nooit een em dash of en dash, nergens: niet in code, commentaar, tests, tekst of commitberichten.
- Commentaar en namen in het Nederlands, zoals de omliggende code. Tekst die een bezoeker ziet is Engels.
- Op elke host die niet in `BMAI_HOSTS` of `SITE2027_HOSTS` staat, dus ook `www.eclectik.co`, blijft alles exact zoals het is.
- Beginstand van de schakelaars: `BMAI_VERBORGEN = true`, `BMAI_OP_EIGEN_DOMEIN = false`. `NIEUWE_SITE_OP_WWW` blijft `false` en wordt niet aangeraakt.
- `host.ts` is de enige plek voor hosts en schakelaars, `links.ts` de enige bron van links.
- `client/src/pages/Bmai.tsx` (de oude pagina op www) wordt niet gewijzigd.
- In `api/*.ts` hebben relatieve imports een `.js`-extensie. `pnpm check` ziet `api/` niet; de tests wel.
- Commando's: `pnpm check` (typecheck), `pnpm test` (alle tests), `pnpm vitest run <pad>` (een bestand).
- Een commit per taak, bericht in het Nederlands in de stijl `feat(bmai): ...`, afgesloten met de regel `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Niet pushen.
- Vitest draait in `node`: er is geen `window`. Code die bij het laden van een module de host leest, mag daar niet op stuklopen.

## Review Focus

1. **Hostnamen die er bijna op lijken.** `WWW.LetsBMAI.com` en `letsbmai.com.` zijn het domein; `letsbmai.com.evil.com`, `evilletsbmai.com` en `app.letsbmai.com` niet. Test in taak 1.
2. **www met de schakelaars om.** Ook als `BMAI_OP_EIGEN_DOMEIN` aan staat, geeft de oude site exact de links van nu en gooit het laden van `links.ts` zonder `window` geen fout. Test in taak 2.
3. **Een pad dat op het BMAI-domein niet bestaat.** `/bmai`, `/bmai/workshop-guide`, `/contact` en `/measure-it` op `www.letsbmai.com` tonen nooit een Eclectik-pagina: de eerste twee sturen door, de rest geeft de 404. Test in taak 3.
4. **Een onbekende waarde voor `site` in het endpoint.** `"letsbmai.com"`, `"LETSBMAI"`, `"2026"` en `""` geven 400, zonder mail en zonder CRM. `"letsbmai"` raakt het CRM nooit, ook niet als de CRM-instellingen er zijn. Test in taak 5.
5. **Openbaar maken zonder de config mee te nemen.** Staat `BMAI_VERBORGEN` uit terwijl de hosts nog in `vercel.json` of `index.html` staan, of andersom, dan faalt een test. Test in taak 6.

---

## Bestanden

| Bestand | Verantwoordelijkheid |
|---|---|
| `client/src/site2027/host.ts` | BMAI-hosts, origin, twee schakelaars, hostherkenning |
| `client/src/site2027/links.ts` | Paden van nu, BMAI-paden, links per situatie, `LINKS` |
| `client/src/site2027/routes.ts` | Routes en interne doorverwijzingen van het BMAI-domein |
| `client/src/site2027/RouterBmai.tsx` (nieuw) | Router op een BMAI-host |
| `client/src/App.tsx` | Kiest de router, zet banner en LinkedIn-tag uit op een BMAI-host |
| `client/src/site2027/pages/NotFound2027.tsx` | Knop naar de BMAI-pagina op een BMAI-host |
| `client/src/site2027/seo.ts`, `components/PaginaMeta.tsx` | Canonical per host |
| `client/src/site2027/bmaiForm.ts`, `pages/bmai/PosterForm.tsx` | Testbron in de formulierbody |
| `api/bmai-poster.ts` | Accepteert `site: "letsbmai"` als testinzending |
| `vercel.json`, `client/index.html` | Noindex en geen analytics op de BMAI-hosts |
| `client/src/site2027/redirects.ts` | Tabel met doorverwijzingen naar het BMAI-domein (fase 3) |
| `.claude/launch.json` | Dev-server voor de BMAI-variant |

---

### Task 1: Hosts en schakelaars

**Files:**
- Modify: `client/src/site2027/host.ts`
- Test: `client/src/site2027/host.test.ts`

**Interfaces:**
- Consumes: niets.
- Produces:
  ```ts
  export const BMAI_HOSTS = ["www.letsbmai.com", "letsbmai.com"] as const;
  export const BMAI_ORIGIN = "https://www.letsbmai.com";
  export const BMAI_VERBORGEN: boolean = true;
  export const BMAI_OP_EIGEN_DOMEIN: boolean = false;
  export function isBmaiHost(hostname: string): boolean;
  export function isBmaiSite(): boolean;
  export function eclectikOriginVoorBmai(opWww: boolean): string;
  ```

- [ ] **Step 1: Schrijf de falende tests** in `host.test.ts`, naast de bestaande:

```ts
describe("isBmaiHost", () => {
  it.each(["www.letsbmai.com", "letsbmai.com", "WWW.LetsBMAI.com", "letsbmai.com."])("is waar voor %s", (host) =>
    expect(isBmaiHost(host)).toBe(true),
  );
  it.each([
    "www.eclectik.co",
    "2027.eclectik.co",
    "localhost",
    "eclectik-website.vercel.app",
    "letsbmai.com.evil.com",
    "evilletsbmai.com",
    "app.letsbmai.com",
    "",
  ])("is onwaar voor '%s'", (host) => expect(isBmaiHost(host)).toBe(false));
  it("de BMAI-hosts zijn geen testhosts en andersom", () => {
    for (const host of BMAI_HOSTS) expect(isSite2027Host(host)).toBe(false);
    expect(isBmaiHost("2027.eclectik.co")).toBe(false);
  });
});

describe("schakelaars en origins van BMAI", () => {
  it("beginstand: verborgen, en de Eclectik-site linkt nog niet door", () => {
    expect(BMAI_VERBORGEN).toBe(true);
    expect(BMAI_OP_EIGEN_DOMEIN).toBe(false);
  });
  it("de canonieke origin is www", () => expect(BMAI_ORIGIN).toBe("https://www.letsbmai.com"));
  it("linkt naar de testsite tot www de nieuwe site toont", () => {
    expect(eclectikOriginVoorBmai(false)).toBe("https://2027.eclectik.co");
    expect(eclectikOriginVoorBmai(true)).toBe("https://www.eclectik.co");
  });
  it("isBmaiSite is onwaar zonder window en gooit niet", () => expect(isBmaiSite()).toBe(false));
});
```

- [ ] **Step 2: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/host.test.ts`. Expected: FAIL, de nieuwe exports bestaan niet.

- [ ] **Step 3: Voeg de exports toe aan `host.ts`.** `isBmaiHost` normaliseert zoals `isSite2027Host` (kleine letters, punt aan het eind weg). `isBmaiSite()` volgt het patroon van `isSite2027()`: waar als `import.meta.env.DEV && import.meta.env.VITE_SITE === "bmai"`, anders `typeof window !== "undefined" && isBmaiHost(window.location.hostname)`. Als `VITE_SITE` in `client/src/vite-env.d.ts` getypeerd is, voeg `"bmai"` toe. Zet bij elke schakelaar een regel commentaar met wat hij doet en wanneer hij omgaat (zie de spec, "Hosts en schakelaars").

- [ ] **Step 4: Draai de tests.** Run: `pnpm vitest run client/src/site2027/host.test.ts && pnpm check`. Expected: PASS en geen typefouten.

- [ ] **Step 5: Commit.** `git add client/src/site2027/host.ts client/src/site2027/host.test.ts` plus een eventueel gewijzigde `vite-env.d.ts`, bericht `feat(bmai): hosts en schakelaars voor www.letsbmai.com`.

---

### Task 2: Links per situatie

**Files:**
- Modify: `client/src/site2027/links.ts`
- Test: `client/src/site2027/links.test.ts`

**Interfaces:**
- Consumes: uit taak 1 `BMAI_ORIGIN`, `BMAI_OP_EIGEN_DOMEIN`, `NIEUWE_SITE_OP_WWW`, `isBmaiSite()`, `isNieuweSite()`, `eclectikOriginVoorBmai(opWww)`.
- Produces:
  ```ts
  export const PADEN = { /* het huidige LINKS-object, ongewijzigd */ } as const;
  export type LinkNaam = keyof typeof PADEN;
  export type Links = Readonly<Record<LinkNaam, string>>;
  export type LinkSituatie = "oud" | "eclectik" | "bmai";
  export const BMAI_PADEN = { bmai: "/", bmaiPoster: "/#poster", workshopGuide: "/workshop-guide", bmaiApp: "/#app" } as const;
  export function maakLinks(situatie: LinkSituatie, opties: { bmaiOpEigenDomein: boolean; eclectikOrigin: string }): Links;
  export function huidigeLinkSituatie(): LinkSituatie;
  export const LINKS: Links;
  ```

- [ ] **Step 1: Schrijf de falende tests** in `links.test.ts`, naast de bestaande:

```ts
const TEST = { bmaiOpEigenDomein: false, eclectikOrigin: "https://2027.eclectik.co" };
const BMAI_NAMEN = ["bmai", "bmaiPoster", "workshopGuide", "bmaiApp"] as const;

describe("maakLinks", () => {
  it("oude site: exact de paden van nu, wat de schakelaar ook zegt", () => {
    expect(maakLinks("oud", TEST)).toEqual(PADEN);
    expect(maakLinks("oud", { ...TEST, bmaiOpEigenDomein: true })).toEqual(PADEN);
  });

  it("nieuwe Eclectik-site met de schakelaar uit: exact de paden van nu", () => {
    expect(maakLinks("eclectik", TEST)).toEqual(PADEN);
  });

  it("nieuwe Eclectik-site met de schakelaar aan: BMAI-links naar het eigen domein, de rest gelijk", () => {
    const links = maakLinks("eclectik", { ...TEST, bmaiOpEigenDomein: true });
    expect(links.bmai).toBe("https://www.letsbmai.com/");
    expect(links.bmaiPoster).toBe("https://www.letsbmai.com/#poster");
    expect(links.workshopGuide).toBe("https://www.letsbmai.com/workshop-guide");
    expect(links.bmaiApp).toBe("https://www.letsbmai.com/#app");
    for (const naam of Object.keys(PADEN) as LinkNaam[]) {
      if (!(BMAI_NAMEN as readonly string[]).includes(naam)) expect(links[naam]).toBe(PADEN[naam]);
    }
  });

  it("BMAI-host: eigen pagina's binnen het domein, de rest volledig naar de Eclectik-site", () => {
    const links = maakLinks("bmai", TEST);
    expect(links).toMatchObject(BMAI_PADEN);
    expect(links.email).toBe("mailto:info@eclectik.co");
    expect(links.home).toBe("https://2027.eclectik.co/");
    expect(links.contact).toBe("https://2027.eclectik.co/contact");
    expect(links.privacy).toBe("https://2027.eclectik.co/privacy-policy");
    expect(links.platformServices).toBe("https://2027.eclectik.co/platform-services");
    for (const naam of Object.keys(PADEN) as LinkNaam[]) {
      if ((BMAI_NAMEN as readonly string[]).includes(naam) || naam === "email") continue;
      expect(links[naam]).toBe("https://2027.eclectik.co" + PADEN[naam]);
    }
  });

  it("BMAI-host na de overstap: de rest gaat naar www", () => {
    expect(maakLinks("bmai", { ...TEST, eclectikOrigin: "https://www.eclectik.co" }).measureIt).toBe(
      "https://www.eclectik.co/measure-it",
    );
  });

  it("BMAI-host: de schakelaar van de Eclectik-site doet er niet toe", () => {
    expect(maakLinks("bmai", { ...TEST, bmaiOpEigenDomein: true })).toEqual(maakLinks("bmai", TEST));
  });
});

describe("LINKS zonder window", () => {
  it("de situatie is de oude site en het laden gooit niet", () => {
    expect(huidigeLinkSituatie()).toBe("oud");
    expect(LINKS).toEqual(PADEN);
  });
});
```

- [ ] **Step 2: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/links.test.ts`. Expected: FAIL, `maakLinks` bestaat niet.

- [ ] **Step 3: Bouw `links.ts` om.** Het huidige object heet voortaan `PADEN` en houdt al zijn commentaar. `maakLinks` volgt de tabel onder "Links" in de spec. `huidigeLinkSituatie()` geeft `"bmai"` als `isBmaiSite()`, anders `"eclectik"` als `isNieuweSite()`, anders `"oud"`. `LINKS = maakLinks(huidigeLinkSituatie(), { bmaiOpEigenDomein: BMAI_OP_EIGEN_DOMEIN, eclectikOrigin: eclectikOriginVoorBmai(NIEUWE_SITE_OP_WWW) })`. Zet boven `LINKS` in commentaar waarom dit ook op www laadt (zie de spec).

- [ ] **Step 4: Draai alles.** Run: `pnpm test && pnpm check`. Expected: PASS. `LINKS` was een object met letterlijke types en is nu `Links`; los een typefout die daaruit volgt op waar hij ontstaat, zonder `any`.

- [ ] **Step 5: Commit.** Bericht `feat(bmai): links weten op welk domein ze staan`.

---

### Task 3: Router voor het BMAI-domein

**Files:**
- Modify: `client/src/site2027/routes.ts`, `client/src/App.tsx`, `client/src/site2027/pages/NotFound2027.tsx`
- Create: `client/src/site2027/RouterBmai.tsx`
- Test: `client/src/site2027/bmaiDomein.test.ts` (nieuw)

**Interfaces:**
- Consumes: `isBmaiSite()` (taak 1), `BMAI_PADEN`, `LINKS` (taak 2).
- Produces:
  ```ts
  // routes.ts
  export const BMAI_ROUTES = { bmai: "/", workshopGuide: "/workshop-guide" } as const;
  export const BMAI_INTERNE_REDIRECTS = [
    { van: "/bmai", naar: "/" },
    { van: "/bmai/workshop-guide", naar: "/workshop-guide" },
  ] as const;
  // RouterBmai.tsx
  export default function RouterBmai(): JSX.Element;
  ```

- [ ] **Step 1: Schrijf de falende tests** in `bmaiDomein.test.ts`:

```ts
// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BMAI_PADEN } from "./links";
import { BMAI_INTERNE_REDIRECTS, BMAI_ROUTES, SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

const lees = (pad: string) => readFileSync(new URL(pad, import.meta.url), "utf8");
const routes = new Set<string>(Object.values(BMAI_ROUTES));

describe("routes van het BMAI-domein", () => {
  it("heeft precies de BMAI-pagina en de guide", () => {
    expect(BMAI_ROUTES).toEqual({ bmai: "/", workshopGuide: "/workshop-guide" });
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
```

- [ ] **Step 2: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/bmaiDomein.test.ts`. Expected: FAIL.

- [ ] **Step 3: Voeg `BMAI_ROUTES` en `BMAI_INTERNE_REDIRECTS` toe aan `routes.ts`.**

- [ ] **Step 4: Schrijf `RouterBmai.tsx`.** Een wouter-`Switch` in de stijl van `Router2027.tsx`: `BMAI_ROUTES.bmai` toont `Bmai2027`, `BMAI_ROUTES.workshopGuide` toont `BmaiGuide2027`, elke rij van `BMAI_INTERNE_REDIRECTS` is een `<Redirect>`, en de terugval is `NotFound2027`. Geen andere routes.

- [ ] **Step 5: Pas `App.tsx` aan.** `const RouterBmai = lazy(() => import("@/site2027/RouterBmai"));` naast `Router2027`. In `App`: `const opBmai = isBmaiSite();` en `opBmai` als extra voorwaarde in `bare`. In de JSX komt eerst `opBmai ? <Suspense fallback={null}><RouterBmai /></Suspense> : ...` met daarachter de bestaande keuze, ongewijzigd. De reviewlaag blijft aan `isSite2027()` hangen. Werk het commentaarblok boven `bare` bij met een regel over het BMAI-domein.

- [ ] **Step 6: Pas `NotFound2027.tsx` aan.** De knop krijgt `href={isBmaiSite() ? LINKS.bmai : LINKS.home}`. De tekst blijft gelijk.

- [ ] **Step 7: Draai alles.** Run: `pnpm test && pnpm check`. Expected: PASS.

- [ ] **Step 8: Commit.** Bericht `feat(bmai): eigen router op www.letsbmai.com`.

---

### Task 4: Canonical per domein

**Files:**
- Modify: `client/src/site2027/seo.ts`, `client/src/site2027/components/PaginaMeta.tsx`
- Test: `client/src/site2027/seo.test.ts`

**Interfaces:**
- Consumes: `BMAI_ORIGIN`, `isBmaiSite()` (taak 1), `BMAI_ROUTES` (taak 3).
- Produces: `export function canonicalVoor(pagina: keyof typeof SEO, opBmai: boolean): string;` in `seo.ts`.

- [ ] **Step 1: Schrijf de falende tests** in `seo.test.ts`:

```ts
describe("canonicalVoor", () => {
  it("geeft de BMAI-pagina's op het BMAI-domein hun eigen adres", () => {
    expect(canonicalVoor("bmai", true)).toBe("https://www.letsbmai.com/");
    expect(canonicalVoor("bmaiGuide", true)).toBe("https://www.letsbmai.com/workshop-guide");
  });
  it("laat alles elders zoals het was", () => {
    expect(canonicalVoor("bmai", false)).toBe("https://www.eclectik.co/bmai");
    expect(canonicalVoor("bmaiGuide", false)).toBe("https://www.eclectik.co/bmai/workshop-guide");
    expect(canonicalVoor("home", false)).toBe("https://www.eclectik.co/");
  });
  it("raakt op het BMAI-domein alleen de twee BMAI-pagina's", () => {
    expect(canonicalVoor("contact", true)).toBe("https://www.eclectik.co/contact");
  });
});
```

- [ ] **Step 2: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/seo.test.ts`. Expected: FAIL.

- [ ] **Step 3: Implementeer `canonicalVoor` in `seo.ts`** en laat `PaginaMeta` `canonicalVoor(pagina, isBmaiSite())` gebruiken. De paden op het BMAI-domein komen uit `BMAI_ROUTES`, niet uit een tweede lijst.

- [ ] **Step 4: Draai de tests.** Run: `pnpm vitest run client/src/site2027/seo.test.ts && pnpm check`. Expected: PASS.

- [ ] **Step 5: Commit.** Bericht `feat(bmai): canonical wijst op het BMAI-domein naar zichzelf`.

---

### Task 5: Downloads als testmail

**Files:**
- Modify: `client/src/site2027/bmaiForm.ts`, `client/src/site2027/pages/bmai/PosterForm.tsx`, `api/bmai-poster.ts`
- Test: `client/src/site2027/bmaiForm.test.ts`, `api/bmai-poster.test.ts`

**Interfaces:**
- Consumes: `isSite2027()`, `isBmaiSite()`, `BMAI_VERBORGEN` (taak 1).
- Produces, in `bmaiForm.ts`:
  ```ts
  export type Testbron = "2027" | "letsbmai";
  export type PosterBody = PosterVelden & { site?: Testbron; document?: "guide" };
  export function posterTestbron(waar: { opSite2027: boolean; opBmai: boolean; bmaiVerborgen: boolean }): Testbron | undefined;
  export function bouwPosterBody(v: PosterVelden, testbron: Testbron | undefined, document?: BmaiDocument): PosterBody;
  ```
  Het endpoint accepteert `site: "2027" | "letsbmai"`.

- [ ] **Step 1: Pas de bestaande tests in `bmaiForm.test.ts` aan en voeg toe.** Elke aanroep `bouwPosterBody(x, true, ...)` wordt `bouwPosterBody(x, "2027", ...)` en elke `false` wordt `undefined`; de verwachtingen blijven gelijk. Nieuw:

```ts
describe("posterTestbron", () => {
  it("BMAI-domein, verborgen: testmail met eigen label", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: true, bmaiVerborgen: true })).toBe("letsbmai");
  });
  it("BMAI-domein, openbaar: geen testbron, dus naar het CRM", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: true, bmaiVerborgen: false })).toBeUndefined();
  });
  it("testhost: zoals het was", () => {
    expect(posterTestbron({ opSite2027: true, opBmai: false, bmaiVerborgen: true })).toBe("2027");
  });
  it("www: geen testbron", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: false, bmaiVerborgen: true })).toBeUndefined();
  });
});

it("markeert een inzending van het BMAI-domein", () => {
  expect(bouwPosterBody(geldig, "letsbmai", "guide")).toEqual({ ...geldig, site: "letsbmai", document: "guide" });
});
```

- [ ] **Step 2: Schrijf de falende tests in `api/bmai-poster.test.ts`.** Vervang de test "weigert een site die niet 2027 is" door:

```ts
it.each(["2026", "letsbmai.com", "LETSBMAI", ""])("weigert de onbekende site '%s'", async (site) => {
  const res = await post(validBody({ site }));
  expect(res.status).toBe(400);
  expect(res.body.url).toBeUndefined();
  expect(fetchMock).not.toHaveBeenCalled();
  expect(sendMock).not.toHaveBeenCalled();
});
```

En voeg een blok toe naast het bestaande blok voor `site: "2027"`:

```ts
describe("api/bmai-poster: het BMAI-domein zolang het verborgen is", () => {
  const postBmai = (over: Record<string, unknown> = {}) => post(validBody({ site: "letsbmai", ...over }));

  it("geeft de poster en slaat het CRM over, ook met CRM-instellingen", async () => {
    const res = await postBmai();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("zet [letsbmai test] voor het onderwerp en noemt het domein in de mail", async () => {
    await postBmai();
    expect(mail().subject).toBe("[letsbmai test] BMAI poster download: Marco de Vries, Acme BV");
    expect(mail().html).toContain(
      "<p><strong>Test:</strong> submitted on www.letsbmai.com, not stored in the CRM.</p>",
    );
    expect(mail().html).not.toContain("2027.eclectik.co");
  });

  it("geeft 502 zonder link als de mail mislukt", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "kapot" } });
    const res = await postBmai();
    expect(res.status).toBe(502);
    expect(res.body.url).toBeUndefined();
  });

  it("geeft de guide met het eigen onderwerp", async () => {
    const res = await postBmai({ document: "guide" });
    expect(res.body).toEqual({ ok: true, url: GUIDE_URL });
    expect(mail().subject).toBe("[letsbmai test] BMAI workshop guide download: Marco de Vries, Acme BV");
  });
});
```

- [ ] **Step 3: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/bmaiForm.test.ts api/bmai-poster.test.ts`. Expected: FAIL op de nieuwe tests.

- [ ] **Step 4: Pas `bmaiForm.ts` en `PosterForm.tsx` aan.** `PosterForm` roept `bouwPosterBody(velden, posterTestbron({ opSite2027: isSite2027(), opBmai: isBmaiSite(), bmaiVerborgen: BMAI_VERBORGEN }), document)` aan. Werk het commentaar boven `bouwPosterBody` bij.

- [ ] **Step 5: Pas `api/bmai-poster.ts` aan.** `site` wordt `z.enum(["2027", "letsbmai"]).optional()`. Een tabel per testbron levert het label voor het onderwerp (`[2027 test] `, `[letsbmai test] `) en de host voor de testregel (`2027.eclectik.co`, `www.letsbmai.com`). Elke aanwezige `site` volgt het bestaande pad van de testsite: geen CRM, alleen de mail, 502 als die mislukt. Werk het kopcommentaar bij. De bestaande tests voor `"2027"` en voor www moeten ongewijzigd slagen.

- [ ] **Step 6: Draai alles.** Run: `pnpm test && pnpm check`. Expected: PASS.

- [ ] **Step 7: Commit.** Bericht `feat(bmai): downloads op het verborgen BMAI-domein zijn testmails`.

---

### Task 6: Noindex, analytics en de tabel voor doorverwijzingen

**Files:**
- Modify: `vercel.json`, `client/index.html`, `client/src/site2027/redirects.ts`
- Test: `client/src/site2027/hostSync.test.ts`, `client/src/site2027/redirects.test.ts`

**Interfaces:**
- Consumes: `BMAI_HOSTS`, `BMAI_VERBORGEN`, `BMAI_OP_EIGEN_DOMEIN`, `BMAI_ORIGIN`, `SITE2027_HOSTS` (taak 1).
- Produces, in `redirects.ts`:
  ```ts
  export const BMAI_DOMEIN_REDIRECTS: readonly Doorverwijzing[] = [
    { van: "/bmai", naar: `${BMAI_ORIGIN}/` },
    { van: "/bmai/workshop-guide", naar: `${BMAI_ORIGIN}/workshop-guide` },
  ];
  ```

- [ ] **Step 1: Schrijf de falende tests in `hostSync.test.ts`:**

```ts
describe("BMAI_HOSTS volgt BMAI_VERBORGEN in index.html en vercel.json", () => {
  it.each([...BMAI_HOSTS])("%s staat in beide inline scripts zolang het domein verborgen is", (host) => {
    const treffers = html.split(`'${host}'`).length - 1;
    if (BMAI_VERBORGEN) expect(treffers).toBe(2);
    else expect(treffers).toBe(0);
  });

  it.each([...BMAI_HOSTS])("%s heeft een noindex-regel zolang het domein verborgen is", (host) => {
    const regel = vercel.headers.find((h) => h.has?.some((c) => c.type === "host" && c.value === host));
    if (!BMAI_VERBORGEN) return expect(regel).toBeUndefined();
    expect(regel).toBeDefined();
    expect(regel!.source).toBe("/(.*)");
    expect(regel!.has).toEqual([{ type: "host", value: host }]);
    expect(regel!.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]);
  });
});
```

- [ ] **Step 2: Schrijf de falende tests in `redirects.test.ts`:**

```ts
describe("doorverwijzingen naar het BMAI-domein", () => {
  const naarBmai = vercel.redirects.filter((r) => r.destination.startsWith(BMAI_ORIGIN));

  it("de tabel wijst naar het BMAI-domein", () => {
    expect(BMAI_DOMEIN_REDIRECTS).toEqual([
      { van: "/bmai", naar: "https://www.letsbmai.com/" },
      { van: "/bmai/workshop-guide", naar: "https://www.letsbmai.com/workshop-guide" },
    ]);
  });

  it("staan alleen in vercel.json als de Eclectik-site doorlinkt, tijdelijk en per testhost", () => {
    if (!BMAI_OP_EIGEN_DOMEIN) return expect(naarBmai).toEqual([]);
    expect(naarBmai).toHaveLength(BMAI_DOMEIN_REDIRECTS.length * SITE2027_HOSTS.length);
    for (const host of SITE2027_HOSTS) {
      for (const { van, naar } of BMAI_DOMEIN_REDIRECTS) {
        const regel = naarBmai.find((r) => r.source === van && r.has?.some((c) => c.value === host));
        expect(regel).toEqual({ source: van, destination: naar, permanent: false, has: [{ type: "host", value: host }] });
      }
    }
  });
});
```

Pas in dezelfde file de bestaande `hostRegels` aan zodat regels met een bestemming op `BMAI_ORIGIN` niet meetellen: de test "heeft geen 2027-hostregel die niet uit de tabel komt" gaat alleen over `OVERSTAP_REDIRECTS`.

- [ ] **Step 3: Draai en zie ze falen.** Run: `pnpm vitest run client/src/site2027/hostSync.test.ts client/src/site2027/redirects.test.ts`. Expected: FAIL op de hosttests en op de ontbrekende tabel.

- [ ] **Step 4: Voeg in `vercel.json` twee headerregels toe**, direct na de twee regels voor de 2027-hosts en in dezelfde vorm: `"source": "/(.*)"`, `has` met host `www.letsbmai.com` respectievelijk `letsbmai.com`, en de header `X-Robots-Tag: noindex, nofollow, noarchive`. Geen redirects toevoegen: die komen in fase 3.

- [ ] **Step 5: Voeg in `client/index.html` de twee BMAI-hosts toe aan beide inline scripts.** In het analytics-script krijgt de bestaande `if (host === ...) return;` twee voorwaarden erbij (`|| host === 'www.letsbmai.com' || host === 'letsbmai.com'`). In het robots-script krijgt de `if (host !== ...) return;` er twee bij met `&&`. Werk het commentaar bij beide scripts bij: de lijst dupliceert nu ook `BMAI_HOSTS`, zolang `BMAI_VERBORGEN` aan staat.

- [ ] **Step 6: Voeg `BMAI_DOMEIN_REDIRECTS` toe aan `redirects.ts`**, met een regel commentaar dat ze pas in `vercel.json` komen als `BMAI_OP_EIGEN_DOMEIN` aan gaat.

- [ ] **Step 7: Draai alles.** Run: `pnpm test && pnpm check`. Expected: PASS, inclusief de bestaande test "index.html noemt geen host die niet in SITE2027_HOSTS staat".

- [ ] **Step 8: Commit.** Bericht `feat(bmai): BMAI-domein onvindbaar en zonder analytics zolang het verborgen is`.

---

### Task 7: Dev-server en eindcontrole

**Files:**
- Modify: `.claude/launch.json`

- [ ] **Step 1: Voeg een vierde configuratie toe** aan `.claude/launch.json`, in de vorm van `eclectik-site-2027`: naam `eclectik-site-bmai`, `"runtimeArgs": ["-c", "VITE_SITE=bmai pnpm exec vite --port 5175 --strictPort"]`, poort 5175.

- [ ] **Step 2: Draai de volledige controle.** Run: `pnpm check && pnpm test && pnpm build`. Expected: geen typefouten, alle tests groen, build slaagt.

- [ ] **Step 3: Zoek naar streepjes in wat deze branch wijzigde.** Run: `git diff origin/main...HEAD | perl -CSD -ne 'print "$.:$_" if /^\+.*[\x{2013}\x{2014}]/'`. Expected: geen uitvoer. Het patroon noemt de tekens bij hun codepunt, zodat dit plan er zelf geen bevat.

- [ ] **Step 4: Commit.** Bericht `chore(bmai): dev-server voor de BMAI-variant`.

De controle in de browser (BMAI-variant op poort 5175, testsite op 5174 en de gewone site op 5173) doet de sessie die dit plan aanstuurt, niet de bouwer.

---

## Fase 3, pas na fase 2 en na akkoord van Olivier

### Task 8: De Eclectik-site linkt door naar het BMAI-domein

Niet uitvoeren voordat `www.letsbmai.com` live is en gecontroleerd.

**Files:**
- Modify: `client/src/site2027/host.ts`, `vercel.json`
- Test: `client/src/site2027/host.test.ts`

- [ ] **Step 1: Zet `BMAI_OP_EIGEN_DOMEIN` op `true`** en pas de verwachting in `host.test.ts` aan.
- [ ] **Step 2: Draai `pnpm vitest run client/src/site2027/redirects.test.ts`.** Expected: FAIL, de regels ontbreken in `vercel.json`.
- [ ] **Step 3: Voeg de vier redirects toe aan `vercel.json`**: voor elk van de twee 2027-hosts de twee rijen van `BMAI_DOMEIN_REDIRECTS`, met `"permanent": false` en `has` op die host.
- [ ] **Step 4: Draai `pnpm check && pnpm test`.** Expected: PASS.
- [ ] **Step 5: Commit.** Bericht `feat(bmai): de testsite linkt door naar www.letsbmai.com`.
