# /customers op de nieuwe site: implementatieplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** een pagina `/customers` op de nieuwe site (testhost `2027.eclectik.co`) met de Warburtons-case, een anonieme Copilot-case en negen klantlogo's, in de stijl van B.

**Architecture:** de tekst staat als platte data in `client/src/site2027/customers.ts`, zodat een node-test hem kan controleren; de pagina `Customers2027.tsx` rendert die data in de schil `standaard`. De Warburtons-tekst is de goedgekeurde case en komt letterlijk uit `client/src/pages/GlintValue.tsx`; een test bewaakt dat.

**Tech Stack:** React 19, wouter 3, Tailwind v4 met `ec-*`-tokens, Vite, vitest in node.

**Spec:** `docs/superpowers/specs/2026-12-01-site-2027-overstap-design.md` (open punten 2 en 7, besloten op 3 december 2026) en de tekst die Olivier op 3 december 2026 goedkeurde; die staat letterlijk in Task 1 hieronder. Besluiten: Warburtons-case met vrachtwagenfoto openbaar, Copilot-case anoniem, de negen logo's van de oude homepagebalk. Gebruik niet: de case studies over SACE, AKKODiS, Sage en Microsoft, en de overige logo's in `client/public/images/clients/`.

## Global Constraints

1. **www verandert niet.** Op `www.eclectik.co` en `localhost:5173` blijven router, header, footer, sitemap en redirects gelijk. `/customers` bestaat alleen in de nieuwe router. Niet in `sitemap.xml` of `llms.txt`; dat gebeurt op de overstapdag.
2. **Pagina's in `client/src/pages/` niet wijzigen**, ook `GlintValue.tsx` niet.
3. **Stijl van B** met de bouwstenen uit `client/src/site2027/components/ui.tsx` (`PageIntro`, `Container`, `Eyebrow`, `Pill`, `SmartLink`) en de maatvoering van de omgezette pagina's (voorbeeld: `client/src/site2027/pages/PlatformServices2027.tsx`): secties `py-[88px]`, kaarten `rounded-xl`, h2 `text-[28px] md:text-[42px] break-words font-extrabold`, afsluitband `bg-ec-sky py-20` met een navy `Pill`. Pijlen in knoppen als `<span aria-hidden="true">→</span>`.
4. **Geen em dash (U+2014) of en dash (U+2013)** in tekst, code-commentaar of commitberichten.
5. **Links via `LINKS`**, afbeeldingen via `IMG` (`client/src/site2027/assets.ts`), meta via `SEO` en `PaginaMeta`.
6. **Tests alleen in node** (geen jsdom). Draai `pnpm exec vitest run <bestanden>` en `pnpm check`. Geen `pnpm build`.
7. **Visuele controle** in de preview `eclectik-site-2027` (poort 5174) op 1440 en 375 px: geen horizontale scroll, de `h1` begint onder de header.
8. **Commit** in het Nederlands, `feat(site2027): ...`, afgesloten met `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Niet pushen.
9. **Tracking** alleen met `trackCTAClick(label, "customers")` uit `client/src/lib/tracking.ts`.

## Review Focus

1. **De goedgekeurde Warburtons-tekst wijkt af van wat Warburtons goedkeurde** (een woord, een cijfer, een citaat). Test in Task 1: elke Warburtons-tekst in `customers.ts` staat letterlijk in `GlintValue.tsx`.
2. **Telefoon (375 px):** de cijferrij, de tabel "From insight to action" en het logoraster lopen niet over de rand; de lange koppen breken af. Visuele controle in Task 1.
3. **Een kapotte logo- of fotolink** geeft een leeg vak. Test in Task 1: elk pad in `IMG` dat de pagina gebruikt bestaat in `client/public/`.
4. **www `/customers` vóór de overstap** toont de bestaande 404 van www, en de www-footer heeft geen Customers-link. Controle op poort 5173 in Task 1.
5. **Iemand verwacht Customers in de header.** Bewust niet: alleen in de footer, kolom Company, direct na "About us". Test in Task 1 (`navigation.test.ts`).

---

### Task 1: /customers

**Files:**
- Create: `client/src/site2027/customers.ts`, `client/src/site2027/customers.test.ts`, `client/src/site2027/pages/Customers2027.tsx`, `client/public/images/site2027/warburtons-truck.jpg` (kopie van `/Users/olivierarnolds/Desktop/eclectik-website/website_content/Warburtons_Truck.jpeg`, ongewijzigd)
- Modify: `client/src/site2027/links.ts`, `routes.ts`, `Router2027.tsx`, `seo.ts`, `navigation.ts`, `navigation.test.ts`, `assets.ts`

**Interfaces:**
- Consumes: `PageIntro({ eyebrow?, title, children?, titleClassName? })`, `Shell2027 page="standaard"`, `PaginaMeta pagina="customers"`.
- Produces: `LINKS.customers = "/customers"`, `SEO.customers`, `IMG.warburtonsTruck` en negen `IMG`-sleutels voor de logo's, en uit `customers.ts`: `WARBURTONS`, `COPILOT`, `KLANTLOGOS`, `CUSTOMERS_INTRO`, `CUSTOMERS_AFSLUITER`.

**De tekst (goedgekeurd, letterlijk overnemen):**

Intro
- Eyebrow: `Customers`
- h1: `What our customers measured, and what they did next.`
- Alinea: `Two pieces of work with two different questions. Warburtons wanted to know which few things to act on after an employee survey. A Fortune Global 500 staffing company wanted to know whether Microsoft 365 Copilot was making a measurable difference, and for whom.`

Warburtons (sectie wit). Alles behalve de eyebrow komt letterlijk uit `client/src/pages/GlintValue.tsx`, regels 147 tot 182 en 425 tot 556:
- Eyebrow (nieuw): `Viva Glint · Customer Success & People Science`
- h2: de kop van het blok (`How Warburtons turned focused listening into visible action`)
- Profielregel: de vijf delen van `glv-casemeta`, gescheiden door ` · `
- Logo `/images/clients/warburtons.png`, alt `Warburtons`
- `CASE_FIGURES` (drie cijfers met onderschrift)
- De drie alinea's van `glv-story` en de drie pijlers (`Communication`, `Empowerment & Growth`, `Career Development & Care`)
- Foto `IMG.warburtonsTruck`, alt `A Warburtons delivery lorry on a town street`, `rounded-xl`, `loading="lazy"`
- Het citaat met de toeschrijving in drie regels (Stephen Friel, functie, Warburtons)
- Eyebrow `From insight to action`, kolomkoppen `What the data said`, `What Warburtons did`, `What changed`, en de drie rijen van `CASE_CHAIN`. Op mobiel krijgt elke cel zijn kolomkop als label, zoals op /glint.
- Het tweede citaat (`glv-casequote`), zonder toeschrijving
- Knop `Ask for the full Warburtons case` naar `LINKS.contact`

Copilot (sectie `bg-ec-cream`)
- Eyebrow: `Microsoft 365 Copilot · Independent impact analysis`
- h2: `Where Copilot's value landed in a recruitment business`
- Profielregel: `Staffing and recruitment · North America · Fortune Global 500 · client not named`
- Cijfers: `$250 to $300` / `positive impact per full-time employee per month`; `~200` / `individual contributors in the analysis`; `3 to 4 months` / `observation period`
- Alinea 1: `In late 2024 a Fortune Global 500 staffing company rolled out Microsoft 365 Copilot in its North American recruitment solutions business. It had four goals: grow and stay ahead of competitors, deliver faster and at a higher standard, make people more productive and responsive, and improve the quality of its data.`
- Alinea 2: `The company asked us for an independent analysis. We followed about 200 people in individual contributor roles for three to four months and measured what active use of Copilot changed in their work.`
- Alinea 3: `Copilot produced between $250 and $300 of positive impact per full-time employee per month. The effect was largest among lower performers and people who had joined recently. Active users held more candidate interviews and rated more candidates, built stronger networks outside the company, and contributed more to the financial result.`
- h3: `What we advised`, met drie punten:
  - `Aim adoption first at specific mid-tier performers who show the profile of early adopters. That gives the largest financial impact.`
  - `Keep measuring impact during the rollout, using leading indicators.`
  - `Select the next cohorts with the same precision, to speed up adoption across the rollout.`
