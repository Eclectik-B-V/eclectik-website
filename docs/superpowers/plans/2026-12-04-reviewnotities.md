# Reviewnotities op de testsite

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** op `2027.eclectik.co` kunnen Marco, Yarmilla en Olivier op een plek op de pagina klikken, daar een notitie schrijven onder hun gekozen naam, en elkaars notities zien als bolletjes en als lijst.

**Architecture:** een endpoint `api/review-notes.ts` bewaart alle notities in een bestand in een afgeschermde Vercel Blob-opslag, beveiligd met een gedeelde reviewcode. Model en regels staan in `shared/reviewNotes.ts` en worden door server en browser gebruikt. De laag in de browser staat in `client/src/site2027/review/`, wordt lazy geladen en verschijnt alleen op de testhost na het openen van de reviewlink. In de dev-server gebruikt de laag localStorage in plaats van het endpoint.

**Tech Stack:** React 19, wouter 3, Tailwind v4 met `ec-*`-tokens, zod 4, vitest (node, met jsdom per bestand waar nodig), Vercel-functies in `api/`, `@vercel/blob` 2.9.

**Spec:** `docs/superpowers/specs/2026-12-04-reviewnotities-design.md`

## Global Constraints

1. **www laadt niets van de laag.** `client/src/App.tsx` importeert statisch alleen `client/src/site2027/review/toegang.ts`. Dat bestand heeft geen runtime-imports (alleen `import type` mag). Al het andere komt via `lazy()`.
2. **De laag verschijnt alleen als `isSite2027()` waar is en er een reviewcode in localStorage staat.**
3. **Elk root-element van de laag heeft het attribuut `data-review-ui`** (balk, popup, kaart, paneel, bolletjeslaag, kader, banner, naamkiezer). Klikken daarbinnen maken nooit een notitie.
4. **Teksten van de laag zijn Nederlands**, precies zoals in de taken staat. De pagina's van de site zelf wijzigen niet.
5. **Geen em dash (U+2014) of en dash (U+2013)** in tekst, code-commentaar of commitberichten.
6. **`api/`:** relatieve imports met `.js`-extensie (`../shared/reviewNotes.js`, `./_review-store.js`). Hulpbestanden in `api/` beginnen met een underscore, anders worden het publieke endpoints. Commentaar in `api/` is Engels, in `client/src/site2027/` Nederlands, zoals in de bestaande bestanden.
7. **Tests raken nooit het echte endpoint of de echte opslag.** `@vercel/blob` wordt in tests gemockt.
8. **Enige nieuwe dependency: `@vercel/blob`.** Geen testbibliotheken erbij.
9. **Draai** `pnpm exec vitest run <bestanden>` en `pnpm check`. Geen `pnpm build`. `pnpm check` dekt `api/` niet.
10. **Commit** in het Nederlands, `feat(review): ...`, afgesloten met `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Niet pushen.
11. **Formulieren op de site niet versturen** tijdens het testen.

## Review Focus

1. **Twee mensen bewaren tegelijk:** beide notities blijven staan. Test in Task 2 (botsing in de nepopslag, daarna geslaagd).
2. **Het notitiebestand is onleesbaar of kapot:** lezen faalt met een fout en er wordt nooit een lege lijst overheen geschreven. Test in Task 2.
3. **localStorage is niet beschikbaar** (privevenster, geblokkeerd): de site blijft werken en de laag verschijnt gewoon niet. Test in Task 3.
4. **Het element van een notitie is weg, of verborgen op deze schermbreedte:** geen bolletje, geen fout, de notitie staat nog in de lijst. Test in Task 3 (`vindElement` geeft `null`, `pinPositie` geeft `null`).
5. **Klik in de plaatsmodus op een link, knop of formulierknop:** er wordt niet genavigeerd en niets verstuurd. Geen node-test mogelijk; de implementer van Task 4 controleert dit in de dev-server en meldt het in het rapport.

---

### Task 1: Gedeeld model en regels

**Files:**
- Create: `shared/reviewNotes.ts`
- Test: `shared/reviewNotes.test.ts`

**Interfaces:**
- Consumes: niets.
- Produces:

```ts
export const REVIEW_AUTHORS = ["Marco", "Yarmilla", "Olivier"] as const;
export type ReviewAuthor = (typeof REVIEW_AUTHORS)[number];
export const AUTHOR_COLORS: Record<ReviewAuthor, string> = { Marco: "#2563eb", Yarmilla: "#a21caf", Olivier: "#059669" };
export const MAX_TEXT = 2000;
export const MAX_NOTES = 1000;
export const SNIPPET_LENGTH = 160;

export type ReviewStatus = "open" | "verwerkt";
export type ReviewAnchor = { selector: string; tag: string; snippet: string; x: number; y: number; viewport: number };
export type NewNote = { page: string; author: ReviewAuthor; text: string; anchor: ReviewAnchor };
export type ReviewNote = NewNote & { id: string; status: ReviewStatus; createdAt: string; updatedAt: string };

export const NewNoteSchema: z.ZodType<NewNote>;
export const NoteSchema: z.ZodType<ReviewNote>;      // voor het inlezen van het opslagbestand
export const ActionSchema;                            // zie hieronder
export type ReviewAction =
  | { action: "create"; note: NewNote }
  | { action: "update"; id: string; author: ReviewAuthor; text?: string; status?: ReviewStatus }
  | { action: "delete"; id: string; author: ReviewAuthor };

