# BMAI-ladder met betalen via Stripe: ontwerp

Datum: 14 december 2026. Besluiten van Olivier in de sessie op dezelfde dag, de ladder zelf op 1 december 2026.

## Waarom

BMAI moet de motor worden voor nieuwe klantrelaties. De pagina op `www.letsbmai.com` heeft nu "Three ways to start" zonder prijzen: downloaden, de app bekijken en een workshop aanvragen via het contactformulier van Eclectik. Olivier wil daar een ladder van vijf stappen van maken, van gratis naar betaald, waarvan de eerste betaalde stap direct online af te rekenen is. Betalen gaat via Stripe, alleen voor zakelijke klanten, en de boekhouding loopt via e-Boekhouden.

Dit is het tweede van twee stukken werk. Het eerste, de verhuizing naar `www.letsbmai.com`, is op 14 december 2026 live gegaan (zie `2026-12-14-bmai-eigen-domein-design.md`). Het domein is nog verborgen.

## Wat het wordt

| Stap | Prijs | Wat de bezoeker doet | Waar het heen gaat |
|---|---|---|---|
| 1. Canvas | gratis | Downloadformulier invullen | Bestaand formulier, ongewijzigd |
| 2. Workshop guide | gratis | Naar de guidepagina | Bestaande pagina, ongewijzigd |
| 3. BMAI Canvas online tool | EUR 395 | Op de wachtlijst | Nieuw formulier op het BMAI-domein |
| 4. BMAI Sessionleader workshop | EUR 495 per deelnemer | Direct afrekenen | Afrekenpagina van Stripe |
| 5. BMAI Facilitated Workshop | EUR 7.995 | Aanvragen | Nieuw formulier op het BMAI-domein; factuur achteraf |

De sectie "Three ways to start" wordt de ladder. Zo ziet een bezoeker hem, in tekst:

```
Five steps. Start where you are.

[01 · Free]             [02 · Free]               [03 · €395]
Download the canvas     Get the workshop guide    Use the BMAI Canvas online tool
(Download the canvas)   (Get the workshop guide)  (Join the waitlist)

[04 · €495]                      [05 · €7,995]
Become a BMAI session leader     Request a BMAI Facilitated Workshop
(Book your seat)                 (Request a workshop)

All prices exclude VAT. For business customers.
```

## Besluiten van Olivier

- De ladder en de prijzen (1 december 2026): gratis, gratis, EUR 395, EUR 495, EUR 7.995.
- Stripe als betaalprovider, alleen zakelijke klanten. Bij het afrekenen horen bedrijfsnaam en btw-gegevens.
- Alles in testmodus. De testsleutel van de sandbox mag gebruikt worden. Een live sleutel zet Olivier zelf in Vercel en in `.env.local` op het moment dat hij live gaat.
- De Sessionleader workshop is online.
- Er zijn nog geen vaste data: de koper koopt een plek en de datum wordt daarna per mail afgesproken.
- Aanpak A: een eigen afrekenstap met de gehoste afrekenpagina van Stripe (zie Aanpakken).

Voorstellen van de bouwer die Olivier heeft gezien en niet heeft gecorrigeerd. Ze gelden tot hij anders zegt:

- Prijzen zijn exclusief btw en staan zo op de pagina.
- EUR 495 is per deelnemer; een bedrijf kan in één keer 1 tot 10 plekken kopen.
- De korting op de tool voor workshopdeelnemers wordt genoemd zonder bedrag.
- Stap 5 is dezelfde dienst als de huidige kaart "Request a BMAI Facilitated Workshop".
- De factuur van stap 5 stuurt Olivier zelf vanuit Stripe na akkoord. Daar wordt niets voor gebouwd.
- Ook voor stap 4 komt de factuur uit Stripe. Dat volgt uit het besluit bij stap 5 ("factuur via Stripe"). Hoe de facturen daarna in e-Boekhouden komen, hoort bij live.
- De koper krijgt van Eclectik geen aparte bevestigingsmail. De bedankpagina bevestigt de boeking, Stripe stuurt bij live de factuur, en Eclectik mailt daarna zelf over de datum. (Vervangen op 15 december 2026: zie `2026-12-15-bmai-kopersmail-design.md`.)

