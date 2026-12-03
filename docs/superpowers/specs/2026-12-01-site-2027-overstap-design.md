# Overstap naar de nieuwe site (ontwerp B)

Opgesteld op 1 december 2026 voor Olivier Arnolds (CMO). Status: concept, ter goedkeuring.

## Waarom

Ontwerp B staat sinds 30 november 2026 als testsite op `2027.eclectik.co` (zie `docs/design-b/HANDOVER.md` en `docs/superpowers/plans/2026-11-30-site-2027.md`). Olivier wil dat die versie wordt afgebouwd tot ze de huidige site op `www.eclectik.co` kan vervangen. De nieuwe site draait om drie tracks (Measure it, Steer it, Prove it) en BMAI. De huidige site heeft een andere navigatie (Consulting, BMAI, HR Services) en een reeks pagina's die in B geen plek hebben.

## Doelen

- Elke pagina die blijft, heeft de header en footer van B en werkt op desktop (1440 px) en mobiel (375 px).
- Pagina's die opgaan in een track of verdwijnen, verwijzen met een 301 door, zodat bestaande links en zoekresultaten blijven werken.
- Op de overstapdag gaat www in één keer over. Tot die dag verandert www niet.
- Na de overstap werken tracking, sitemap, canonicals en de mail- en campagnelinks zoals nu.

## Geen doelen

- BMAI-verkoop met Stripe. Dat is project 2 (de vijf BMAI-stappen, waarvan twee betaald). Dit project raakt de BMAI-pagina alleen voor zover de overstap dat vraagt.
- Het Aptos-lettertype. Koppen blijven afgesteld op Figtree tot de licentie er is.
- Nieuwe teksten schrijven die Olivier niet heeft gevraagd. Waar tekst nodig is, levert Olivier die aan of keurt hij een voorstel goed.

## Wat niet mag gebeuren

- www met twee stijlen of twee navigaties door elkaar.
- Dode inkomende links. In het bijzonder: `/workvivo` (link in de partnerdirectory van Workvivo), `/glint` (LinkedIn-campagnes en mails), `/microsoft` (mails aan Microsoft-sellers), `eclectik.co/bmai` (staat op de geprinte poster) en `/events/zurich-2027` (uitnodigingen).
- Tracking die op de productiehost wegvalt, of tracking die op de testhost aangaat.
- Partnerlogo's of partnernamen op een geïndexeerde host zonder goedkeuring van Microsoft en PwC.
- Een BMAI-posterformulier op www dat inzendingen niet in het CRM zet.

## Randvoorwaarden

- Zelfde repo en Vercel-project. Kleine wijzigingen gaan rechtstreeks naar `main`.
- `api/` is kale ESM: relatieve imports met `.js`, en elk bestand zonder underscore is een publiek endpoint.
- Testen draaien alleen in node. Suites met jsdom blijven op deze machine hangen.
- Geen em dashes of en dashes in tekst of code-commentaar.
- De testhost blijft `noindex` en zonder tracking, tot hij na de overstap wordt opgeheven.

## Aanpak

Overwogen:

- **A. In één keer.** Alles afmaken op de testsite, laten testen door Yarmilla en Marco, dan www op één moment omzetten.
- **B. Per pagina.** Elke pagina naar www zodra hij klaar is. Sneller iets live, maar www heeft wekenlang twee stijlen en de nieuwe navigatie wijst naar pagina's die nog niet over zijn.
- **C. Overstap na de kern.** Omzetten zodra de schil en de belangrijkste pagina's af zijn, de rest daarna. Eerder live, maar enkele pagina's zien er een tijd half af uit.

**Gekozen: A** (Olivier, 1 december 2026). Volgorde van het werk: eerst de gedeelde schil, zodat de hele site op 2027 steeds als geheel te bekijken is.

## Planning

De overstap gebeurt in de loop van december 2026 (Olivier, 2 december 2026). Daaruit volgt:

- De overstap valt vóór het event in Zürich op 28 januari 2027. De Zürich-pagina en de Zürich-knop in de header gaan dus mee naar de nieuwe site.
- De overstap valt vóór project 2. De BMAI-pagina gaat live met de drie kaarten van B en de tussenoplossing uit pakket 7.
- De huidige www hoeft na 28 januari niet meer aangepast te worden; dan draait daar al de nieuwe site.

