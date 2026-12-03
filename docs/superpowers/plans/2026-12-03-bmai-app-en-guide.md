# BMAI: workshopapp op /bmai en een eigen pagina voor de workshop guide

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** op de testsite (`2027.eclectik.co`) krijgt /bmai een sectie over de BMAI-workshopapp met echte schermafbeeldingen, en de knop "Get the workshop guide" gaat naar een eigen pagina `/bmai/workshop-guide` waar je de gids (PDF) downloadt.

**Architecture:** de schermafbeeldingen komen uit de echte app, lokaal gedraaid vanuit `/Users/olivierarnolds/BMAI folder` met het voorbeeld Kestrel Insurance uit de gids. Het bestaande endpoint `api/bmai-poster.ts` krijgt een optioneel veld `document` ("poster" of "guide"), zodat de gids hetzelfde formulier en dezelfde route naar CRM en mail gebruikt; zonder het veld blijft alles zoals nu (het formulier op www). Teksten staan als platte data in `.ts`-bestanden zodat node-tests ze kunnen controleren.

**Tech Stack:** React 19, wouter 3, Tailwind v4 met `ec-*`-tokens, Vite, vitest in node, Vercel-functies in `api/`, Playwright (WebKit) uit de BMAI-map voor de schermafbeeldingen.

**Spec:** geen apart ontwerpdocument. Bron zijn Oliviers verzoeken van 3 december 2026 ("knop workshop guide leidt nog naar canvas aanvraagpagina maar moet naar aparte workshop guidance pagina"; "ik wil dat je [de workshopapp] gebruikt om op de BMAI pagina daarover iets te vertellen (plus screenshotafbeeldingen)"; daarna "ga maar") en de keuzes die ik hem toen meldde: appsectie na "Three ways to start" met "Ask about early access" naar /contact, want de app is nog niet online; de gids op een eigen pagina met hetzelfde soort formulier en download als de poster; "Plan a workshop" naar /contact; schermafbeeldingen van de echte app met het voorbeeld uit de gids. Feiten over de app komen uit `/Users/olivierarnolds/BMAI folder/docs/superpowers/specs/2026-12-02-bmai-workshop-app-design.md`, feiten over de gids uit `BMAI workshop guide.pdf` in die map.

## Global Constraints