## Doelen

1. Op `www.letsbmai.com` staat de ladder van vijf stappen met prijzen, in de brown-paperstijl van de pagina.
2. Stap 4 rekent direct af via Stripe Checkout in testmodus. Een testbetaling met een testkaart van Stripe slaagt.
3. De betaling komt via een geverifieerde melding van Stripe (webhook) bij Eclectik binnen als mail.
4. Bij het afrekenen worden bedrijfsnaam en btw-nummer gevraagd.
5. Stap 3 heeft een wachtlijst en stap 5 een aanvraag, allebei op het BMAI-domein zelf.
6. `pnpm check` en `pnpm test` slagen. Na de push is er een controle op de echte domeinen.

## Niet in dit werk

- Live betalingen. Dat is een apart besluit van Olivier (zie "Voor live").
- Vaste workshopdata, een maximum aantal plekken per datum, of een agenda.
- De drie extra vragen bij stap 2. Die wachten op de vragen en de pdf van Olivier.
- Een bedrag of percentage voor de korting op de tool.
- Een automatische factuur voor stap 5.
- Een betaalde bestelling als rij in het CRM. Het CRM kent dat signaal nog niet; dat hoort in de CRM-sessie.
- Tickets, kalenderuitnodigingen of een deelnemerslijst.
- Het domein openbaar maken.
- De oude pagina op `www.eclectik.co/bmai` (`client/src/pages/Bmai.tsx`). Die blijft zoals hij is.

## Wat het niet mag doen

- Een echte afschrijving doen. Zolang de schakelaar voor live uit staat, weigert het afrekenen elke sleutel die geen testsleutel is.
- Afrekenen mogelijk maken vanaf `www.eclectik.co` of `2027.eclectik.co`. De endpoints bestaan technisch op elk domein van de deploy, dus ze controleren zelf op welk domein ze worden aangeroepen.
- Een sleutel of webhook-secret in git, in een logregel of in de client-bundel zetten.
- Een betaalde bestelling kwijtraken: betaald bij Stripe, maar niemand bij Eclectik hoort ervan.
- Een testinzending van het verborgen domein als echte lead in het CRM zetten.
- Iets veranderen aan het gedrag van `www.eclectik.co`, inclusief het bestaande aanvraagformulier daar.

## Randvoorwaarden

- Eén Vercel-deploy bedient `www.eclectik.co`, `2027.eclectik.co` en `www.letsbmai.com`.
- Elk bestand in `api/` wordt een openbaar endpoint. Hulpbestanden krijgen een `_` voor de naam.
- `api/` is kale ESM: relatieve imports hebben een `.js`-extensie. Gedeelde code staat in `shared/` en wordt vanuit `api/` geïmporteerd als `../shared/naam.js`, vanuit de client als `@shared/naam`.
- `pnpm check` ziet `api/` niet. De tests wel. Daarom na elke push een controle op het echte domein.
- Tekst op de site is Engels, in de toon van de bestaande BMAI-pagina. Nergens een em dash of en dash, ook niet in code, commentaar of commits.
- Brown-paperstijl: kraft, vellen met tape, post-its. Navy in plaats van rood of grijs op het bruin.
- Het domein is verborgen (`BMAI_VERBORGEN` staat aan): noindex, geen tracking, en inzendingen zijn testmails.

## Aanpakken

**A. Eigen afrekenstap met Stripe Checkout (gekozen).** De knop roept een eigen endpoint aan dat een betaalsessie maakt. De bezoeker betaalt op de pagina van Stripe en komt terug op een bedankpagina op `www.letsbmai.com`. Stripe meldt de betaling aan een tweede endpoint, dat de handtekening controleert en Eclectik mailt. Dit is de opzet van het codevoorbeeld dat Olivier uit Stripe meebracht. We bepalen zelf vanaf welk domein het werkt en dat het alleen met een testsleutel werkt. Het kost het meeste bouwwerk: twee endpoints.