## Wat de overstap tegenhoudt

Alleen deze twee punten. Zonder deze gaat www niet over:

1. **Partnerlogo's en partnernamen** van Microsoft en PwC: goedgekeurd, of op www verborgen via `voorlopig.ts`.
2. **BMAI-posterformulier op www** zet downloads in het CRM (pakket 7).

Al het andere gaat live met een tussenoplossing als de inhoud nog niet klaar is. Olivier maakt of past de inhoud van specifieke pagina's aan met collega's; wat binnenkomt voor de overstap, gaat mee, de rest volgt daarna.

| Punt | Tussenoplossing als het niet op tijd is |
|---|---|
| `/customers` | Nog niet live: geen route, geen link, niet in de sitemap |
| `/platform-services` | Live met de huidige tekst van `/hrtechservices` in de nieuwe stijl |
| `/glint-support` ingekort | Live met de huidige tekst in de nieuwe stijl |
| `/about` | Live met de huidige tekst in de nieuwe stijl |
| `/careers` | Blijft zoals hij is, in de nieuwe schil |
| Methodeteksten op Prove it | Gaan live zoals ze er staan, tenzij Manish en Eric ze voor die tijd aanpassen |
| Amsterdam-inschrijvingen | Blijft bereikbaar zoals nu tot Olivier besluit |

## De stijl van B voor pagina's zonder ontwerp

B heeft vijf pagina's ontworpen. De overige pagina's krijgen een nieuw jasje: dezelfde inhoud en indeling, met de typografie, kleuren, knoppen, kaarten en ruimtes van B (de bouwstenen in `client/src/site2027/components/ui.tsx`). Geen herontwerp per pagina. Uitzondering is `/glint-support`, die korter wordt zodra de nieuwe tekst er is. Olivier bekijkt elke pagina op de testsite; het volgende werk wacht daar niet op.

## Besluiten per pagina

Status: **besloten** door Olivier, **voorstel** (Olivier heeft niet bezwaard, geldt als besloten tenzij hij het terugdraait) of **open**.

| Pagina | Wordt | Status |
|---|---|---|
| `/` | Homepage B met de video van www | Besloten, klaar |
| `/measure-it`, `/steer-it`, `/prove-it` | Pagina's van B | Klaar |
| `/bmai` | BMAI van B vervangt de huidige pagina | Besloten. Nieuwe knoppen en verkoop in project 2 |
| `/platform-services` | Nieuwe pagina, opvolger van `/hrtechservices` | Besloten. Inhoud: zie open punten |
| `/customers` | Nieuwe pagina met Warburtons, een anonieme Copilot-case en negen klantlogo's | Besloten. Inhoud goedgekeurd op 3 december 2026, zie `docs/superpowers/plans/2026-12-03-customers.md` |
| `/glint-support` | Blijft, met veel minder tekst | Besloten. Ingekorte tekst eerst ter goedkeuring |
| `/workvivo` | Blijft, nieuwe stijl | Besloten |
| `/contact` | Blijft, nieuwe stijl. Meta-omschrijving belooft nog een nieuwsbrief: aanpassen | Voorstel |
| `/about` | Blijft. Tot Olivier de inhoud heeft nagelopen alleen de nieuwe schil | Besloten |
| `/sectors` | Blijft, nieuwe stijl | Voorstel |
| `/careers` | Houden en herschrijven, of weg | Open |
| `/events/zurich-2027` | Blijft tot en met 28 januari 2027, in de nieuwe schil. De Zürich-knop in de header verdwijnt na 28 januari vanzelf (datum in de code). Op 29 januari komt er een 301 naar `/prove-it` | Besloten |
| `/privacy-policy`, `/terms-of-service`, `/cookie-settings` | Alleen de nieuwe schil, tekst blijft | Voorstel |
| 404 | Nieuwe stijl | Voorstel |
| `/scorecard` | Inactief: nergens gelinkt, 301 naar `/`. Code blijft | Besloten |
| `/benchmark` | Inactief: nergens gelinkt, 301 naar `/prove-it`. Code blijft | Besloten |
| `/hrtechservices` | 301 naar `/platform-services` | Besloten |
| `/consulting` | 301 naar `/prove-it` | Voorstel |
| `/proof-of-value`, `/proof-of-change` | 301 naar `/prove-it` | Voorstel |
| `/insights` | 301 naar `/` | Voorstel |
| `/events/amsterdam-2026` | 301 naar `/steer-it` (event was 17 november 2026) | Voorstel |
| `/events/amsterdam-2026/registrations` | Weg, tenzij Olivier de lijst nog nodig heeft | Open |
| `/e/*`, `/s/*` | Weg, 301 naar `/` (campagnes zijn voorbij) | Voorstel |
| `/case-studies/*` | Verwijzen al sinds de H2-lancering met een 301 naar `/` (`vercel.json`), op elke host. Blijft zo. De Copilot-ROI-case is eigen werk: mogelijk als inhoud op `/customers` | Open: alleen de Copilot-case |
| `/glint`, `/microsoft` | Verhuizen zoals ze zijn, met eigen opmaak en `noindex` | Voorstel |
| `/about-us`, `/seer-support` | Bestaande doorverwijzingen blijven | Voorstel |