1. **www verandert niet.** Op `www.eclectik.co` en `localhost:5173` blijven router, pagina's, sitemap en redirects gelijk; `/bmai/workshop-guide` bestaat alleen in de nieuwe router. Het formulier op www (`client/src/pages/Bmai.tsx`) stuurt geen `document` en krijgt dus precies wat het nu krijgt: de poster-URL en het CRM-signaal `bmai_poster_download`.
2. **Pagina's in `client/src/pages/` niet wijzigen.**
3. **De BMAI-map is van een andere sessie.** In `/Users/olivierarnolds/BMAI folder` geen getrackte bestanden wijzigen en niets toevoegen behalve wat de app zelf lokaal schrijft (`.wrangler/state`, git-ignored). `git -C "/Users/olivierarnolds/BMAI folder" status --short` is na afloop gelijk aan ervoor (nu: ` M .gitignore`, ` M vite.config.ts`, `?? .claude/`, `?? "BMAI workshop guide.pdf"`). Niets aanmaken bij Cloudflare, GitHub, DNS of een maildienst; alles draait lokaal. Poort 5173 en 5174 zijn van de websitepreviews: gebruik voor de app poort 5181.
4. **Stijl van de BMAI-pagina** (voorbeeld: `client/src/site2027/pages/bmai/Sections.tsx`): secties `border-t-2 border-ec-navy py-[88px]`, kaarten en kaders `rounded-[18px] border-2 border-ec-navy`, harde schaduwen `shadow-[8px_8px_0_#ffc000]` of `shadow-[10px_10px_0_#19273d]`, h2 `font-black leading-[1.1] break-words` met `text-[34px] md:text-[44px]`, pillen `rounded-full px-3.5 py-1.5 text-[15px] font-black`. Pijlen in knoppen als `<span aria-hidden="true">→</span>`.
5. **Geen em dash (U+2014) of en dash (U+2013)** in tekst, code-commentaar of commitberichten.
6. **Links via `LINKS`**, afbeeldingen via `IMG` (`client/src/site2027/assets.ts`), meta via `SEO` en `PaginaMeta`. Tracking van knoppen alleen met `trackCTAClick(label, plek)` uit `client/src/lib/tracking.ts`.
7. **Geen prijzen** voor de app of de gids, en geen echte namen van personen of klanten in de schermafbeeldingen.
8. **Tests alleen in node** (geen jsdom). Draai `pnpm exec vitest run <bestanden>` en `pnpm check`. Geen `pnpm build`. Let op: `pnpm check` dekt `api/` niet; relatieve imports in `api/*.ts` hebben een `.js`-extensie.
9. **Visuele controle** in de preview `eclectik-site-2027` (poort 5174) op 1440 en 375 px: geen horizontale scroll, alle beelden geladen.
10. **Commit** in het Nederlands, `feat(site2027): ...` of `feat(api): ...`, afgesloten met `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Niet pushen.

## Review Focus

1. **Het formulier op www** stuurt geen `document`: het moet de poster-URL, het signaal `bmai_poster_download` en het mailonderwerp `BMAI poster download: ...` houden. Test in Task 3.
2. **Een onbekende `document`-waarde** (bijvoorbeeld `"slides"`) geeft 400 zonder CRM-signaal, mail of link. Test in Task 3.
3. **De gids vanaf de testhost** (`site: "2027"`, `document: "guide"`) gaat alleen naar de mail, met onderwerp `[2027 test] BMAI workshop guide download: ...`, en geeft de gids-URL terug. Test in Task 3.
4. **Telefoon (375 px):** de schermafbeeldingen in de appsectie lopen niet over de rand; de telefoonafbeelding die op desktop over de grote afbeelding valt, staat op mobiel eronder. Visuele controle in Task 2.
5. **Ankers tussen de pagina's:** "Get the workshop guide" op /bmai opent `/bmai/workshop-guide` bovenaan; de links op de gidspagina naar `/bmai#app` en `/bmai#poster` landen op die sectie (Shell2027 scrollt naar de hash). Visuele controle in Task 4.

---

### Task 1: Schermafbeeldingen van de BMAI-workshopapp

**Files:**
- Create: `client/public/images/site2027/bmai-app/begeleider.jpg`, `client/public/images/site2027/bmai-app/deelnemer.jpg`, `client/public/images/site2027/bmai-app/resultaat.jpg`
- Modify: `client/src/site2027/assets.ts`
- Scratch (niet in de repo): een Playwright-script in de scratchpad die de controller noemt

**Interfaces:**
- Produces: `IMG.bmaiAppBegeleider`, `IMG.bmaiAppDeelnemer`, `IMG.bmaiAppResultaat` met de drie paden hierboven (vanaf `/images/...`).

