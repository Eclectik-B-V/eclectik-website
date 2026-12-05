# Reviewnotities op de testsite: ontwerp

Datum: 4 december 2026. Akkoord van Olivier in de sessie op dezelfde dag.

## Waarom

Olivier loopt de testsite (2027.eclectik.co) door met Marco van Gelder en Yarmilla Koenders voordat www overgaat. Opmerkingen komen nu los binnen, zonder plek en zonder afzender. Hij wil dat zij op de site zelf kunnen aanwijzen wat anders moet, dat iedereen elkaars notities ziet, en dat de notities daarna makkelijk te verwerken zijn.

## Wat het wordt

Een notitielaag op de testsite. Wie de reviewlink opent, kiest een naam, klikt op een plek op de pagina en schrijft daar een notitie. Iedereen met de link ziet alle notities als genummerde bolletjes op de pagina en als lijst in een paneel.

## Doelen

- Klikken op een kop, alinea, afbeelding of knop en daar een notitie achterlaten, op elke pagina van de testsite.
- Zien wie wat schreef: naam kiezen uit Marco, Yarmilla en Olivier, onthouden per browser.
- Elkaars notities zien, op de pagina en in een lijst per pagina of voor de hele site.
- Een notitie op verwerkt zetten (iedereen) en de eigen notitie aanpassen of weghalen (schrijver).
- De open notities in een keer kopieren als tekst, zodat Olivier ze in een sessie kan plakken en Claude ze verwerkt.

## Niet in deze versie

- Op elkaars notities reageren.
- Meldingen per mail.
- Schermafbeeldingen bij een notitie.
- Vrije namen of echte accounts. De naam is een keuze, geen bewijs.

## Wat het niet mag doen

- Zichtbaar zijn voor een gewone bezoeker van de testsite, of iets laden op www.
- Notities kwijtraken als twee mensen tegelijk bewaren.
- Het CRM raken.

## Aanpakken

1. **Eigen notitielaag met opslag in Vercel Blob (gekozen).** Naam kiezen zonder account, Nederlandse knoppen, notities hangen aan het element en bewaren de tekst ervan. Kost bouwwerk en een stukje opslag.
2. **Vercel Comments.** Bestaat al en Claude kan de opmerkingen rechtstreeks lezen. Vraagt een Vercel-account per persoon (Marco heeft er een, Yarmilla niet) en de naam komt van het account. Afgevallen omdat Olivier een naamkeuze zonder inloggen wil.
3. **Een extern hulpmiddel zoals Marker.io.** Nieuw abonnement en nieuw account, notities buiten eigen beheer. Afgevallen.

## Hoe het werkt

**Toegang.** De testsite is openbaar bereikbaar. De laag verschijnt alleen na het openen van de reviewlink `https://2027.eclectik.co/#review=<code>`. De code gaat uit de adresbalk en in localStorage. De server controleert de code bij elk verzoek tegen de instelling `REVIEW_CODE`. "Reviewmodus verlaten" wist de code uit de browser.

**Korte link (toegevoegd 4 december 2026).** Olivier wilde een link die hij gewoon kan typen en doorsturen. `https://2027.eclectik.co/review` stuurt daarom door naar de link met de code: `vercel.json` herschrijft `/review` op de testhost naar `api/review-start.ts`, en die functie antwoordt met een 302 naar `/#review=<code>`. Buiten de testhost geeft de functie 404. De prijs: wie de korte link kent, komt erin. Olivier vindt dat verantwoord omdat alleen hij, Marco en Yarmilla de testsite bezoeken. Terug naar alleen de lange link: de twee `/review`-regels uit `vercel.json` halen en `api/review-start.ts` verwijderen.

**Plek van een notitie.** Een notitie hoort bij een element. Bewaard worden: het pad van de pagina, een CSS-pad naar het element, het soort element, de eerste 160 tekens van de tekst, de klikpositie binnen het element (0 tot 1) en de schermbreedte. Bij het tonen zoekt de laag eerst op het pad, daarna op de tekst. Is de tekst sindsdien aangepast, dan staat dat erbij. Is het element weg of op deze schermbreedte verborgen, dan staat de notitie alleen in de lijst.

**Opslag.** Een afgeschermde Vercel Blob-opslag `eclectik-review-notes` (Frankfurt), gekoppeld aan het project eclectik-website voor productie. Alle notities staan in een bestand `review/notes.json`. Schrijven gaat als lezen, wijzigen, terugschrijven met de ETag als voorwaarde, en opnieuw proberen bij een botsing. De ETag komt uit de Blob-API (`head`), niet uit de download: boven ongeveer 1 KB levert de CDN het bestand gecomprimeerd en is de ETag-header van de download een zwakke (`W/"..."`), die de voorwaardelijke schrijfactie nooit accepteert. Dat gaf op 4 en 5 december 2026 bij elke bewaarpoging een 503 (hersteld in 52a1bce).

**Server.** Een endpoint, `api/review-notes.ts`. GET geeft alle notities. POST met `action` `create`, `update` of `delete` wijzigt. Tekst aanpassen en weghalen kan alleen met de naam van de schrijver; de status wijzigen kan iedereen.

**In de browser.** Code in `client/src/site2027/review/`, lazy geladen vanuit `App.tsx` en alleen als `isSite2027()` waar is en er een reviewcode in de browser staat. In de dev-server werkt de laag met een lokale opslag in localStorage, zodat het zonder Vercel te testen is.

**Verversen.** Bij het openen, na een eigen wijziging, als het venster weer de aandacht krijgt (hoogstens eens per 30 seconden) en met de knop Vernieuw. Geen doorlopend ophalen.

## Na de overstap

De laag hangt aan de testhost. Als 2027.eclectik.co doorverwijst naar www, is hij weg. De notities blijven in de opslag staan. Opruimen (code, opslag, instelling) hoort bij het opruimwerk na de overstap.

## Keuzes van Claude, niet apart voorgelegd

- Knoppen en teksten van de laag zijn Nederlands; de site zelf blijft Engels.
- Kleuren per naam: Marco blauw, Yarmilla paars, Olivier groen.
- Grenzen: 2.000 tekens per notitie, 1.000 notities in totaal.
- De opslag is alleen aan productie gekoppeld; previews van branches kunnen de notities niet lezen of schrijven.