Bestaande redirects in `vercel.json` die op een verdwijnende pagina uitkomen (bijvoorbeeld `/services/customer-success` naar `/hrtechservices`), wijzen na de overstap rechtstreeks naar de eindbestemming, zonder ketting.

## Werkpakketten

In deze volgorde. Elk pakket is op de testsite te bekijken voordat het volgende begint.

### 1. Eén schakelaar voor de nieuwe site

Nu kiest `isSite2027()` (hostnaam) zowel de router als het uitzetten van tracking. Dat moet uit elkaar, zoals het commentaar in `client/src/App.tsx` al zegt:

- **Welke site:** een nieuwe functie, bijvoorbeeld `isNieuweSite()`, die waar is op de testhost en, vanaf de overstapdag, ook op www. De overstap is het omzetten van één constante in de code.
- **Tracking en `noindex`:** blijven aan de host hangen via `isSite2027()`, `client/index.html` en `vercel.json`. Daar verandert op de overstapdag niets aan, behalve dat de testhost daarna wordt opgeheven (pakket 10).

Router, schil en BMAI-formulier lezen `isNieuweSite()`. Alleen tracking, cookiebanner, LinkedIn-tag, robots-meta en de testmarkering van formulieren lezen de host.

### 2. Gedeelde schil

Bijna alle pagina's die blijven, gebruiken `client/src/components/Layout.tsx` (de huidige `SiteHeader` en `SiteFooter`). Op de nieuwe site toont `Layout` de header en de volledige footer van B.

- Navigatie op deze pagina's: dezelfde als op de homepage (Measure it, Steer it, Prove it, BMAI, Platform Services, Contact) met de knoppen "Jan 28 Zurich event" (tot en met 28 januari 2027) en "Download BMAI".
- Deze pagina's hebben geen donkere hero. De header krijgt hier navy tekst en het donkere logo, en ligt niet over de inhoud heen.
- "Platform Services" in de navigatie wordt een link naar `/platform-services`. Het uitklapmenu met Glint en Workvivo blijft (voorstel, nog niet door Olivier bevestigd).

### 3. Doorverwijzingen

Als 301 in `vercel.json`, niet als client-side redirect: zoekmachines moeten een echte doorverwijzing zien. Tot de overstap gelden ze alleen op de testhost, met een `has`-voorwaarde op de host. Op de overstapdag gaan ze voor alle hosts gelden.

### 4. Nieuwe pagina's

- `/platform-services`: in de stijl van B. Inhoud: zie open punten.
- `/customers`: in de stijl van B. Inhoud en toestemming voor namen en logo's: zie open punten.

### 5. Pagina's omzetten naar de stijl van B

Een nieuw jasje, zie "De stijl van B voor pagina's zonder ontwerp". Volgorde: Contact, Platform Services, Glint support, Workvivo, Sectors, About, 404. Careers, de juridische pagina's en de Zürich-pagina krijgen alleen de schil. Nieuwe tekst van Olivier gaat erin zodra die er is.

### 6. Pagina's die alleen op www bestaan