**Werkwijze:**
- Lees eerst in de BMAI-map `README.md`, `LEES-EERST.md`, de app-spec (zie Spec) en `tests/e2e/full-session.spec.ts`, `tests/e2e/prepare.ts` en `tests/e2e/global-setup.ts`: die laten zien hoe een sessie verloopt en welke selectors werken.
- Start de app vanuit de BMAI-map met `npx tsx tests/e2e/prepare.ts && npx vite --port 5181 --strictPort` (achtergrond), wacht op `http://localhost:5181/api/health`. Maak een lokale licentie met `npx tsx scripts/licence.ts create "Kestrel Insurance" --local`.
- Speel met een eigen Playwright-script (WebKit, de enige geïnstalleerde browser; `node_modules` van de BMAI-map via een symlink in de scratchmap) een sessie met één begeleider en vier tot zes deelnemers. Inhoud uit het voorbeeld Kestrel Insurance in de gids: `pdftotext -layout "BMAI workshop guide.pdf" -` en dan de delen "Running each step" en "The Kestrel canvas, filled in". Doel van de sessie: `By the end of the session we know whether the claims assistant is ready for a pilot and what is still missing.` Processtappen: `Report`, `Triage`, `Assess`, `Decide`, `Pay`, `Follow up`. Deelnemers heten naar hun rol (bijvoorbeeld `Claims handler`, `Team lead claims`, `IT architect`, `HR business partner`, `Customer service`), nooit naar een echt persoon. Notities komen uit de gids, bijvoorbeeld `My job goes from retyping to judging. Nobody showed me how.`
- Leg vast:
  - `begeleider.jpg`: het scherm van de begeleider nadat de notities van een schrijfronde zijn getoond, met notities in meerdere banden en stappen. Viewport 1440×900, deviceScaleFactor 1.5.
  - `deelnemer.jpg`: het schrijfscherm van een deelnemer met een notitie in het invoerveld. Viewport 390×844, deviceScaleFactor 2.
  - `resultaat.jpg`: het resultaatscherm aan het eind (eigenaren, acties, aannames, metingen) zo gevuld als de app toelaat. Viewport 1440×900, deviceScaleFactor 1.5.
- Zet PNG om met `sips -s format jpeg -s formatOptions 82 <in.png> --out <uit.jpg>`; elk bestand onder 450 KB (anders kwaliteit 75).
- Stop de dev-server en controleer Global Constraint 3.

- [ ] **Step 1:** Maak de drie beelden zoals hierboven en bekijk ze zelf (Read). Eisen: geen foutmelding, Vite-overlay, toast of lege staat in beeld; tekst leesbaar; geen echte namen; geen licentiecode in beeld.
- [ ] **Step 2:** Voeg de drie `IMG`-sleutels toe in `assets.ts` (bij de andere `site2027`-beelden, met een regel commentaar: schermen van de BMAI-workshopapp, lokaal gemaakt met het voorbeeld Kestrel Insurance uit de gids).
- [ ] **Step 3:** `pnpm exec vitest run client/src/site2027` en `pnpm check`, verwacht PASS.
- [ ] **Step 4: Commit** `feat(site2027): schermafbeeldingen van de BMAI-workshopapp`. Zet in het rapport het pad van het Playwright-script en welke stappen van de sessie het speelde, zodat de beelden later opnieuw te maken zijn.

---

### Task 2: Sectie over de workshopapp op /bmai

**Files:**
- Create: `client/src/site2027/pages/bmai/WorkshopApp.tsx`, `client/src/site2027/bmaiPagina.test.ts`
- Modify: `client/src/site2027/pages/bmai/data.ts`, `client/src/site2027/pages/Bmai2027.tsx`, `client/src/site2027/pages/bmai/Hero.tsx`, `client/src/site2027/links.ts`

**Interfaces:**
- Consumes: `IMG.bmaiAppBegeleider`, `IMG.bmaiAppDeelnemer`, `IMG.bmaiAppResultaat` (Task 1).
- Produces: `LINKS.planWorkshop = "/contact"`, `LINKS.bmaiApp = "/bmai#app"`, sectie `id="app"` op /bmai, en uit `data.ts` de export `WORKSHOP_APP`.

**Plaats:** direct na `<Starten />` in `Bmai2027.tsx`, vóór `<Zitplaatsen />`. Achtergrond `bg-ec-navy text-white` (tussen de witte en de lichtgele sectie). Bovenaan links de pil en kop, daaronder de grote begeleiderafbeelding in een kader (`rounded-[18px] border-2 border-ec-navy`, `shadow-[8px_8px_0_#ffc000]`) met de telefoonafbeelding rechtsonder er half overheen vanaf `lg` (breedte ca. 220 px, zelfde kader); onder `lg` staat de telefoon gecentreerd onder de grote afbeelding (max 260 px breed). Daaronder twee kolommen vanaf `lg`: links de vier punten, rechts de resultaatafbeelding in hetzelfde kader. Daaronder de knop en de regel ernaast. Alle `img` met `loading="lazy"`, `h-auto w-full` binnen hun kader.

