# Overdracht: testsite 2027.eclectik.co (ontwerp B)

Opgesteld op 30 november 2026 voor de Claude Code-sessie die in deze repo werkt. Opdrachtgever: Olivier Arnolds (CMO Eclectik).

## Wat er gevraagd wordt

Bouw de vijf pagina's van ontwerp B als echte pagina's in deze repo en zet ze live op `2027.eclectik.co`. Het is een testsite voor intern overleg met Yarmilla Koenders en Marco van Gelder. De huidige site op `www.eclectik.co` blijft ongewijzigd.

Twee eisen van Olivier:

1. De testsite draait binnen de bestaande site (zelfde repo, zelfde Vercel-project), zodat de overstap naar de nieuwe site later een kleine wijziging is en geen migratie.
2. De testsite is niet vindbaar. De logo's van Microsoft en PwC zijn nog niet goedgekeurd door de partners.

## Wat er in deze map staat

| Bestand | Inhoud |
|---|---|
| `index.html` | Homepage B |
| `measure-it.html` | Measure it B |
| `bmai.html` | BMAI B |
| `steer-it.html` | Steer it B |
| `prove-it.html` | Prove it B |
| `assets/` | 19 afbeeldingen die de pagina's gebruiken |
| `screenshots/` | Volledige schermafbeelding per pagina op 1440 px breed, als visuele referentie |

De HTML-bestanden zijn een export van het ontwerp, met inline styles en zonder JavaScript. Ze zijn de bron voor tekst, volgorde, kleur en maatvoering. Het zijn geen bestanden om zo te deployen: bouw ze na als React-pagina's in de stijl van de repo.

Het ontwerp zelf staat hier, op de pagina "Website B (na feedback)":
https://claude.ai/artifact/5kBH7DiMe1wwNU4focybYg#page-webb

Versie A staat op `#page-web` van hetzelfde canvas. Niet gebruiken, B is de basis.

## Routes

| Ontwerp | Route op de testsite |
|---|---|
| `index.html` | `/` |
| `measure-it.html` | `/measure-it` |
| `bmai.html` | `/bmai` |
| `steer-it.html` | `/steer-it` |
| `prove-it.html` | `/prove-it` |

## Voorstel voor de opzet

Dit is een voorstel. Toets het aan `vercel.json` en `client/src/App.tsx` voordat je begint. Ik kon `vercel.json` vanuit mijn sessie niet lezen.

**Schakelen op hostnaam.** Voeg `2027.eclectik.co` als extra domein toe aan het bestaande Vercel-project. Laat `App.tsx` op basis van de hostnaam kiezen tussen de huidige `Router` en een nieuwe router met de vijf pagina's. Eén functie, bijvoorbeeld `isSite2027()`, bepaalt dat. De overstap later is dan: de voorwaarde omdraaien of weghalen.

**Lokaal testen.** Geef dezelfde functie een tweede ingang, bijvoorbeeld een env-variabele `VITE_SITE=2027` of een queryparameter, zodat `pnpm dev` de nieuwe site kan tonen zonder hosts-bestand.

**Bestaande pagina's blijven bereikbaar.** De nieuwe pagina's linken naar pagina's die al bestaan (zie de tabel hieronder). Neem die routes op in de nieuwe router, anders lopen de knoppen dood.

**Eigen map.** Zet de nieuwe pagina's en hun componenten bij elkaar, bijvoorbeeld `client/src/pages/site2027/`, met een eigen header en footer. De bestaande `SiteHeader` hoort bij de huidige site en heeft een andere navigatie.

**Niet vindbaar.** De repo regelt noindex voor `/glint`, `/microsoft` en `/s/*` al met een `X-Robots-Tag`-header in `vercel.json`. Doe hetzelfde voor alles op de host `2027.eclectik.co` (een header-regel met een `has`-voorwaarde op de host). Let op drie dingen:

- `client/index.html` zet nu `index, follow` in de robots-meta. Op de testhost moet dat `noindex, nofollow` zijn.
- Zet de testhost niet op `Disallow` in `robots.txt`. Een crawler die de pagina niet mag ophalen, ziet de noindex-header ook niet.
- De canonical en de Open Graph-tags mogen niet naar `2027.eclectik.co` wijzen, en de nieuwe routes horen niet in `sitemap.xml`.

**Geen tracking op de testhost.** Sla Google Analytics (in `client/index.html`) en de LinkedIn Insight Tag over op de testhost, op dezelfde manier als nu voor `/s/*` gebeurt. Anders vervuilen interne bezoeken de cijfers.

**Domein.** Het DNS-record voor `2027.eclectik.co` en het toevoegen van het domein in Vercel zijn nog niet gedaan. Vraag Olivier om akkoord voordat je iets in Vercel of DNS wijzigt.

## Waar de knoppen heen gaan

In de export wijzen veel knoppen naar een anker op dezelfde pagina. Dat was genoeg voor het ontwerp. Op de testsite is dit mijn voorstel:

| Knop of link | Doel |
|---|---|
| Take the scorecard | `/scorecard` |
| Talk to us, Contact, Talk to us about your data, Tell us what you run | `/contact` |
| Privacy Policy | `/privacy-policy` |
| Glint support, Microsoft Viva Glint | `/glint-support` |
| Seer support, Workvivo Seer | `/workvivo` |
| Explore the benchmark initiative | `/benchmark` |
| Insights | `/insights` |
| About, About us | `/about` |
| Sectors | `/sectors` |
| Careers | `/careers` |
| Start with a feasibility check | `/contact` (of `/proof-of-value`, navragen) |
| Jan 28 Zurich event, Confirm your place | Nog geen pagina. Anker op de pagina laten staan |
| Take the Action Gap Scan | Bestaat nog niet. Voorlopig `/contact` |
| Get the workshop guide, Plan a workshop | Bestaat nog niet. Voorlopig het formulier op `/bmai` of `/contact` |
| Platform Services | Anker op de pagina, zoals in het ontwerp |
| Back to eclectik.co | `/` |

## Het formulier op /bmai

De pagina heeft één formulier ("Download the canvas") met naam, e-mail, bedrijf, een keuzeveld voor een workshop en een toestemmingsvakje.

- Het toestemmingsvakje is optioneel en staat standaard uit. Het gaat over berichten van Eclectik, niet over de download zelf. Zo heeft Yarmilla het gevraagd.
- De link in de tekst bij het vakje gaat naar `/privacy-policy`.
- De poster (het canvas) is nog geen bestand in de repo. Vraag Olivier om de pdf, of laat het formulier op de testsite alleen een bevestiging tonen.
- Bepaal met Olivier of inzendingen vanaf de testhost echt gemaild worden. `api/contact.ts` bestaat al en is de logische plek. Markeer inzendingen van de testhost in elk geval herkenbaar.

## Huisstijl

Kleuren:

| Naam | Hex |
|---|---|
| Navy | `#19273d` |
| Cyaan | `#65c1d6` |
| Geel | `#ffc000` |
| Rood | `#d52f08` |
| Teal | `#39a99f` |
| Crème | `#f6f3ec` |
| Lichtblauw | `#eaf0ff` |
| Lichtgeel | `#fff3cc` |

Lettertypen: Aptos met Figtree als terugval. Figtree wordt al geladen in `client/index.html`. Caveat (600 en 700) is nieuw en wordt gebruikt voor de handgeschreven accenten op `/bmai` en op één plek op Measure it. Laad Caveat alleen op de nieuwe site.

Ontwerpbreedte: 1440 px. Het ontwerp is alleen op desktop uitgewerkt. Mobiel is jouw invulling: stapel de kolommen, houd de volgorde van de secties aan en leg twijfelgevallen voor.

Eén bekende valkuil: op Steer it staan vier stappen en vier doelgroepkaarten naast elkaar. Die moeten op desktop op één rij blijven (in de export `flex: 1 1 190px; min-width: 0`).

## Afbeeldingen

Alle 19 bestanden in `assets/` komen uit het ontwerp. Een deel staat ook al in de repo (logo's, portretten). Gebruik de versie uit de repo als die er is, en kopieer de rest naar `client/public/images/`.

- `hero-*-duotone.jpg` zijn bewerkte foto's in de huisstijlkleuren. Gebruik ze zoals ze zijn.
- `illustration-*.svg` horen bij `/bmai`.
- `microsoft-logo.png`, `pwc-logo.png`, `seer-logo-white.png` en `glint-logo-white.png` zijn merken van derden. Zie het volgende hoofdstuk.

## Wat voorlopig is

B staat voor nu zoals ontworpen. Bouw het na zonder inhoudelijke wijzigingen. Deze punten zijn nog niet besloten of nog niet waar, dus bouw ze zo dat ze makkelijk te wijzigen zijn:

1. **Partnerlogo's en de vermelding "Microsoft and PwC"** (homepage en Prove it). Wachten op goedkeuring van beide partners. Dit is de reden voor noindex.
2. **Action Gap Scan** (Steer it en de homepage). Het product bestaat nog niet.
3. **Betaalde workshop guide en de drie instapniveaus op `/bmai`.** De prijzen en de opbouw zijn nog in bespreking. Zet geen bedragen op de site.
4. **Platform Services in de navigatie.** Marco en Yarmilla beslissen nog over de plek.
5. **"We do not sell what we measure" op de homepage.** Botst mogelijk met commissies op licenties. Laat staan, maar houd de tekst op één plek.
6. **Eric op Prove it.** Achternaam en functie ontbreken nog. In de export staat de plaatshouder `Eric [SURNAME]`. Vraag de gegevens aan Olivier en verzin niets.
7. **"ISO 27001 certified" in de footer** (homepage, Measure it en Prove it). Moet nog gecontroleerd worden. Neem de claim over zoals hij in de export staat en meld het aan Olivier.
8. **Methodeteksten op Prove it.** Manish en Eric valideren die nog.
9. **Zurich-bijeenkomst van 28 januari.** Er is nog geen aanmeldpagina.

## Teksten

De tekst in de vijf HTML-bestanden is leidend. Engels, zonder em-dashes of en-dashes: gebruik een komma, punt of dubbele punt. Neem de teksten letterlijk over en herschrijf niets.

Er bestaan ook vijf Word-documenten met de websiteteksten. Die bevatten versie A van 27 november en lopen dus achter op B. Niet als bron gebruiken.

## Klaar wanneer

- De vijf routes werken op de testhost en zien er op 1440 px uit als de schermafbeeldingen.
- Alle knoppen leiden ergens heen.
- `www.eclectik.co` is ongewijzigd, inclusief sitemap, robots en tracking.
- Een verzoek naar `2027.eclectik.co` geeft de noindex-header terug.
- `pnpm check` en `pnpm test` slagen.