**B. Betaallink van Stripe.** Een link die in Stripe wordt aangemaakt; de knop wijst erheen. Bijna geen code, en prijs en tekst zijn in Stripe aan te passen. Afgevallen omdat de link vanaf elke plek werkt, van test naar live een codewijziging blijft, en het tweede endpoint alsnog nodig is om een bestelling als mail binnen te krijgen. Het scheelt dus maar de helft.

**C. Stripe-formulier in de pagina zelf.** De bezoeker blijft op `www.letsbmai.com`. Afgevallen omdat de pagina dan scripts van Stripe laadt terwijl het domein nu zonder tracking draait, wat de cookievraag oproept, en omdat het voor één product het meeste werk aan de voorkant is.

## Hoe het werkt

### De ladder op de pagina

De sectie met `id="start"` blijft bestaan (het menu linkt ernaar met "How to start") en toont vijf vellen in plaats van drie. Elk vel houdt de vorm van nu: tape, een pil met nummer en prijs, titel, tekst, knop.

Tekstvoorstel. Dit is een voorstel van de bouwer in de toon van de pagina; Olivier corrigeert het bij het bekijken.

| Nr | Pil | Titel | Tekst | Knop |
|---|---|---|---|---|
| 1 | `01 · Free` | Download the canvas | Get the BMAI canvas with a short introduction to the framework. | Download the canvas |
| 2 | `02 · Free` | Get the workshop guide | A step-by-step guide to run the workshop with your own team. | Get the workshop guide |
| 3 | `03 · €395` | Use the BMAI Canvas online tool | Run the workshop on screens instead of sticky notes. One-time price per session leader. Not available yet: join the waitlist. Workshop participants get a discount. | Join the waitlist |
| 4 | `04 · €495` | Become a BMAI session leader | An online workshop that teaches you to lead a BMAI session with your own teams or clients. Price per participant. We agree on the date with you after booking. | Book your seat |
| 5 | `05 · €7,995` | Request a BMAI Facilitated Workshop | Work with Eclectik to map your AI initiatives, identify value opportunities, clarify ownership and agree on next steps. Online, led by a certified session leader. You receive an invoice after we agree on the date. | Request a workshop |

Kop van de sectie: "Five steps. Start where you are." Onder de vellen één regel: "All prices exclude VAT. For business customers."

Bedragen staan in de Engelse schrijfwijze (`€7,995`).

Indeling: de vijf vellen lezen als een ladder, in volgorde. Op een breed scherm staat er nooit één vel alleen op een rij. Drie boven en twee onder is goed, vijf op een rij ook als het past. Op een telefoon staan ze onder elkaar.

Waar de knoppen heen gaan:

- Stap 1: het bestaande downloadformulier (`#poster`).
- Stap 2: de guidepagina (`/workshop-guide`).
- Stap 3: het formulier hieronder, met "wachtlijst" voorgekozen (`#waitlist`).
- Stap 4: het afrekenen.
- Stap 5: het formulier hieronder, met "aanvraag" voorgekozen (`#request`).

De prijzen en de volgorde van de stappen staan op één plek in `shared/`, zodat de pagina en de endpoints dezelfde bron lezen.

### Wachtlijst en aanvraag (stap 3 en 5)

Eén formuliersectie op de BMAI-pagina, onder de sectie over de app, met twee keuzes: "Join the waitlist for the online tool" en "Request a facilitated workshop". Wie via stap 3 of via de knop in de sectie over de app komt, krijgt de wachtlijst voorgekozen. Wie via stap 5 of een andere knop "Request a workshop" komt, krijgt de aanvraag voorgekozen. De bezoeker kan wisselen.

Velden: voornaam, achternaam, zakelijk e-mailadres, bedrijf (verplicht, want alleen zakelijke klanten), functie (optioneel), verplichte toestemming om de aanvraag te bewaren, optionele toestemming voor updates. Na verzenden staat er op de plek van het formulier een bedankje.

Het formulier gebruikt het bestaande endpoint `api/bmai-enquiry.ts`. Dat zet een aanvraag als `bmai_enquiry` in de leads-tab van het CRM en stuurt een mail. Twee uitbreidingen, beide zo dat de bestaande pagina op `www.eclectik.co` exact hetzelfde blijft werken:

- Een extra soort interesse voor de begeleide workshop, zodat de mail zegt waar het om gaat. De wachtlijst gebruikt de bestaande soort `app`. Het CRM staat in een andere repo; of het de nieuwe soort aanneemt, is daar na te gaan voor het domein openbaar wordt. Tot die tijd gaat er vanaf het BMAI-domein niets naar het CRM. Ook daarna raakt een aanvraag niet kwijt: mislukt de rij in het CRM, dan komt hij als mail binnen met de melding dat de rij ontbreekt. Zo werkt het endpoint nu al.
- Dezelfde testbron als het downloadformulier: stuurt het formulier `site: "letsbmai"` mee, dan gaat er alleen een mail uit met `[letsbmai test]` in het onderwerp en gaat er niets naar het CRM. Het formulier stuurt dat veld mee zolang `BMAI_VERBORGEN` aan staat.

De knoppen "Request a workshop" op de BMAI-pagina's (hero, ladder, guidepagina) en "Ask about early access" in de sectie over de app gaan nu naar het contactformulier van Eclectik. Op het BMAI-domein gaan ze voortaan naar dit formulier. De knop in de sectie over de app heet dan "Join the waitlist". Op de Eclectik-site zelf verandert niets.

### Afrekenen (stap 4)

```
"Book your seat"  ->  POST /api/bmai-checkout  ->  afrekenpagina van Stripe
                                                     |  betaald                  |  afgebroken
                                                     v                           v
                              www.letsbmai.com/workshop/thanks      www.letsbmai.com/#start

Stripe  ->  POST /api/stripe-webhook (ondertekend)  ->  mail aan Eclectik
```

`api/bmai-checkout.ts` maakt een betaalsessie en geeft het adres van de afrekenpagina terug; de pagina stuurt de bezoeker daarheen. Een formulier dat rechtstreeks naar Stripe doorstuurt, zoals in het codevoorbeeld, kan hier niet: de beveiligingsregel `form-action 'self'` in `vercel.json` houdt dat tegen. Het endpoint neemt niets over uit het verzoek: geen bedrag, geen aantal, geen terugkeeradres. Het aantal kiest de koper op de pagina van Stripe.

Het endpoint weigert, in deze volgorde:

1. Een aanroep die niet op het BMAI-domein binnenkomt. Op `www.eclectik.co` en `2027.eclectik.co` antwoordt het met 404, wat de methode ook is, alsof het niet bestaat. De host leest het uit `x-forwarded-host` en anders uit `Host`, zoals `api/review-start.ts` dat doet.
2. Alles behalve POST (405).
3. Een ontbrekende sleutel of een ontbrekend prijs-id (503).
4. Een sleutel die geen testsleutel is, zolang de schakelaar voor live uit staat (503, met een logregel zonder de sleutel).

Bij een weigering of een fout van Stripe ziet de bezoeker een melding dat boeken nu niet lukt, met het verzoek te mailen.

De lijst met BMAI-hosts staat nu in de client (`client/src/site2027/host.ts`), en daar kan `api/` niet bij. De lijst verhuist naar `shared/`. `host.ts` geeft hem door, zodat de bestaande imports blijven werken, net als de test die de lijst gelijk houdt met `client/index.html` en `vercel.json`.

De betaalsessie, met de parameternamen zoals Stripe ze op 14 december 2026 documenteert. De bouwer controleert ze tegen de types van het geïnstalleerde `stripe`-pakket.