**De tekst (`WORKSHOP_APP` in `data.ts`, letterlijk):**
- Pil (`bg-ec-yellow text-ec-navy`): `Coming soon · BMAI workshop app`
- h2: `Run the workshop on screens instead of sticky notes`
- Intro: `The BMAI workshop app takes the agenda from the workshop guide and runs it in the room. The facilitator puts the shared canvas on the big screen. Everyone else writes on their own laptop or phone, in silence, one idea per note.`
- Punten (h3 `text-[22px] font-black` plus tekst `text-ec-on-dark`):
  - `Silent writing rounds` / `Each step opens with a few minutes of silent writing, with questions for each role. Notes stay hidden until the facilitator shows them all at once.`
  - `Notes land where they belong` / `Every note appears in its band and step, in the colour of the writer's seat. Empty cells show up under Discuss first. The facilitator stacks duplicates and marks clashes.`
  - `A result you can act on` / `The session ends with an owner for each band, actions with owners and dates, the three riskiest assumptions and what to measure.`
  - `Only your team can read it` / `Notes are encrypted in the browser before they are sent. Eclectik cannot read your workshop.`
- Bijschrift onder de grote afbeelding (`text-sm text-ec-on-dark`): `Screens from the app, filled in with Kestrel Insurance, the fictional example in the workshop guide.`
- Alt-teksten: begeleider `The facilitator's screen: the BMAI canvas with the group's notes`; deelnemer `A participant writing a note on a phone`; resultaat `The result screen with owners, actions, assumptions and measures`.
- Knop (`bg-ec-yellow text-ec-navy`, zelfde vorm als de knop van kaart 03 in `Starten`): `Ask about early access` naar `LINKS.contact`, met `trackCTAClick("Ask about early access", "bmai")`.
- Regel naast de knop (`text-ec-on-dark`): `The app is not available yet. Ask us if you want to run your first workshop with it.`

**Herkoppelen:** "Plan a workshop" in `Hero.tsx` en de knop van kaart 03 in `STAPPEN` gaan naar `LINKS.planWorkshop`. Kaart 02 houdt `LINKS.workshopGuide` (Task 4 verandert die waarde).

- [ ] **Step 1: Schrijf de falende tests** in `client/src/site2027/bmaiPagina.test.ts`:
  - `LINKS.planWorkshop` is `"/contact"` en `LINKS.bmaiApp` is `"/bmai#app"`.
  - `STAPPEN[1].href` is `LINKS.workshopGuide`; `STAPPEN[2].href` is `LINKS.planWorkshop`.
  - De bron van `pages/bmai/Hero.tsx` (gelezen met `readFileSync(new URL("./pages/bmai/Hero.tsx", import.meta.url))`) bevat `LINKS.planWorkshop` en niet `LINKS.workshopGuide`.
  - `WORKSHOP_APP` heeft precies vier punten met de titels hierboven in die volgorde.
  - De drie `IMG.bmaiApp*`-paden bestaan onder `client/public/`.
  - `JSON.stringify(WORKSHOP_APP)` bevat geen U+2013, U+2014 of een `€`.
- [ ] **Step 2:** `pnpm exec vitest run client/src/site2027/bmaiPagina.test.ts`, verwacht FAIL.
- [ ] **Step 3:** Voeg de links en `WORKSHOP_APP` toe, bouw `WorkshopApp.tsx`, zet hem in `Bmai2027.tsx` en koppel de twee knoppen om.
- [ ] **Step 4:** `pnpm exec vitest run client/src/site2027` en `pnpm check`, verwacht PASS.
- [ ] **Step 5:** Visueel in `eclectik-site-2027` op `/bmai#app`, 1440 en 375 px: geen horizontale scroll, drie beelden geladen, telefoon over de grote afbeelding op 1440 en eronder op 375. "Plan a workshop" (hero en kaart 03) opent /contact.
- [ ] **Step 6: Commit** `feat(site2027): sectie over de BMAI-workshopapp op /bmai`

