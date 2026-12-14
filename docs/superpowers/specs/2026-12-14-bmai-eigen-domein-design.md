# BMAI op www.letsbmai.com: ontwerp

Datum: 14 december 2026. Besluiten van Olivier in de sessie op dezelfde dag. Dit document ligt ter goedkeuring bij Olivier.

## Waarom

BMAI moet de motor worden voor nieuwe klantrelaties, met de slogan "Let's BMAI". Daarvoor is het domein `letsbmai.com` geregistreerd (bij mijndomein). Olivier wil de BMAI-pagina's die nu op `2027.eclectik.co/bmai` staan volledig op `www.letsbmai.com` hebben, en de nieuwe Eclectik-site moet daarnaar doorlinken. De pagina op `www.eclectik.co/bmai` is tijdelijk en blijft zoals hij is.

Dit is het eerste van twee stukken werk. Het tweede, de ladder met prijzen en betalen via Stripe, bouwt hierop voort en krijgt een eigen ontwerp.

## Wat het wordt

```
www.letsbmai.com/                  de BMAI-pagina (nu 2027.eclectik.co/bmai)
www.letsbmai.com/workshop-guide    de guidepagina (nu 2027.eclectik.co/bmai/workshop-guide)
letsbmai.com                       stuurt door naar www.letsbmai.com
2027.eclectik.co/bmai (en guide)   stuurt door naar www.letsbmai.com
www.eclectik.co/bmai               blijft zoals het is
```

De pagina's verhuizen een op een: zelfde inhoud, zelfde brown-paperstijl, zelfde kop en voet. Op de nieuwe Eclectik-site gaan alle BMAI-links naar `www.letsbmai.com`: het menu, het blok "Let's BMAI" op de homepage, de kaarten op Measure it en de gele knop "Download BMAI".

## Besluiten van Olivier (14 december 2026)

- Hosting op Vercel, in het bestaande project `eclectik-website`. Cloudflare en een nieuw Vercel-project zijn afgewogen en vielen af.
- `www.letsbmai.com` toont de BMAI-pagina's van de testsite en de nieuwe site linkt ernaar door.
- `www.eclectik.co/bmai` blijft ongemoeid.
- Eerst verborgen: onvindbaar voor zoekmachines en downloads komen als testmail binnen, zoals nu op de testsite. Openbaar maken is een later, eigen besluit.

## Doelen

- De twee BMAI-pagina's zijn bereikbaar op `www.letsbmai.com`, met werkende downloads van canvas en guide.
- `letsbmai.com` zonder www stuurt door naar `www.letsbmai.com`.
- Elke link op de BMAI-pagina's komt ergens uit: binnen het domein voor BMAI zelf, en op de Eclectik-testsite voor alles van Eclectik.
- Na het omzetten wijst elke BMAI-link op de testsite naar `www.letsbmai.com`, ook een link met een anker zoals `#poster`.
- Er is op geen enkel moment een kapotte link, op geen van de domeinen.

## Niet in dit werk

- De ladder, prijzen en Stripe. Dat is het tweede stuk.
- Openbaar maken van `www.letsbmai.com`. Wat daarvoor nodig is staat onderaan.
- Een eigen kop of voet voor BMAI. De pagina's houden de huidige.
- Een nieuwe versie van de poster of de guide.
- De reviewnotities op het nieuwe domein.
- De overstap van www naar de nieuwe site (taak 13 van het overstapplan).

## Wat het niet mag doen

- Iets veranderen aan `www.eclectik.co`: geen andere pagina's, geen andere tracking, en het posterformulier daar blijft in het CRM schrijven.
- `www.letsbmai.com` ooit de Eclectik-site laten tonen. Daarom gaat de code eerst live en daarna pas het domein.
- Testdownloads in het CRM zetten.
- Gevonden worden door zoekmachines zolang het verborgen is.

## Aanpakken