`/glint` en `/microsoft` gaan mee naar de nieuwe router, ongewijzigd en met hun eigen opmaak. Ze blijven `noindex` en buiten de sitemap.

### 7. BMAI op de productiehost

- Het posterformulier van B stuurt nu altijd `site: "2027"`, waardoor de API het CRM overslaat. Op www moet het zonder die markering versturen, zodat downloads in het CRM komen. De markering hangt aan de host (pakket 1).
- Het vinkje voor marketingmail is in B optioneel. Dat geldt na de overstap ook op www.
- Het aanvraagformulier van de huidige pagina (`bmai_enquiry`) verdwijnt. De vijf BMAI-stappen komen in project 2, na de overstap. Tot dan blijven de drie kaarten van B staan: "Get the workshop guide" naar het posterformulier, "Plan a workshop" naar `/contact`.

### 8. Tracking en vindbaarheid

- Google Analytics, cookiebanner en LinkedIn-tag blijven op de productiehost zoals ze zijn.
- Titels, meta-omschrijvingen en canonicals voor elke nieuwe of omgezette pagina, met `https://www.eclectik.co` als basis.
- `sitemap.xml` en `llms.txt` bijwerken: de nieuwe pagina's erin, de verdwenen en inactieve eruit.
- Het meetscript van Vercel Analytics staat los van dit project en wacht op Olivier.

### 9. Mobiel

B is alleen voor desktop ontworpen. Elke pagina wordt op 375 px nagelopen: kolommen stapelen, volgorde van secties blijft, geen horizontaal scrollen.

### 10. Overstapdag

Een checklist, af te werken op één moment:

1. De twee punten uit "Wat de overstap tegenhoudt" zijn rond. De overige punten in `client/src/site2027/voorlopig.ts` staan bewust zoals ze live gaan.
2. `isNieuweSite()` wordt ook waar op www.
3. De doorverwijzingen gaan voor alle hosts gelden.
4. Sitemap en `llms.txt` staan klaar.
5. Na de deploy: alle routes op www nalopen, tracking controleren (GA laadt na toestemming, LinkedIn-tag), een posterdownload testen tot in het CRM, de inkomende links uit "Wat niet mag gebeuren" openen.
6. `2027.eclectik.co` verwijst daarna met een 301 door naar www (keuze van de bouwer, zie hieronder).

## Open bij Olivier

Olivier levert inhoud aan met collega's. Wat niet op tijd is, gaat met de tussenoplossing uit "Wat de overstap tegenhoudt".

1. Partnerlogo's en partnernamen van Microsoft en PwC: goedkeuring, of verbergen op www. Blokkeert de overstap.
2. `/customers`: besloten op 3 december 2026 (Warburtons met foto, Copilot-case anoniem, negen logo's).
3. `/platform-services`: nieuwe tekst, of de tekst van `/hrtechservices`.
4. `/about`: inhoudscontrole.
5. `/glint-support`: goedkeuring van de ingekorte tekst.
6. `/careers`: houden en herschrijven, of weg.
7. Case studies: de Copilot-ROI-case gaat anoniem naar `/customers` (besloten op 3 december 2026).
8. `/events/amsterdam-2026/registrations`: nog nodig?
9. Overige punten in `voorlopig.ts`: "We do not sell what we measure" en de plek van Platform Services in de navigatie.

## Aan de bouwer

- De vorm van de schakelaar (`isNieuweSite()` en de constante), de headervariant voor lichte pagina's en hoe `Layout` die kiest.
- Hoe de Zürich-knop na 28 januari verdwijnt (een datum in de code).
- Na de overstap verwijst `2027.eclectik.co` met een 301 naar www.
- Volgorde binnen de pakketten en de opdeling in commits.

## Toetsen

- Node-tests voor de pure logica: de redirecttabel tegen de routes, links, navigatie, de schakelaar en de host.
- `pnpm check` (TypeScript) bij elke wijziging.
- Elke pagina in de preview `eclectik-site-2027` op 1440 en 375 px, en na elke push op de live testsite.
- `www.eclectik.co` blijft tot de overstapdag ongewijzigd: na elke push de homepage, een gedeelde pagina en `robots.txt` op www controleren.