---

### Task 3: Download van de gids via het BMAI-endpoint

**Files:**
- Create: `client/public/downloads/bmai-workshop-guide-07a2847d.pdf` (kopie van `/Users/olivierarnolds/BMAI folder/BMAI workshop guide.pdf`, ongewijzigd)
- Modify: `api/bmai-poster.ts`, `api/bmai-poster.test.ts`, `client/src/site2027/bmaiForm.ts`, `client/src/site2027/bmaiForm.test.ts`, `client/src/site2027/pages/bmai/PosterForm.tsx`, `client/src/lib/tracking.ts`

**Interfaces:**
- Produces:
  - In `api/bmai-poster.ts`: `export const GUIDE_URL = "/downloads/bmai-workshop-guide-07a2847d.pdf"`; `BodySchema` krijgt `document: z.enum(["poster", "guide"]).optional().default("poster")`.
  - In `bmaiForm.ts`: `export type BmaiDocument = "poster" | "guide"`; `PosterBody = PosterVelden & { site?: "2027"; document?: "guide" }`; `bouwPosterBody(v: PosterVelden, opTesthost: boolean, document: BmaiDocument = "poster"): PosterBody`. Alleen bij `"guide"` komt `document: "guide"` in de body; de posterbody blijft byte voor byte gelijk.
  - `PosterForm({ document = "poster" }: { document?: BmaiDocument })`.
  - In `client/src/lib/tracking.ts`: `trackBmaiGuideDownload()`, gelijk aan `trackBmaiPosterDownload()` maar met event `bmai_guide_download`.

**Per document** (één tabel in het endpoint en één in het formulier, geen losse if-takken door de code):

| | poster (standaard) | guide |
|---|---|---|
| URL | `POSTER_URL` | `GUIDE_URL` |
| CRM-event | `bmai_poster_download` | `bmai_guide_download` |
| Naam in mail | `BMAI poster` | `BMAI workshop guide` |
| Mailonderwerp | `BMAI poster download: <naam>, <bedrijf>` | `BMAI workshop guide download: <naam>, <bedrijf>` |
| Kop in mail | `BMAI poster downloaded` | `BMAI workshop guide downloaded` |
| Knop en aria-label formulier | `Download the canvas` | `Download the guide` |
| Bestandsnaam download | `BMAI Model A3 Poster.pdf` | `BMAI Workshop Guide.pdf` |
| Tracking | `trackBmaiPosterDownload()` | `trackBmaiGuideDownload()` |

De payload naar het CRM houdt verder dezelfde velden (`source`, `event`, `email`, `name`, `company`, `consentMarketing`, `workshop`, `src`). Werk het kopcommentaar van `api/bmai-poster.ts` bij: het endpoint levert ook de gids, met een eigen signaal en een eigen URL achter dezelfde grendel. Het vinkje "I would also like to talk about a BMAI workshop." blijft op beide formulieren.

- [ ] **Step 1: Schrijf de falende tests.** In `api/bmai-poster.test.ts`:
  - `document: "guide"` geeft 200 met `{ ok: true, url: GUIDE_URL }`.
  - Het CRM-signaal voor de gids is precies het bestaande verwachte object met `event: "bmai_guide_download"`.
  - Mailonderwerp gids: `BMAI workshop guide download: Marco de Vries, Acme BV`; de html bevat `BMAI workshop guide downloaded`.
  - Testhost plus gids (`site: "2027"`, `document: "guide"`): geen fetch naar het CRM, onderwerp `[2027 test] BMAI workshop guide download: Marco de Vries, Acme BV`, url `GUIDE_URL`.
  - `document: "slides"` geeft 400, geen fetch, geen mail, geen `url`.
  - `document: "poster"` expliciet geeft hetzelfde als zonder veld (url `POSTER_URL`, event `bmai_poster_download`).
  - `GUIDE_URL` matcht `/^\/downloads\/.+\.pdf$/` en bestaat onder `client/public`, en verschilt van `POSTER_URL`.
  In `client/src/site2027/bmaiForm.test.ts`:
  - `bouwPosterBody(geldig, false)` heeft geen sleutel `document`; `bouwPosterBody(geldig, true, "guide")` is `{ ...velden, site: "2027", document: "guide" }`; `bouwPosterBody(geldig, false, "poster")` heeft geen `document`.