1. **Hostregel in de bestaande app (gekozen).** De app herkent het domein en toont dan alleen de BMAI-pagina's, zoals `2027.eclectik.co` de testsite toont. Een codebase, een deploy, een set instellingen. Past bij wat er al staat.
2. **Een tweede Vercel-project uit dezelfde repo.** Geeft eigen instellingen per domein, maar elke push bouwt twee keer en mail- en CRM-instellingen staan op twee plekken. Afgevallen: te veel beheer voor wat een hostregel ook kan.
3. **Een eigen startbestand (html) per domein.** Geeft `www.letsbmai.com` een eigen titel en afbeelding in het voorbeeld dat LinkedIn of WhatsApp van een gedeelde link maakt. Niet nodig zolang het domein verborgen is. Het komt terug bij het openbaar maken en kan dan bovenop aanpak 1.

## Hoe het werkt

### Hosts en schakelaars

In `client/src/site2027/host.ts`, naast wat er al staat:

- `BMAI_HOSTS = ["www.letsbmai.com", "letsbmai.com"]` en `isBmaiHost(hostname)`, met dezelfde normalisatie als `isSite2027Host` (kleine letters, punt aan het eind weg).
- `isBmaiSite()`: waar op een BMAI-host, en in de dev-server met `VITE_SITE=bmai`. Net als bij `2027` telt die variabele alleen in dev.
- `BMAI_ORIGIN = "https://www.letsbmai.com"`.
- `BMAI_VERBORGEN = true`. Zolang dit aan staat is het domein onvindbaar en zijn downloads testmails.
- `BMAI_OP_EIGEN_DOMEIN = false`. Gaat in fase 3 aan. Vanaf dan linkt de Eclectik-site naar het BMAI-domein.

De twee schakelaars zijn bewust los van elkaar: de eerste gaat over het BMAI-domein zelf, de tweede over de links op de Eclectik-site.

### Router

`App.tsx` kiest eerst op `isBmaiSite()` en laadt dan een eigen router (`client/src/site2027/RouterBmai.tsx`, lazy zoals `Router2027`):

| Pad | Toont |
|---|---|
| `/` | `Bmai2027` |
| `/workshop-guide` | `BmaiGuide2027` |
| `/bmai` | doorverwijzing naar `/` |
| `/bmai/workshop-guide` | doorverwijzing naar `/workshop-guide` |
| al het andere | `NotFound2027` |

Op een BMAI-host staat `bare` aan: geen cookiebanner en geen LinkedIn-tag. De reviewlaag blijft alleen op de testhost.

### Links

`client/src/site2027/links.ts` blijft de enige bron van links. De paden van nu blijven de basis. Daarbovenop komt een pure functie die de links voor een situatie teruggeeft, en `LINKS` is de uitkomst voor de situatie waarin de app draait. Zo blijft elk gebruik van `LINKS` in de pagina's ongewijzigd.

| Waar de app draait | `bmai`, `bmaiPoster`, `workshopGuide`, `bmaiApp` | Alle andere links |
|---|---|---|
| Oude site (www zolang `NIEUWE_SITE_OP_WWW` uit staat, en elke onbekende host) | zoals nu, wat de schakelaars ook zeggen | zoals nu |
| Nieuwe Eclectik-site, `BMAI_OP_EIGEN_DOMEIN` uit | zoals nu: `/bmai`, `/bmai#poster`, `/bmai/workshop-guide`, `/bmai#app` | zoals nu |
| Nieuwe Eclectik-site, `BMAI_OP_EIGEN_DOMEIN` aan | `https://www.letsbmai.com/`, `.../#poster`, `.../workshop-guide`, `.../#app` | zoals nu |
| BMAI-host | `/`, `/#poster`, `/workshop-guide`, `/#app` | volledige links naar de Eclectik-site |

Met "nieuwe Eclectik-site" is de testhost bedoeld, en na de overstap www.

De eerste rij is er omdat `links.ts` ook op de oude site wordt geladen: `components/Layout.tsx` importeert `Shell2027` (en daarmee `navigation.ts`), en `components/contact/ContactForm.tsx` importeert `LINKS` zelf. De oude pagina's tonen die links niet, maar de code die de situatie bepaalt draait daar wel bij het laden. Die mag op www dus nooit iets anders teruggeven dan nu en nooit een fout gooien, ook niet zonder `window` (tests). Een test legt precies dat vast.