export type ApplyResult =
  | { ok: true; notes: ReviewNote[]; note?: ReviewNote }
  | { ok: false; reason: "not_found" | "not_author" | "full" };
export function applyAction(notes: readonly ReviewNote[], action: ReviewAction, ctx: { id: string; now: string }): ApplyResult;
export function normalizePage(path: string): string;
```

Regels voor de schema's: `page` begint met `/`, hoogstens 200 tekens, zonder `?` of `#`. `text` wordt getrimd en is daarna 1 tot `MAX_TEXT` tekens. `author` is een van `REVIEW_AUTHORS`. `selector` 1 tot 600 tekens, `tag` 1 tot 20 tekens, `snippet` 0 tot 200 tekens, `x` en `y` van 0 tot en met 1, `viewport` een geheel getal van 200 tot 10000. `id` 1 tot 100 tekens. Een `update` zonder `text` en zonder `status` is ongeldig.

Regels voor `applyAction` (de invoerlijst wordt nooit gewijzigd):
- `create`: bij `notes.length >= MAX_NOTES` reden `full`. Anders een nieuwe notitie achteraan met `id: ctx.id`, `status: "open"`, `createdAt` en `updatedAt` gelijk aan `ctx.now`; `note` is de nieuwe notitie.
- `update`: onbekend id geeft `not_found`. Staat er `text` in en is `action.author` niet de schrijver, dan `not_author`. Anders tekst en/of status overnemen en `updatedAt: ctx.now`; `note` is de gewijzigde notitie. De status wijzigen mag iedereen.
- `delete`: onbekend id geeft `not_found`, een andere naam dan de schrijver `not_author`. Anders de lijst zonder die notitie, zonder `note`.

`normalizePage`: alleen het pad, zonder query en hash, zonder slash aan het eind behalve bij `/`.

- [ ] **Step 1: Schrijf de falende tests** in `shared/reviewNotes.test.ts` (bovenaan `// @vitest-environment node`). Gebruik een hulpfunctie `geldig()` die een geldige `NewNote` geeft.

```ts
// schema's
expect(NewNoteSchema.safeParse(geldig()).success).toBe(true);
expect(NewNoteSchema.parse({ ...geldig(), text: "  hoi  " }).text).toBe("hoi");
expect(NewNoteSchema.safeParse({ ...geldig(), text: "   " }).success).toBe(false);
expect(NewNoteSchema.safeParse({ ...geldig(), text: "a".repeat(2001) }).success).toBe(false);
expect(NewNoteSchema.safeParse({ ...geldig(), author: "Piet" }).success).toBe(false);
expect(NewNoteSchema.safeParse({ ...geldig(), page: "glint" }).success).toBe(false);
expect(NewNoteSchema.safeParse({ ...geldig(), page: "/x?y=1" }).success).toBe(false);
expect(NewNoteSchema.safeParse({ ...geldig(), anchor: { ...geldig().anchor, x: 1.2 } }).success).toBe(false);
expect(ActionSchema.safeParse({ action: "update", id: "a", author: "Marco" }).success).toBe(false);
expect(ActionSchema.safeParse({ action: "update", id: "a", author: "Marco", status: "verwerkt" }).success).toBe(true);
expect(ActionSchema.safeParse({ action: "wissen", id: "a", author: "Marco" }).success).toBe(false);

// applyAction
// create: 1 notitie erbij, id "n1", status "open", createdAt === updatedAt === ctx.now, invoerlijst onveranderd
// create bij MAX_NOTES notities: { ok: false, reason: "full" }
// update status door een ander dan de schrijver: ok, status "verwerkt", updatedAt === ctx.now, createdAt onveranderd
// update text door een ander: { ok: false, reason: "not_author" }
// update text door de schrijver: ok, tekst gewijzigd
// update met onbekend id: { ok: false, reason: "not_found" }
// delete door de schrijver: lijst zonder de notitie; door een ander: "not_author"; onbekend id: "not_found"

// normalizePage
expect(normalizePage("/glint-support/")).toBe("/glint-support");
expect(normalizePage("/")).toBe("/");
expect(normalizePage("/bmai?x=1#app")).toBe("/bmai");
```

- [ ] **Step 2: Draai** `pnpm exec vitest run shared/reviewNotes.test.ts`. Verwacht: FAIL, module bestaat niet.
- [ ] **Step 3: Schrijf `shared/reviewNotes.ts`** volgens de interfaces en regels hierboven.
- [ ] **Step 4: Draai** `pnpm exec vitest run shared/reviewNotes.test.ts` en `pnpm check`. Verwacht: PASS, geen typefouten.
- [ ] **Step 5: Commit** `feat(review): gedeeld model en regels voor reviewnotities`.

---

### Task 2: Endpoint en Blob-opslag

**Files:**
- Create: `api/_review-store.ts`, `api/review-notes.ts`
- Test: `api/_review-store.test.ts`, `api/review-notes.test.ts`
- Modify: `package.json`, `pnpm-lock.yaml` (via `pnpm add @vercel/blob@^2.9.0`)

**Interfaces:**
- Consumes uit Task 1: `ReviewNote`, `NoteSchema`, `ActionSchema`, `applyAction`.
- Produces:

```ts
// api/_review-store.ts
export const NOTES_PATH = "review/notes.json";
export interface NotesStore {
  read(): Promise<{ notes: ReviewNote[]; etag: string | null }>; // etag null: het bestand bestaat nog niet
  write(notes: ReviewNote[], etag: string | null): Promise<boolean>; // false: iemand anders schreef eerder
}
export function blobStore(): NotesStore;

// api/review-notes.ts
export const MAX_ATTEMPTS = 4;
export function createHandler(
  store: NotesStore,
  deps?: { newId?: () => string; now?: () => Date },
): (req: VercelRequest, res: VercelResponse) => Promise<unknown>;
export default createHandler(blobStore());
```

Gedrag van `blobStore()` met `get`, `put` en `BlobPreconditionFailedError` uit `@vercel/blob`:
- `read`: `get(NOTES_PATH, { access: "private", useCache: false })`. Bij `null` terug `{ notes: [], etag: null }`. Anders de stream lezen als tekst (`await new Response(result.stream).text()`), `JSON.parse`, valideren met `z.array(NoteSchema)`; etag is `result.blob.etag`. Ongeldige JSON of een ongeldige vorm: de fout doorgooien, nooit een lege lijst teruggeven.
- `write` met `etag === null`: `put(NOTES_PATH, json, { access: "private", contentType: "application/json", allowOverwrite: false })`. Gooit `put`, kijk dan met `get(NOTES_PATH, { access: "private", useCache: false })` of het bestand inmiddels bestaat: bestaat het, dan `false`; bestaat het niet, dan de fout doorgooien.
- `write` met een etag: `put(NOTES_PATH, json, { access: "private", contentType: "application/json", allowOverwrite: true, ifMatch: etag })`. `BlobPreconditionFailedError` geeft `false`, elke andere fout gaat door.

Gedrag van de handler, in deze volgorde:
1. Altijd `res.setHeader("Cache-Control", "no-store")`.
2. Andere methode dan GET of POST: 405 `{ error: "Method not allowed" }`.
3. `process.env.REVIEW_CODE` ontbreekt: `console.error` en 500 `{ error: "Server configuration error" }`.
4. Header `x-review-code` ontbreekt of klopt niet: 401 `{ error: "Invalid code" }`. Vergelijken in constante tijd zoals `constantTimeEquals` in `api/event-registrations.ts` (SHA-256 van beide kanten, dan `timingSafeEqual`); kopieer die functie, wijzig `event-registrations.ts` niet. De aangeboden code nooit loggen. De opslag wordt bij 401 niet aangeraakt.
5. GET: 200 `{ notes }`.
6. POST: body door `ActionSchema`. Ongeldig: 400 `{ error: "Invalid request" }` zonder zod-details. Geldig: hoogstens `MAX_ATTEMPTS` keer `read`, `applyAction(notes, action, { id: newId(), now: now().toISOString() })`, `write`. Uitkomsten: `not_found` geeft 404 `{ error: "Note not found" }`, `not_author` 403 `{ error: "Only the author can change this note" }`, `full` 409 `{ error: "Too many notes" }`. Lukt `write`: 200 `{ note }` bij create en update, 200 `{ ok: true }` bij delete. Blijft `write` `false` geven: 503 `{ error: "Busy, try again" }`.
7. Gooit de opslag: `console.error` en 502 `{ error: "Storage unavailable" }`.

Standaard is `newId` `randomUUID` uit `node:crypto` en `now` `() => new Date()`.

- [ ] **Step 1: Voeg de dependency toe** met `pnpm add @vercel/blob@^2.9.0`.
- [ ] **Step 2: Schrijf de falende tests.**

`api/_review-store.test.ts` met `vi.mock("@vercel/blob", ...)` die `get`, `put` en een klasse `BlobPreconditionFailedError extends Error` levert:

```ts
// read: get geeft null -> { notes: [], etag: null }; get aangeroepen met (NOTES_PATH, { access: "private", useCache: false })
// read: get geeft { stream: new Response(JSON.stringify([note])).body, blob: { etag: "e1" } } -> { notes: [note], etag: "e1" }
// read: stream met "geen json" -> rejects
// read: stream met '[{"id":1}]' -> rejects
// write(notes, null): put aangeroepen met allowOverwrite: false en zonder ifMatch -> true
// write(notes, "e1"): put aangeroepen met allowOverwrite: true en ifMatch: "e1" -> true
// write(notes, "e1"): put gooit BlobPreconditionFailedError -> false
// write(notes, "e1"): put gooit new Error("netwerk") -> rejects
// write(notes, null): put gooit en get geeft daarna een blob -> false
// write(notes, null): put gooit en get geeft daarna null -> rejects
```

`api/review-notes.test.ts` met `invoke`, `stubConsole` uit `./_test-helpers` en een nepopslag in het geheugen (lijst plus teller als etag, instelbaar aantal botsingen, instelbare fout bij `read`). `process.env.REVIEW_CODE = "geheim"` in `beforeEach`, weer weg in `afterEach`.

```ts
// PUT -> 405
// zonder REVIEW_CODE in de env -> 500 "Server configuration error"
// GET zonder header -> 401 "Invalid code"; GET met "x-review-code": "fout" -> 401; nepopslag.read niet aangeroepen
// GET met juiste code -> 200 { notes: [...] } en header cache-control "no-store"
// POST create -> 200, body.note.id === "id-1" (deps.newId), body.note.createdAt === "2026-12-04T10:00:00.000Z" (deps.now), notitie staat in de nepopslag
// POST met { action: "create", note: { ...zonder text } } -> 400 "Invalid request"
// POST update text door een ander -> 403; update status door een ander -> 200 met status "verwerkt"
// POST delete met onbekend id -> 404; delete door de schrijver -> 200 { ok: true }
// POST create terwijl de nepopslag 2 keer botst -> 200, write 3 keer aangeroepen, en een notitie die tussendoor door "de ander" is toegevoegd staat er ook nog
// POST create terwijl de nepopslag altijd botst -> 503, write MAX_ATTEMPTS keer aangeroepen
// GET terwijl read gooit -> 502 "Storage unavailable"
```