| Instelling | Waarde | Waarom |
|---|---|---|
| `mode` | `payment` | Eenmalige betaling |
| `ui_mode` | niet meegeven | De pagina van Stripe is de standaard |
| `line_items` | De prijs uit `STRIPE_WORKSHOP_PRICE_ID`, aantal 1 | De prijs staat in Stripe |
| `adjustable_quantity` | aan, minimaal 1, maximaal 10 | Meerdere plekken in één keer |
| `name_collection.business` | aan, verplicht | Bedrijfsnaam |
| `tax_id_collection` | aan, `required: "if_supported"` | Btw-nummer |
| `billing_address_collection` | `required` | Nodig voor de btw en de factuur |
| `customer_creation` | `always` | Het btw-nummer hoort bij een klant |
| `invoice_creation` | aan | Een betaalde factuur per bestelling |
| `automatic_tax` | aan als `STRIPE_AUTOMATIC_TAX` op `1` staat, anders uit | Zie Btw |
| `allow_promotion_codes` | aan | Voor de latere korting |
| `metadata` | het product en de bron | Zodat de webhook weet dat de sessie van ons is |
| `success_url` | `https://www.letsbmai.com/workshop/thanks` | Vast adres, niet uit het verzoek |
| `cancel_url` | `https://www.letsbmai.com/#start` | Vast adres, niet uit het verzoek |

Niet overgenomen uit het codevoorbeeld: het telefoonnummer (niet nodig) en het bewaren van de betaalmethode (een eenmalige zakelijke aankoop).

Het pakket is nog niet geïnstalleerd, dus de namen zijn nog niet tegen de types gecontroleerd. Kent de geïnstalleerde versie `name_collection` niet, dan vraagt de afrekenpagina de bedrijfsnaam met een verplicht eigen tekstveld (`custom_fields`). De bedrijfsnaam is in beide gevallen verplicht.

Het pakket `stripe` komt erbij als dependency. Het wordt alleen in `api/` gebruikt en komt nooit in de client-bundel.

### De melding van Stripe (webhook)

`api/stripe-webhook.ts` ontvangt de meldingen van Stripe.

- Het leest het verzoek ongewijzigd (de ruwe body) en controleert de kop `Stripe-Signature` met `STRIPE_WEBHOOK_SECRET`. Klopt de handtekening niet, dan antwoordt het met 400 en doet het niets.
- Het handelt `checkout.session.completed` en `checkout.session.async_payment_succeeded` af, en alleen als de metadata zegt dat het onze workshop is en de sessie niet onbetaald is (`payment_status` anders dan `unpaid`). Een boeking die door een kortingscode van 100% gratis is, meldt Stripe als `no_payment_required`; die krijgt dus ook een mail. Elke andere melding krijgt 200 en wordt genegeerd.
- Het stuurt één mail naar het bestaande meldingsadres (`CONTACT_TO_EMAIL`, via Resend, zoals de andere endpoints). In de mail: bedrijfsnaam, naam en e-mailadres van de koper, land, het opgegeven btw-nummer, aantal plekken, bedrag exclusief btw, de korting als er een kortingscode is gebruikt, btw en totaal, en een link naar de betaling in Stripe. Beantwoorden gaat naar de koper.
- Het aantal plekken staat niet in de melding zelf. Het endpoint vraagt de regels van de sessie bij Stripe op. Lukt dat niet, of komt er geen aantal uit, dan gaat de mail toch uit, met de bedragen en de opmerking dat het aantal in Stripe staat.
- Is het een testbetaling, dan begint het onderwerp met `[stripe test]`.
- Lukt de mail niet, dan antwoordt het met een fout, zodat Stripe de melding opnieuw stuurt. Zo raakt een betaalde bestelling niet kwijt. In testmodus probeert Stripe het maar een paar keer in enkele uren, live enkele dagen. In beide gevallen staat de mislukte melding in Stripe en is hij daar opnieuw te versturen.
- De koper krijgt geen mail van dit endpoint. (Vervangen op 15 december 2026: zie `2026-12-15-bmai-kopersmail-design.md`.)
- Stripe kan dezelfde melding vaker sturen. De mail krijgt het id van de melding mee als sleutel tegen dubbel verzenden, als Resend dat ondersteunt. Zo niet, dan is een zeldzame dubbele mail aanvaardbaar.

Er komt geen datastore bij. De bron van waarheid voor bestellingen is Stripe.

### Bedankpagina

`www.letsbmai.com/workshop/thanks`, alleen op het BMAI-domein, in brown paper. De pagina is statisch: hij vraagt niets op en toont geen bestelgegevens.