De Eclectik-site waar de BMAI-host naar linkt is `https://2027.eclectik.co` zolang `NIEUWE_SITE_OP_WWW` uit staat, en `https://www.eclectik.co` daarna. Alles waar de BMAI-pagina's naar verwijzen is een route van de nieuwe site (`routes.ts`), en samen bestaan die routes alleen daar:

- vanaf de BMAI-pagina: home (logo en "Back to eclectik.co"), Measure it, Steer it, Prove it, Platform Services met Glint Support en Workvivo in het uitklapmenu, contact en privacy;
- vanaf de guidepagina, die in de schil "standaard" staat: het volledige hoofdmenu en de volledige voet, dus ook About, Customers, Sectors, Careers en de knop naar het Zürich-event.

`email` (mailto) verandert nooit.

Een uitzondering op de tabel: de knop "Go Home" op `NotFound2027` gaat op een BMAI-host naar `/`, de BMAI-pagina, en niet naar de Eclectik-site. Wie op het BMAI-domein verdwaalt, hoort daar te blijven.

De ankers in de kop van de BMAI-pagina (`#model`, `#start`, `#seats`, `#poster`) blijven zoals ze zijn. `SmartLink` stuurt volledige adressen al via een gewone `a`.

### Titel en canonical

`PaginaMeta` geeft op een BMAI-host als canonical `https://www.letsbmai.com/` voor de BMAI-pagina en `https://www.letsbmai.com/workshop-guide` voor de guide. Elders verandert niets. De titels blijven zoals ze zijn.

### Onvindbaar en zonder tracking

Zolang `BMAI_VERBORGEN` aan staat, op dezelfde drie plekken als bij de testhost:

- `vercel.json`: voor elk van de twee BMAI-hosts een headerregel met `X-Robots-Tag: noindex, nofollow, noarchive`.
- `client/index.html`: de twee BMAI-hosts erbij in het script dat Google Analytics overslaat en in het script dat de robots-meta op noindex zet.
- `App.tsx`: geen cookiebanner en geen LinkedIn-tag (zie Router).

`hostSync.test.ts` bewaakt dit ook voor `BMAI_HOSTS`: staat `BMAI_VERBORGEN` aan, dan moeten beide hosts in beide scripts en in de headerregels staan.

### Downloads

Het formulier (`PosterForm`) stuurt op een BMAI-host, zolang `BMAI_VERBORGEN` aan staat, `site: "letsbmai"` mee. `api/bmai-poster.ts` accepteert dat naast `"2027"` en behandelt het hetzelfde: niet naar het CRM, alleen de mail. Het onderwerp begint dan met `[letsbmai test]` en de testregel in de mail noemt `www.letsbmai.com`. Het gedrag voor `"2027"` en voor www (geen veld, wel CRM) blijft exact gelijk. De pdf's komen van hetzelfde pad onder `/downloads/`, dat op elk domein van de deploy bestaat.

### Doorverwijzingen op de testhost (fase 3)

In `vercel.json`, voor beide 2027-hosts, tijdelijk (`permanent: false`) zolang het BMAI-domein verborgen is:

- `/bmai` naar `https://www.letsbmai.com/`
- `/bmai/workshop-guide` naar `https://www.letsbmai.com/workshop-guide`

Een anker reist mee: `2027.eclectik.co/bmai#poster` komt uit op `www.letsbmai.com/#poster`.

Deze regels horen niet in `OVERSTAP_REDIRECTS`, want dat zijn interne paden en `redirects.test.ts` eist dat elke 2027-hostregel uit die tabel komt. Ze krijgen een eigen tabel met een eigen test, en de bestaande test telt ze niet mee. De route `/bmai` in `Router2027` blijft bestaan als terugval voor lokaal gebruik.

### Lokaal bekijken

`.claude/launch.json` krijgt een vierde configuratie, `eclectik-site-bmai`, met `VITE_SITE=bmai` op poort 5175.

## Uitrol in drie fasen

**Fase 1: code.** Alles hierboven behalve de doorverwijzingen, met beide schakelaars in de beginstand. Zolang het domein niet aan het project hangt, verandert er nergens iets zichtbaars. Controle: typecheck, tests, lokaal bekijken met `VITE_SITE=bmai`, en na de push live nagaan dat www en de testhost ongewijzigd zijn en dat `POST /api/bmai-poster` met een lege body nog 400 geeft.