- [ ] **Step 3: Draai** `pnpm exec vitest run api/_review-store.test.ts api/review-notes.test.ts`. Verwacht: FAIL, modules bestaan niet.
- [ ] **Step 4: Schrijf `api/_review-store.ts` en `api/review-notes.ts`.**
- [ ] **Step 5: Draai** de twee testbestanden opnieuw (PASS) en daarna alle tests in `api` en `shared`: `pnpm exec vitest run api shared`. Verwacht: PASS.
- [ ] **Step 6: Typecontrole van `api/`**, omdat `pnpm check` die map overslaat: `pnpm exec tsc --noEmit --skipLibCheck --strict --module esnext --moduleResolution bundler --target es2022 --esModuleInterop --types node api/review-notes.ts api/_review-store.ts`. Verwacht: geen fouten in deze twee bestanden. Fouten in andere bestanden: melden in het rapport, niet oplossen.
- [ ] **Step 7: Commit** `feat(review): endpoint en opslag voor reviewnotities`.

---

### Task 3: Browser: toegang, opslagclients, plekbepaling en lijsthulpen

**Files:**
- Create: `client/src/site2027/review/toegang.ts`, `naam.ts`, `client.ts`, `plek.ts`, `lijst.ts` (alle in die map)
- Test: `client/src/site2027/review/toegang.test.ts`, `client.test.ts`, `plek.test.ts`, `lijst.test.ts`

**Interfaces:**
- Consumes uit Task 1: `ReviewNote`, `NewNote`, `ReviewAnchor`, `ReviewAuthor`, `ReviewStatus`, `REVIEW_AUTHORS`, `SNIPPET_LENGTH`, `applyAction`, `NewNoteSchema`. Importeer als `@shared/reviewNotes`.
- Produces:

```ts
// toegang.ts  (geen runtime-imports; alle toegang tot localStorage en history in try/catch)
export const CODE_KEY = "ec-review-code";
export function codeUitHash(hash: string): string | null; // "#review=abc" -> "abc"; alleen /^[A-Za-z0-9_-]{1,100}$/
export function startReviewToegang(): boolean; // code uit location.hash bewaren en de hash uit de adresbalk halen (history.replaceState, pad en query blijven); geeft terug of er nu een code staat
export function leesCode(): string | null;
export function wisToegang(): void;

// naam.ts
export const NAAM_KEY = "ec-review-naam";
export function leesNaam(): ReviewAuthor | null; // alleen een naam uit REVIEW_AUTHORS
export function bewaarNaam(naam: ReviewAuthor): void;

// client.ts
export type ReviewFout = "toegang" | "niet_gevonden" | "niet_van_jou" | "vol" | "storing";
export class ReviewError extends Error { constructor(public soort: ReviewFout); }
export interface ReviewClient {
  list(): Promise<ReviewNote[]>;
  create(note: NewNote): Promise<ReviewNote>;
  update(input: { id: string; author: ReviewAuthor; text?: string; status?: ReviewStatus }): Promise<ReviewNote>;
  remove(input: { id: string; author: ReviewAuthor }): Promise<void>;
}
export function httpClient(code: string, fetchFn?: typeof fetch): ReviewClient;
export const DEV_KEY = "ec-review-notes-dev";
export function lokaleClient(storage: Pick<Storage, "getItem" | "setItem">): ReviewClient;
export function maakClient(code: string): ReviewClient; // import.meta.env.DEV ? lokaleClient(window.localStorage) : httpClient(code)

// plek.ts
export const DOEL_SELECTOR = "h1,h2,h3,h4,h5,h6,p,li,img,picture,video,svg,button,a,blockquote,figcaption,label,input,textarea,select,summary,td,th,dt,dd";
export function kiesDoel(target: Element): Element | null;
export function selectorVoor(el: Element): string;
export function fragmentVan(el: Element): string;
export function maakAnker(el: Element, klik: { clientX: number; clientY: number }, viewport: number): ReviewAnchor;
export type Vondst = { el: Element; staat: "exact" | "verplaatst" | "gewijzigd" };
export function vindElement(root: ParentNode, anchor: ReviewAnchor): Vondst | null;
export function pinPositie(el: Element, anchor: ReviewAnchor, scroll: { x: number; y: number }): { left: number; top: number } | null;

// lijst.ts
export type Filter = { bereik: "pagina" | "site"; naam: ReviewAuthor | "iedereen"; status: ReviewStatus | "alles" };
export const STANDAARD_FILTER: Filter = { bereik: "pagina", naam: "iedereen", status: "open" };
export function nummers(notes: readonly ReviewNote[]): Map<string, number>;
export function filterNotes(notes: readonly ReviewNote[], filter: Filter, page: string): ReviewNote[];
export function datumTekst(iso: string): string;
export function openNotitiesAlsTekst(notes: readonly ReviewNote[], vandaag: Date): string;
```

Regels:

`httpClient`: `fetch("/api/review-notes", ...)` met header `x-review-code`; GET voor `list`, POST met JSON-body `{ action, ... }` voor de rest. Status 401 geeft `ReviewError("toegang")`, 404 `niet_gevonden`, 403 `niet_van_jou`, 409 `vol`, elke andere niet-2xx en elke netwerkfout `storing`.