- [ ] **Step 2:** `pnpm exec vitest run api/bmai-poster.test.ts client/src/site2027/bmaiForm.test.ts`, verwacht FAIL.
- [ ] **Step 3:** Kopieer de PDF en bouw de wijzigingen hierboven.
- [ ] **Step 4:** `pnpm exec vitest run api client/src/site2027` en `pnpm check`, verwacht PASS. Controleer met `git diff --stat` dat `client/src/pages/` en de bestaande tests ongewijzigd slagen.
- [ ] **Step 5: Commit** `feat(api): BMAI-endpoint levert ook de workshop guide`

---

### Task 4: Pagina /bmai/workshop-guide

**Files:**
- Create: `client/src/site2027/bmaiGuide.ts`, `client/src/site2027/bmaiGuide.test.ts`, `client/src/site2027/pages/BmaiGuide2027.tsx`, `client/public/images/site2027/bmai-guide-cover.jpg`
- Modify: `client/src/site2027/links.ts`, `routes.ts`, `Router2027.tsx`, `seo.ts`, `assets.ts`, `docs/superpowers/plans/2026-12-02-site-2027-overstap.md` (Task 13 Step 4: `/bmai/workshop-guide` naar sitemap en llms.txt, net als `/customers`)

**Interfaces:**
- Consumes: `PosterForm({ document: "guide" })` (Task 3), `LINKS.planWorkshop`, `LINKS.bmaiApp` (Task 2), `LINKS.bmaiPoster`.
- Produces: `LINKS.workshopGuide = "/bmai/workshop-guide"` (vervangt `"/bmai#poster"` en het commentaar "Voorlopig"), route `/bmai/workshop-guide` in `SITE2027_SHARED_ROUTES` met `BmaiGuide2027` in de `SHARED`-tabel, `SEO.bmaiGuide`, `IMG.bmaiGuideCover`, en uit `bmaiGuide.ts` de export `BMAI_GUIDE`.

**Schil:** `Shell2027 page="standaard"`. Niet `page="bmai"`: die navigatie bestaat uit ankers (`#model`, `#start`, `#seats`, `#poster`) die op deze pagina nergens heen wijzen. De inhoud gebruikt wel de BMAI-stijl (Global Constraint 4).

**Omslag:** `pdftoppm -f 1 -l 1 -r 110 -jpeg -jpegopt quality=85 "/Users/olivierarnolds/BMAI folder/BMAI workshop guide.pdf" <scratch>/cover` en het resultaat kopiëren naar `client/public/images/site2027/bmai-guide-cover.jpg`. Alt: `Cover of the BMAI workshop guide`.

**Opbouw en tekst (`BMAI_GUIDE`, letterlijk):**
1. `PageIntro` (titel `text-[clamp(38px,5.6vw,72px)]`)
   - Eyebrow: `BMAI workshop guide · free download`
   - h1: `Run your own BMAI workshop`
   - Alinea: `A practical guide for the person who runs a BMAI workshop with colleagues. It covers the preparation, an agenda with timings, what to ask the group at each part of the canvas and what to do afterwards. One fictional example, Kestrel Insurance, runs through it.`
   - Feitenregel (`font-bold`): `21 pages · PDF · English`
   - Navy `Pill` `Download the guide` naar `#download`