Tekstvoorstel: kop "Thank you. Your seat is booked." Daaronder: "We will email you within two working days to agree on a date. Your invoice arrives by email." En een knop "Back to BMAI".

Naar verwachting stuurt Stripe in testmodus geen mails aan kopers. De regel over de test (zie hieronder) zegt daarom op deze pagina ook dat er geen factuur wordt verstuurd. Bij de testbetaling blijkt of dat klopt.

De pagina staat altijd op noindex, ook als het domein later openbaar wordt.

### Testmodus en het slot op live

Eén gedeelde schakelaar in `shared/`, bijvoorbeeld `BMAI_BETALEN_LIVE`, die uit staat.

- Uit: het afrekenen werkt alleen met een sleutel die met `sk_test_` begint. Het vel van stap 4 en de bedankpagina tonen een regel dat dit een test is en dat er niet echt wordt betaald. Tekstvoorstel: "Test mode: no payment is taken and no invoice is sent." Stripe weigert in testmodus echte kaarten.
- Aan zetten is een besluit van Olivier en hoort niet bij dit werk.

### Btw

De workshop is online en voor bedrijven. Het uitgangspunt: Nederlandse klanten betalen 21%, en bij bedrijven elders in de EU met een btw-nummer wordt de btw verlegd. Dat is geen belastingadvies; de boekhouder van Olivier bevestigt het voor live.

Stripe kan dit zelf uitrekenen (Stripe Tax). Volgens de documentatie moet dat in het account aanstaan, met een adres en een Nederlandse btw-registratie; zonder registratie rekent Stripe 0% btw. Daarom is het een instelling:

- `STRIPE_AUTOMATIC_TAX` ontbreekt: geen btw-berekening. De testbetaling is dan precies EUR 495 per plek.
- `STRIPE_AUTOMATIC_TAX=1`: Stripe rekent de btw uit. Dit zet Olivier aan nadat hij Stripe Tax in de sandbox heeft ingesteld.

Stripe controleert bij het afrekenen alleen of het btw-nummer de juiste vorm heeft. De controle bij de belastingdienst gebeurt later en kan na de melding komen. De mail zegt daarom "opgegeven btw-nummer".

### Instellingen

| Naam | Geheim | Waar | Wie zet hem |
|---|---|---|---|
| `STRIPE_SECRET_KEY` | ja | `.env.local` (staat er), Vercel | In Vercel: Olivier |
| `STRIPE_WEBHOOK_SECRET` | ja | `.env.local`, Vercel | Ontstaat bij het aanmaken van de webhook. In Vercel: Olivier |
| `STRIPE_WORKSHOP_PRICE_ID` | nee | `.env.local`, Vercel | De bouwer, na akkoord |
| `STRIPE_AUTOMATIC_TAX` | nee | Vercel | Later, zie Btw |

Een geheime waarde zet de bouwer nooit in Vercel en toont hij nooit in de chat of in een logregel.

## Uitrol

Elke stap die buiten de werkmap iets verandert, wordt eerst aan Olivier voorgelegd.

1. Bouwen op de werkbranch. Tests groen. Lokaal in de browser: de ladder, het formulier en de bedankpagina, met onderschepte verzoeken.
2. De sandbox van Stripe inrichten, via de API met de testsleutel: het product "BMAI Sessionleader workshop" met een prijs van EUR 495 exclusief btw, en een webhook voor `https://www.letsbmai.com/api/stripe-webhook`. Het webhook-secret gaat rechtstreeks naar `.env.local` en wordt niet getoond.
3. Vercel: Olivier zet `STRIPE_SECRET_KEY` en `STRIPE_WEBHOOK_SECRET` bij Production. De bouwer zet het prijs-id.
4. Push naar `main`. Controle: `www.eclectik.co` en `2027.eclectik.co` ongewijzigd, het afrekenen antwoordt daar met 404, de ladder staat op `www.letsbmai.com`.
5. De testbetaling op `www.letsbmai.com` doet Olivier zelf, met de testkaart van Stripe. De bouwer controleert aan de kant van Stripe dat de sessie betaald is en dat de melding is afgeleverd. Olivier bevestigt de mail met `[stripe test]`.
6. Eén testinzending van de wachtlijst en één van de aanvraag: mails met `[letsbmai test]`.