**Fase 2: domein.** Pas na akkoord van Olivier per stap.

1. `www.letsbmai.com` toevoegen aan het Vercel-project `eclectik-website`, en `letsbmai.com` met een doorverwijzing naar www (zoals `eclectik.co` nu naar `www.eclectik.co` gaat).
2. Olivier zet bij mijndomein de records die Vercel opgeeft: naar verwachting een A-record voor het kale domein en een CNAME voor `www`. Die vervangen de huidige verwijzing naar 213.249.67.10. Het domein heeft geen mailrecords (MX). Het TXT-record voor SPF blijft staan.
3. Controle: certificaat actief, `https://www.letsbmai.com/` toont de BMAI-pagina, `/workshop-guide` de guide, `www.letsbmai.com` geeft `X-Robots-Tag: noindex`, er gaat geen verzoek naar Google Analytics, en een testdownload levert een mail met `[letsbmai test]` op en geen regel in het CRM. Het kale domein hoeft alleen door te sturen: die doorverwijzing komt van Vercel zelf en draagt de headers uit `vercel.json` niet, zoals `eclectik.co` nu ook doet. De noindex-regel voor het kale domein staat er als vangnet voor het geval de doorverwijzing ontbreekt. Loop daarna alle links uit de lijst onder Links na, op beide pagina's.

**Fase 3: omzetten.** `BMAI_OP_EIGEN_DOMEIN` aan en de doorverwijzingen in `vercel.json`. Controle op de testhost: menu, homepageblok, de kaarten op Measure it en de gele knop gaan naar `www.letsbmai.com`, en `2027.eclectik.co/bmai#poster` komt uit bij het formulier op het nieuwe domein.

## Voor het openbaar maken (later)

Dit hoort niet bij dit werk, maar het ontwerp houdt er rekening mee:

- `BMAI_VERBORGEN` uit, en de BMAI-hosts weg uit de noindex-regels en de twee scripts. Downloads gaan dan naar het CRM.
- Een eigen titel, omschrijving en afbeelding voor gedeelde links (aanpak 3).
- Besluit over tracking: Google Analytics op het BMAI-domein betekent ook een cookiebanner.
- Waar de links naar Eclectik heen gaan als www dan nog de oude site toont. Measure it, Steer it, Prove it en Platform Services bestaan daar nog niet.
- De tijdelijke doorverwijzingen permanent maken, en een sitemap voor het BMAI-domein.

## Samenhang met de overstap van www

Bij de overstap worden de doorverwijzingen van de testhost hostvrij. Voor `/bmai` is dan een keuze nodig: is `www.letsbmai.com` openbaar, dan verwijst `www.eclectik.co/bmai` daarheen; zo niet, dan moet er op www een BMAI-pagina blijven. Dit is een punt voor de overstapdag, niet voor dit werk.

## Punten voor Olivier

- Volgens de notitie in `api/bmai-poster.ts` staat op de poster zelf `eclectik.co/bmai`. Dat adres blijft werken zolang de oude pagina bestaat. Een nieuwe versie van de poster kan `letsbmai.com` noemen.
- De titels in het browsertabblad eindigen op "| Eclectik". Dat blijft zo tot je iets anders wilt.

## Wat de bouwer zelf beslist

- Namen en indeling van de functies en tests, zolang `links.ts` de enige bron van links blijft en `host.ts` de enige plek voor hosts en schakelaars.
- Of de dev-server vanaf de BMAI-variant naar de live testsite linkt of naar een lokale poort.
- Hoe de bestaande tests die vaste paden verwachten (`links.test.ts`, `bmaiPagina.test.ts`, `seo.test.ts`) worden aangepast, zolang ze de drie situaties uit de tabel onder Links dekken.

## Bestanden die dit raakt

`client/src/site2027/host.ts`, `links.ts`, `components/PaginaMeta.tsx`, `pages/bmai/PosterForm.tsx`, `pages/NotFound2027.tsx`, `bmaiForm.ts`, een nieuwe `RouterBmai.tsx`, `client/src/App.tsx`, `client/index.html`, `vercel.json`, `api/bmai-poster.ts`, `.claude/launch.json`, en de bijbehorende tests.