- Tekstlink: `How we measure this: Prove it` plus pijl, naar `LINKS.proveIt`

Logo's (sectie wit)
- h2: `Organisations we are proud to work with`
- In deze volgorde, bestanden in `client/public/images/clients/`: Alex Lee (`alex-lee.png`), EFTA (`EFTA.png`), IMC (`imc.png`), Almirall (`Almirall.png`), TD Industries (`TDIndustries.png`), Warburtons (`warburtons.png`), Westfalen (`westfalen.png`), Breitling (`breitling.png`, zoals op de oude homepage iets groter geschaald), Pepkor (`Pepkor.png`). Alt is de naam. Grijs en gedempt, allemaal even groot vak, geen links.

Afsluiter (`bg-ec-sky`)
- h2: `What would you want to know about your own programme?`
- Navy `Pill`: `Talk to us` naar `LINKS.contact`

Meta
- `SEO.customers`: pad `/customers`, titel `Customers | Eclectik`, omschrijving `How Warburtons and a Fortune Global 500 staffing company used independent evidence on Viva Glint and Microsoft 365 Copilot.`

- [ ] **Step 1: Schrijf de falende tests** in `client/src/site2027/customers.test.ts`:
  - `it.each(<alle Warburtons-teksten behalve de nieuwe eyebrow>)("Warburtons: %s staat letterlijk op /glint")`: lees `GlintValue.tsx` via `new URL("../pages/GlintValue.tsx", import.meta.url)`, decodeer `&ldquo;`, `&rdquo;`, `&rsquo;`, `&amp;` en `&middot;`, voeg witruimte samen tot één spatie, en verwacht dat de (op dezelfde manier samengevoegde) tekst erin voorkomt. Dekt kop, profieldelen, cijfers en onderschriften, alinea's, pijlers, citaten, toeschrijving, kolomkoppen, rijen en knoptekst.
  - `KLANTLOGOS.map(l => l.naam)` is precies `["Alex Lee", "EFTA", "IMC", "Almirall", "TD Industries", "Warburtons", "Westfalen", "Breitling", "Pepkor"]`.
  - Elk logo-pad, het Warburtons-logo en `IMG.warburtonsTruck` bestaan onder `client/public/`.
  - `JSON.stringify` van alle data in `customers.ts` bevat geen U+2013 of U+2014.
  - In `navigation.test.ts`: `FOOTER_COLUMNS.company.map(l => l.label)` is `["About us", "Customers", "Sectors", "Careers", "Contact"]`, en geen item in `HOOFDNAVIGATIE` heeft `href` `LINKS.customers`.
- [ ] **Step 2:** `pnpm exec vitest run client/src/site2027/customers.test.ts client/src/site2027/navigation.test.ts`, verwacht FAIL (module of link ontbreekt).
- [ ] **Step 3:** Kopieer de foto, vul `customers.ts`, voeg `LINKS.customers`, de route `/customers` in `SITE2027_SHARED_ROUTES`, de koppeling in `Router2027.tsx`, `SEO.customers`, de `IMG`-sleutels en de footerlink toe, en bouw `Customers2027.tsx` uit die data.
- [ ] **Step 4:** `pnpm exec vitest run client/src/site2027` en `pnpm check`, verwacht PASS.
- [ ] **Step 5:** Visueel in `eclectik-site-2027` op 1440 en 375 px: `/customers` zonder horizontale scroll, alle beelden geladen, footerlink werkt. Op poort 5173 (`eclectik-site-dev`): `/customers` geeft de bestaande 404 en de footer is ongewijzigd.
- [ ] **Step 6: Commit** `feat(site2027): pagina Customers met Warburtons, Copilot en klantlogo's`