`lokaleClient`: dezelfde regels als de server, via `applyAction` en `NewNoteSchema.parse` (zodat tekst getrimd wordt); `id` uit `crypto.randomUUID()`; lijst als JSON onder `DEV_KEY`. Uitkomst `not_found` wordt `ReviewError("niet_gevonden")`, `not_author` `niet_van_jou`, `full` `vol`.

`kiesDoel`: zit `target` in een `[data-review-ui]`, dan `null`. Anders `target.closest(DOEL_SELECTOR)`; is dat een `svg` binnen een `a` of `button`, neem dan die `a` of `button`. Geen treffer: `target` zelf, behalve als dat `html` of `body` is, dan `null`.

`selectorVoor`: van het element omhoog tot `body`. Een element met een `id` dat past op `/^[A-Za-z][\w-]*$/` geeft `#id` en stopt daar. Anders `tag:nth-of-type(n)`. Delen samenvoegen met ` > `; wie `body` bereikt begint met `body > `. Voor elk element in de tests geldt `document.querySelector(selectorVoor(el)) === el`.

`fragmentVan`: voor `img` de `alt`; voor `input`, `textarea` en `select` de `aria-label`, anders `placeholder`, anders `name`; voor de rest `textContent`. Witruimte samengevoegd tot een spatie, getrimd, afgekapt op `SNIPPET_LENGTH`.

`maakAnker`: `selector`, `tag` (kleine letters), `snippet`, en `x`, `y` als positie van de klik binnen `getBoundingClientRect()`, begrensd op 0 tot 1 (bij een rechthoek zonder afmeting 0.5), plus `viewport`.

`vindElement`: (1) `root.querySelector(anchor.selector)`, een ongeldige selector telt als niet gevonden; is `fragmentVan` daarvan gelijk aan `anchor.snippet`, dan `exact`. (2) Anders, als `anchor.snippet` niet leeg is, het eerste element van `root.querySelectorAll(anchor.tag)` buiten `[data-review-ui]` met hetzelfde fragment: `verplaatst`. (3) Anders, als stap 1 een element gaf met dezelfde tag: `gewijzigd`. (4) Anders `null`.

`pinPositie`: `null` als de rechthoek breedte 0 en hoogte 0 heeft. Anders `left = rect.left + scroll.x + anchor.x * rect.width`, `top = rect.top + scroll.y + anchor.y * rect.height`.

`nummers`: per pagina oplopend op `createdAt`, bij gelijke tijd op `id`, vanaf 1, over alle notities van die pagina ongeacht status.

`filterNotes`: bij `bereik: "pagina"` alleen notities met `note.page === page`; filter op naam en status; gesorteerd op pagina (alfabetisch) en daarbinnen op `createdAt`.

`datumTekst`: `nl-NL`, tijdzone `Europe/Amsterdam`, vorm `4 dec 2026, 14:32`.

`openNotitiesAlsTekst`: alle notities met status `open`, gegroepeerd per pagina (pagina's alfabetisch, daarbinnen op `createdAt`), in precies deze vorm (nummers uit `nummers`, vervolgregels van een notitie met drie spaties ingesprongen, een lege regel tussen notities en tussen pagina's, de datum in de kop als `4 december 2026` in `nl-NL` en `Europe/Amsterdam`):

```text
Open notities testsite 2027.eclectik.co, 4 december 2026

/bmai
1. Olivier, 5 dec 2026, 09:10
   Bij <p>: "Run the workshop on screens"
   Notitie: Prijs noemen?

/glint-support
1. Marco, 4 dec 2026, 14:32
   Bij <h1>: "The results are in. That is when the hard part starts."
   Notitie: Korter, en noem Glint eerder.

2. Yarmilla, 4 dec 2026, 15:01
   Bij <img>: ""
   Notitie: Andere foto.
   Liefst met mensen erop.
```

Zonder open notities is de uitkomst `Geen open notities.`

- [ ] **Step 1: Schrijf de falende tests.** `toegang.test.ts`, `client.test.ts` en `lijst.test.ts` draaien in node, `plek.test.ts` begint met `// @vitest-environment jsdom`.