## Voor live (later, niet in dit werk)

- De boekhouder bevestigt de btw. Stripe Tax in het live account, met de Nederlandse registratie.
- Olivier zet de live sleutel, het live prijs-id en het live webhook-secret in Vercel. Daarna gaat de schakelaar om.
- Algemene voorwaarden voor een zakelijke aankoop (annuleren, verzetten) en een link ernaar bij het afrekenen.
- De privacyverklaring noemt Stripe als verwerker.
- Uitzoeken of Stripe per aangemaakte factuur kosten rekent.
- Met de boekhouder afspreken hoe de facturen en betalingen uit Stripe in e-Boekhouden komen. Moet e-Boekhouden de factuur maken in plaats van Stripe, dan gaat `invoice_creation` uit; dat is één instelling in het afrekenen.
- In Stripe instellen dat kopers de factuur en het betaalbewijs per mail krijgen, en bij de eerste live bestelling nagaan dat het gebeurt.
- In de CRM-sessie nagaan dat het CRM de nieuwe soort interesse aanneemt.
- Logo en kleuren van de afrekenpagina, in te stellen in Stripe.
- Een betaalde bestelling als rij in het CRM.
- Het bedrag van de korting op de tool, als kortingscode.
- Vaste data en een maximum per datum, als die er komen.
- Het domein openbaar maken; dan gaan wachtlijst en aanvraag naar het CRM.

## Punten voor Olivier

- De teksten van de vijf stappen zijn een voorstel. Let op de naam "session leader": de pagina zegt elders "facilitator".
- De notitielaag voor reviewers draait niet op het BMAI-domein. Feedback op de ladder komt dus via de sessie of per mail.
- De btw-aanname bij de boekhouder nagaan voor live, en met hem afspreken hoe Stripe en e-Boekhouden op elkaar aansluiten.
- De koper krijgt geen bevestigingsmail van Eclectik zelf. Wil je die wel, dan komt er een tweede mail bij de melding van Stripe. (Vervangen op 15 december 2026: zie `2026-12-15-bmai-kopersmail-design.md`.)
- De drie extra vragen bij stap 2 en de pdf zijn nog niet aangeleverd.

## Wat de bouwer zelf beslist

- De opdeling in componenten en bestanden, en de namen ervan.
- De precieze indeling van de vijf vellen, binnen de regel hierboven.
- De vormgeving van de formuliersectie en de keuze tussen wachtlijst en aanvraag, in de brown-paperstijl.
- Hoe de testdubbels voor Stripe en Resend eruitzien.
- Of de ruwe body via een Web-standaard handler of via het uitzetten van de body-parser wordt gelezen.
- De naam van de extra soort interesse, van de schakelaar en van de gedeelde bestanden in `shared/`.
- Of het aantal plekken via de regels van de sessie wordt opgevraagd of via het ophalen van de sessie met de regels erbij.

## Bestanden die dit raakt

Verwacht, niet bindend:

- Nieuw: `shared/bmaiLadder.ts`, een bestand in `shared/` voor de BMAI-hosts, `api/bmai-checkout.ts`, `api/stripe-webhook.ts`, een hulpbestand in `api/` voor de Stripe-client, een formuliercomponent en een bedankpagina onder `client/src/site2027/pages/`, en de tests daarbij.
- Gewijzigd: `client/src/site2027/pages/bmai/data.ts`, `Sections.tsx`, `WorkshopApp.tsx`, `Hero.tsx`, `client/src/site2027/pages/Bmai2027.tsx`, `BmaiGuide2027.tsx`, `routes.ts`, `RouterBmai.tsx`, `links.ts`, `seo.ts`, `host.ts`, `api/bmai-enquiry.ts` met zijn test, `package.json` en de lockfile.
- Niet aangeraakt: `client/src/pages/Bmai.tsx`, `vercel.json`, `client/index.html`.