2. Sectie wit (`border-t-2 border-ec-navy bg-white py-[88px]`): vanaf `lg` twee kolommen `lg:grid-cols-[minmax(0,380px)_1fr]`. Links de omslag in een kader (`rounded-[18px] border-2 border-ec-navy shadow-[10px_10px_0_#19273d]`, `overflow-hidden`), op mobiel max 320 px breed en gecentreerd. Rechts h2 `What's inside` en vier blokken (h3 `text-[22px] font-black`, tekst `text-[17px] leading-[1.6] text-ec-body`):
   - `Preparing the workshop` / `Decide what the session is for, pick one use case, invite the people who hold the pieces and get the room ready. Includes the short note to send a week ahead.`
   - `The agenda` / `Three and a half hours with one break, with timings, what the group does in each step and what is on the wall afterwards. Every step follows the same five moves.`
   - `Running each step` / `What to explain and which questions to ask at each part of the canvas, worked through with the Kestrel Insurance example.`
   - `After the workshop` / `The write-up, owners and dates for the riskiest assumptions, and a baseline for every leading indicator. Plus shorter and longer formats, and what to do when the group gets stuck.`
3. Sectie `id="download"` (`overflow-x-clip border-t-2 border-ec-navy bg-ec-yellow py-[88px]`), zelfde opbouw als de postersectie in `Bmai2027.tsx`: links h2 `Download the guide.` (`text-[40px] md:text-[52px] font-black`), alinea `Leave your details and the download starts right away.` en de handgeschreven regel (`HANDWRITTEN`, `-rotate-2`) `Rather run it with us? Tick the workshop box.`; rechts `<PosterForm document="guide" />`.
4. Afsluiter (`bg-ec-sky py-20`, zoals op /customers): h2 `More from BMAI`, daaronder drie links als navy `Pill`s (`size="lg"`, `trackCTAClick(label, "bmai-guide")`): `Get the canvas` naar `LINKS.bmaiPoster`, `See the workshop app` naar `LINKS.bmaiApp`, `Plan a workshop with us` naar `LINKS.planWorkshop`.

**Meta:** `SEO.bmaiGuide`: pad `/bmai/workshop-guide`, titel `BMAI workshop guide | Eclectik`, omschrijving `A practical guide for the person who runs a BMAI workshop with colleagues: preparation, agenda, questions per part of the canvas and what to do afterwards.`

- [ ] **Step 1: Schrijf de falende tests** in `client/src/site2027/bmaiGuide.test.ts`:
  - `LINKS.workshopGuide` is `"/bmai/workshop-guide"` en staat in `SITE2027_SHARED_ROUTES`.
  - `SEO.bmaiGuide.pad` is `LINKS.workshopGuide`.
  - `BMAI_GUIDE.inhoud.map(b => b.titel)` is `["Preparing the workshop", "The agenda", "Running each step", "After the workshop"]`.
  - `IMG.bmaiGuideCover` bestaat onder `client/public/`.
  - `JSON.stringify(BMAI_GUIDE)` bevat geen U+2013, U+2014 of `€`.
  - De bron van `pages/BmaiGuide2027.tsx` bevat `document="guide"` en `page="standaard"`.
  (`seo.test.ts` en `links.test.ts` dekken daarna vanzelf de nieuwe sleutels.)
- [ ] **Step 2:** `pnpm exec vitest run client/src/site2027/bmaiGuide.test.ts`, verwacht FAIL.
- [ ] **Step 3:** Maak de omslag, vul `bmaiGuide.ts`, bouw de pagina en voeg link, route, koppeling, SEO en `IMG`-sleutel toe. Werk de regel in het overstapplan bij.
- [ ] **Step 4:** `pnpm exec vitest run client/src/site2027 api` en `pnpm check`, verwacht PASS.
- [ ] **Step 5:** Visueel in `eclectik-site-2027` op 1440 en 375 px: `/bmai/workshop-guide` zonder horizontale scroll en met de omslag geladen; "Get the workshop guide" op /bmai opent deze pagina bovenaan; `See the workshop app` landt op de appsectie en `Get the canvas` op de postersectie van /bmai. Verstuur het formulier niet (dat stuurt een echte mail). Op poort 5173 (`eclectik-site-dev`): `/bmai/workshop-guide` geeft de bestaande 404.
- [ ] **Step 6: Commit** `feat(site2027): pagina voor de BMAI workshop guide`