```ts
// toegang.test.ts
expect(codeUitHash("#review=abc123")).toBe("abc123");
expect(codeUitHash("#poster")).toBeNull();
expect(codeUitHash("#review=")).toBeNull();
expect(codeUitHash("#review=a b")).toBeNull();
expect(codeUitHash("")).toBeNull();
// startReviewToegang met een window-nep (vi.stubGlobal) waarvan localStorage.getItem en setItem gooien: geeft false en gooit niet
// startReviewToegang met hash "#review=abc" en een werkende opslag-nep: geeft true, CODE_KEY is "abc", history.replaceState is aangeroepen met een url zonder hash

// client.test.ts
// httpClient("c", fetchNep).list(): fetch aangeroepen met "/api/review-notes" en header "x-review-code": "c"; geeft body.notes terug
// httpClient create: methode POST, body { action: "create", note }
// status 401 -> ReviewError met soort "toegang"; 403 -> "niet_van_jou"; 404 -> "niet_gevonden"; 409 -> "vol"; 500 -> "storing"; fetch gooit -> "storing"
// lokaleClient met een Map-opslag: create geeft een notitie met status "open" en getrimde tekst; list geeft hem terug
// lokaleClient update text door een ander -> ReviewError "niet_van_jou"; remove door de schrijver -> list is leeg

// plek.test.ts (jsdom)
// document.body.innerHTML = '<main><section id="model"><div><h2>Kop <span id="s">een</span></h2><p>Eerste</p><p>Tweede <strong id="b">vet</strong></p></div></section><a href="/x" id="lnk"><svg><path id="pad"></path></svg></a><div data-review-ui><button id="eigen">x</button></div><div id="los">tekst</div></main>'
// kiesDoel(#s) is de h2; kiesDoel(#b) is de tweede p; kiesDoel(#pad) is de a; kiesDoel(#eigen) is null; kiesDoel(#los) is #los; kiesDoel(document.body) is null
// selectorVoor(tweede p) === "#model > div:nth-of-type(1) > p:nth-of-type(2)" en querySelector daarvan geeft dezelfde p
// selectorVoor van een element zonder voorouder met id begint met "body > "
// een id als ":r1:" wordt overgeslagen (dan nth-of-type)
// fragmentVan('<p>  Veel   witruimte\n hier </p>') === "Veel witruimte hier"; langer dan 160 tekens wordt 160 tekens
// fragmentVan('<img alt="Vrachtwagen">') === "Vrachtwagen"; fragmentVan('<input placeholder="Naam">') === "Naam"
// maakAnker met getBoundingClientRect-nep { left: 100, top: 200, width: 200, height: 50 } en klik (150, 225): x 0.25, y 0.5, tag "p"
// vindElement: ongewijzigd -> "exact"; p verplaatst naar een andere plek in de boom -> "verplaatst" en het juiste element; tekst gewijzigd op dezelfde plek -> "gewijzigd"; element weg -> null; anchor.selector "p:::" -> gooit niet
// pinPositie met rechthoek 0 x 0 -> null; met { left: 10, top: 20, width: 100, height: 40 }, anchor x 0.5 y 0.5, scroll { x: 0, y: 300 } -> { left: 60, top: 340 }

// lijst.test.ts
// nummers: twee pagina's, elk vanaf 1, op createdAt; een verwerkte notitie houdt zijn nummer
// filterNotes: bereik pagina geeft alleen die pagina; naam "Marco" alleen Marco; status "open" laat verwerkt weg; "alles" geeft alles
// datumTekst("2026-12-04T13:32:00.000Z") === "4 dec 2026, 14:32"
// openNotitiesAlsTekst met de drie notities uit het voorbeeld hierboven (plus een verwerkte die niet mee mag) === exact de tekst uit het voorbeeld
// openNotitiesAlsTekst([]) === "Geen open notities."
```

- [ ] **Step 2: Draai** `pnpm exec vitest run client/src/site2027/review`. Verwacht: FAIL, modules bestaan niet.
- [ ] **Step 3: Schrijf de vijf modules.**
- [ ] **Step 4: Draai** `pnpm exec vitest run client/src/site2027/review` en `pnpm check`. Verwacht: PASS, geen typefouten.
- [ ] **Step 5: Commit** `feat(review): toegang, opslagclients en plekbepaling in de browser`.

---

### Task 4: De laag op de pagina: balk, naam kiezen, plaatsen, bolletjes, notitiekaart

**Files:**
- Create in `client/src/site2027/review/`: `ReviewLayer.tsx` (default export), `useNotities.ts`, `useHerberekening.ts`, `NaamKiezer.tsx`, `NotitiePopup.tsx`, `NotitieKaart.tsx`, `Bolletjes.tsx`
- Modify: `client/src/App.tsx`

**Interfaces:**
- Consumes uit Task 1 en 3: alles uit `toegang.ts`, `naam.ts`, `client.ts`, `plek.ts`, `lijst.ts`, en `AUTHOR_COLORS`, `REVIEW_AUTHORS`, `MAX_TEXT` uit `@shared/reviewNotes`.
- Produces voor Task 5:

```ts
// useNotities.ts
export function useNotities(client: ReviewClient): {
  notes: ReviewNote[];
  geladen: boolean;
  fout: ReviewFout | null;       // fout bij het laden
  bijgewerkt: Date | null;       // tijdstip van de laatste geslaagde list()
  vernieuw(): Promise<void>;
  maak(note: NewNote): Promise<ReviewNote>;
  wijzig(input: { id: string; author: ReviewAuthor; text?: string; status?: ReviewStatus }): Promise<ReviewNote>;
  verwijder(input: { id: string; author: ReviewAuthor }): Promise<void>;
};
// ReviewLayer.tsx houdt deze state bij, Task 5 gebruikt ze:
//   naam: ReviewAuthor | null, filter: Filter (begint als STANDAARD_FILTER), focusId: string | null
```

`useNotities`: laadt bij het monteren; `maak`, `wijzig` en `verwijder` werken de lijst bij met het antwoord; herlaadt als het venster weer zichtbaar wordt of focus krijgt en de laatste geslaagde lading meer dan 30 seconden oud is.

`useHerberekening(): number`: een teller die omhoog gaat als de opmaak kan zijn veranderd: `resize` op window, een `ResizeObserver` op `#root`, een `MutationObserver` op `#root` (`childList`, `subtree`, `characterData`) met 100 ms uitstel, `load`, en `document.fonts.ready`. De laag zelf staat via `createPortal` in `document.body`, buiten `#root`, zodat eigen wijzigingen geen herberekening starten.

**App.tsx:** naast de bestaande lazy `Router2027`:

```tsx
import { startReviewToegang } from "@/site2027/review/toegang";
const ReviewLayer = lazy(() => import("@/site2027/review/ReviewLayer"));
// in App():
const [review] = useState(() => isSite2027() && startReviewToegang());
// in de JSX, na de router:
{review && (
  <Suspense fallback={null}>
    <ReviewLayer />
  </Suspense>
)}
```

**ReviewLayer:** `maakClient(leesCode()!)` eenmalig, `useNotities`, de huidige pagina uit `normalizePage(useLocation()[0])`, alles via `createPortal(..., document.body)`. Onderdelen:

1. **Balk** rechtsonder (`fixed bottom-4 right-4 z-[1000]`, wit, afgerond, schaduw, `font-brand text-ec-navy`): een knop met een stip in `AUTHOR_COLORS[naam]` en de naam (opent de naamkiezer), en de hoofdknop `Notitie plaatsen` (navy vlak, witte tekst). Task 5 zet hier de knop `Notities` bij.
2. **NaamKiezer:** dialoog (`role="dialog"`, `aria-modal`), kop `Wie ben je?`, drie knoppen `Marco`, `Yarmilla`, `Olivier` met hun kleurstip. Verschijnt vanzelf als er nog geen naam is en kan dan niet weg zonder keuze; bij wisselen staat er `Annuleer`. Keuze gaat naar `bewaarNaam`.
3. **Plaatsmodus** na `Notitie plaatsen`: `cursor: crosshair` op de pagina, een banner bovenaan in het midden met `Klik op de plek waar je iets wilt opmerken. Esc om te stoppen.` en de knop `Stoppen`. Een kader (`pointer-events: none`, 2 px rand in de kleur van de schrijver) volgt `kiesDoel` van het element onder de muis. Een `click`-listener op `document` in de capture-fase doet `preventDefault()` en `stopPropagation()`, bepaalt `kiesDoel(event.target)`, en opent bij een doel de popup met `maakAnker(doel, event, window.innerWidth)`; daarna is de plaatsmodus uit. Klikken binnen `[data-review-ui]` gaan gewoon door. Geeft `kiesDoel` `null` buiten de laag, dan blijft de plaatsmodus aan.
4. **NotitiePopup** (nieuw en aanpassen): 340 px breed, `fixed`, bij de klik en binnen het venster gehouden met 12 px marge; onder 640 px breedte een blad onderaan over de volle breedte. Inhoud: kop `Notitie van {naam}`; regel `Bij: "{snippet}"` (hoogstens twee regels; bij een leeg fragment `Bij: <{tag}>`); `textarea` met 4 rijen, focus bij openen, `maxLength={MAX_TEXT}`; knoppen `Annuleer` en `Bewaar`. `Bewaar` is uit bij lege tekst en tijdens het bewaren (dan staat er `Bewaren...`). Cmd of Ctrl met Enter bewaart, Esc annuleert. Fout `toegang`: `De reviewlink is niet meer geldig. Vraag Olivier om een nieuwe link.` Elke andere fout: `Bewaren is niet gelukt. Probeer het opnieuw.` De ingetypte tekst blijft dan staan.
5. **Bolletjes:** een laag `absolute left-0 top-0 z-[900]` in `document.body`. Voor elke notitie uit `filterNotes(notes, { ...filter, bereik: "pagina" }, pagina)`, plus de notitie met `focusId` als die op deze pagina staat: `vindElement(document.getElementById("root")!, anchor)` en `pinPositie(el, anchor, { x: scrollX, y: scrollY })`; opnieuw bij elke wijziging van `useHerberekening()`, van de pagina en van de notities. Een bolletje is een knop van 26 px, rond, in de kleur van de schrijver, 2 px witte rand, schaduw, het nummer uit `nummers` in wit en vet 12 px, gecentreerd op het punt, `aria-label="Notitie {nummer} van {naam}"`. Geen vondst of geen positie: geen bolletje. Het bolletje van `focusId` heeft een extra ring.
6. **NotitieKaart** bij een klik op een bolletje (zelfde plaatsing als de popup): `#{nummer}`, kleurstip en naam, `datumTekst(createdAt)`; het fragment als citaat; de tekst met `whitespace-pre-wrap`; bij staat `gewijzigd` de regel `De tekst op deze plek is sindsdien aangepast.`; knop `Verwerkt` (bij een verwerkte notitie `Weer openzetten`); voor de schrijver zelf ook `Aanpassen` (opent de popup met de tekst) en `Weghalen`, dat eerst vraagt `Weghalen? Dit kan niet terug.` met `Ja, weghalen` en `Nee`. Sluiten met het kruisje, Esc of een klik ernaast.

- [ ] **Step 1: Schrijf `useNotities.ts` en `useHerberekening.ts`.**
- [ ] **Step 2: Schrijf `NaamKiezer`, `NotitiePopup`, `NotitieKaart`, `Bolletjes` en `ReviewLayer`**, en pas `App.tsx` aan.
- [ ] **Step 3: Draai** `pnpm exec vitest run client/src/site2027 shared` en `pnpm check`. Verwacht: PASS, geen typefouten.
- [ ] **Step 4: Controleer in de dev-server.** Start hem zelf op een vrije poort: `VITE_SITE=2027 pnpm exec vite --port 5182 --strictPort` (5173 en 5174 zijn bezet door de previews). Open `http://localhost:5182/#review=dev` en loop na: de hash verdwijnt uit de adresbalk; de naamkiezer verschijnt; na een keuze staat de balk er; in de plaatsmodus navigeert een klik op een menulink niet en verstuurt een klik op de knop van het contactformulier niets; een notitie op een kop van `/glint-support` krijgt bolletje 1; na herladen staat hij er nog; `http://localhost:5182/` zonder ooit de link te openen (leeg localStorage, bijvoorbeeld een privevenster) toont geen balk. Stop de server daarna. Zet in het rapport wat je per punt zag. Kun je geen browser besturen, meld dat dan; de controller doet de controle.
- [ ] **Step 5: Commit** `feat(review): notitielaag op de testsite met bolletjes en notitiekaart`.

---

### Task 5: Paneel met lijst, filters, kopieren en naar de plek gaan

**Files:**
- Create: `client/src/site2027/review/Paneel.tsx`
- Modify: `client/src/site2027/review/ReviewLayer.tsx`

**Interfaces:**
- Consumes uit Task 3 en 4: `useNotities` (via `ReviewLayer`), `Filter`, `filterNotes`, `nummers`, `datumTekst`, `openNotitiesAlsTekst`, `vindElement`, `wisToegang`, `toast` uit `sonner`.
- Produces: niets voor latere taken.

**Balk:** links van `Notitie plaatsen` een knop `Notities` met tussen haakjes het aantal open notities op deze pagina, bijvoorbeeld `Notities (3)`. Hij opent en sluit het paneel.

**Paneel** (`fixed right-0 top-0 z-[1000] h-dvh w-full max-w-[400px]`, wit, schaduw, kolom met een scrollende lijst):
1. Kop `Notities` met het aantal getoonde notities en een kruisje.
2. Keuze `Deze pagina` of `Hele site`.
3. Keuze naam: `Iedereen`, `Marco`, `Yarmilla`, `Olivier`. Keuze status: `Open`, `Verwerkt`, `Alles`. Deze keuzes zijn het `filter` van `ReviewLayer`; de bolletjes volgen naam en status.
4. Lijst uit `filterNotes(notes, filter, pagina)`. Bij `Hele site` een tussenkop per pagina met het pad. Per notitie: het nummer in een rondje in de kleur van de schrijver, naam, `datumTekst`, het fragment als citaat op een regel, de tekst met `whitespace-pre-wrap`, en de knoppen `Ga naar plek`, `Verwerkt` of `Weer openzetten`, en voor de schrijver zelf `Aanpassen` en `Weghalen` (zelfde bevestiging als op de kaart). Voor notities van de huidige pagina waarvan `vindElement` `null` geeft: het label `plek niet gevonden`; bij staat `gewijzigd`: `tekst sindsdien aangepast`. Lege lijst: `Geen notities met deze filters.`
5. Voet: `Kopieer open notities` zet `openNotitiesAlsTekst(notes, new Date())` op het klembord (`navigator.clipboard.writeText`) en meldt `toast.success("Open notities gekopieerd")`, bij een fout `toast.error("Kopieren is niet gelukt")`. `Vernieuw` roept `vernieuw()` aan; eronder `Bijgewerkt om {uu:mm}`. `Naam wisselen` opent de naamkiezer. `Reviewmodus verlaten` vraagt `Reviewmodus verlaten? Met de reviewlink kom je weer terug.` met `Ja, verlaten` en `Nee`; ja doet `wisToegang()` en `window.location.reload()`.
6. Bij een laadfout (`fout` uit `useNotities`): bovenaan de lijst `Notities ophalen is niet gelukt.` met de knop `Opnieuw`; bij `toegang`: `De reviewlink is niet meer geldig. Vraag Olivier om een nieuwe link.`

**Ga naar plek:** staat de notitie op een andere pagina, navigeer dan met de setter van `useLocation()` naar `note.page`. Zet `focusId`. Zodra het bolletje van die notitie een positie heeft: het element met `scrollIntoView({ block: "center", behavior: "smooth" })` in beeld brengen en de kaart openen. Onder 768 px breedte sluit het paneel daarbij. Is er binnen 2 seconden na het navigeren geen vondst: `toast("De plek van deze notitie is niet meer te vinden.")` en `focusId` weer leeg.

- [ ] **Step 1: Schrijf `Paneel.tsx`** en verbind het in `ReviewLayer.tsx`.
- [ ] **Step 2: Draai** `pnpm exec vitest run client/src/site2027 shared` en `pnpm check`. Verwacht: PASS, geen typefouten.
- [ ] **Step 3: Controleer in de dev-server** (zelfde start als in Task 4, poort 5182, `#review=dev`): maak notities op twee pagina's onder twee namen; `Hele site` toont beide groepen; het naamfilter verbergt ook de bolletjes van de ander; `Verwerkt` haalt een notitie uit de lijst `Open`; `Ga naar plek` op een notitie van de andere pagina navigeert, scrolt en opent de kaart; `Kopieer open notities` geeft de tekst in de afgesproken vorm; `Reviewmodus verlaten` haalt de balk weg. Stop de server. Zet in het rapport wat je per punt zag, of meld dat je geen browser kon besturen.
- [ ] **Step 4: Commit** `feat(review): paneel met lijst, filters en kopieren van open notities`.

---

## Na de taken (controller)

1. Visuele controle in de preview `eclectik-site-2027` op 1440 en 375 px.
2. Pushen naar main, wachten op de deploy, en het endpoint live testen: zonder code 401, met code een notitie maken, lezen en weghalen.
3. De reviewlink voor Olivier in een lokaal bestand buiten git zetten.
