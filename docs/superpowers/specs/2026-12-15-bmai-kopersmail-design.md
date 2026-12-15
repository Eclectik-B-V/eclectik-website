# Bevestigingsmail aan de koper van de BMAI-workshop: kort ontwerp

Aanvulling op `docs/superpowers/specs/2026-12-14-bmai-ladder-stripe-design.md`. Goedgekeurd door Olivier op 15 december 2026 ("Ja, bouw dat").

## Waarom

Na de eerste testbetaling op `www.letsbmai.com` kreeg Eclectik de melding, maar de koper kreeg niets. Het eerste ontwerp liet de bevestiging over aan de bedankpagina, en Stripe mailt klanten niet in de testomgeving. Wie EUR 495 betaalt, hoort een bevestiging in zijn postvak te krijgen.

Uit dezelfde test bleek dat de melding aan Eclectik bij "Name" de bedrijfsnaam herhaalt: de afrekenpagina vraagt alleen de bedrijfsnaam, en Stripe vult het algemene naamveld dan met het bedrijf.

## Wat het wordt

1. **De afrekenpagina vraagt ook de naam van de persoon.** Verplicht, naast de bedrijfsnaam.
2. **De koper krijgt een bevestigingsmail** bij dezelfde geverifieerde melding van Stripe. Engels, in de toon van de BMAI-pagina. Antwoorden komen bij het meldingsadres van Eclectik uit. In testmodus staat erin dat het een testbetaling is.
3. **De melding aan Eclectik** toont de naam van de persoon (nooit meer het bedrijf op die regel), het btw-nummer zonder het type ervoor, en of de bevestiging aan de koper is verstuurd.
4. **De bedankpagina** zegt dat er een bevestiging onderweg is.

## Aanpakken

- **Eigen mail vanuit de webhook (gekozen).** Dezelfde melding, dezelfde mailprovider, werkt ook in testmodus en de tekst is van Eclectik.
- **Alleen de mails van Stripe.** Stripe mailt in de testomgeving niet, en de tekst is die van Stripe. Kan er live naast bestaan voor de factuur; dat is een instelling in Stripe en geen onderdeel van dit werk.
- **Bevestiging vanaf de bedankpagina.** De pagina is bewust statisch en kent de koper niet. Valt af.

## Hoe het werkt

- Volgorde in de webhook: eerst de bevestiging aan de koper, daarna de melding aan Eclectik. De melding vermeldt de uitkomst van de bevestiging.
- De bevestiging is naar beste kunnen, zoals de bestaande bevestigingen in `api/waitlist.ts` en `api/event-registration.ts`: mislukt ze, dan komt dat in de log en in de melding aan Eclectik, en de webhook antwoordt gewoon goed. Alleen een mislukte melding aan Eclectik geeft een 500, zoals nu, zodat Stripe opnieuw stuurt. Zo raakt een betaalde bestelling nooit kwijt en ontstaat er geen herhaallus om de bevestiging.
- Dubbel verzenden wordt tegengehouden met een eigen sleutel per sessie voor de bevestiging; de sleutel van de melding blijft per gebeurtenis.
- Zonder e-mailadres van de koper gaat er geen bevestiging uit; de melding zegt dat.
- Geen regel over de factuur in de bevestiging: of Stripe live een factuur mailt, hangt van een instelling in Stripe af.

## Niet in dit werk

De instelling in Stripe voor klantmails, een factuur als bijlage of link, en een agenda-uitnodiging. `www.eclectik.co` en `2027.eclectik.co` veranderen niet. Alles blijft in testmodus.

## Keuzes van de bouwer (Claude), te corrigeren door Olivier

- De tekst van de bevestiging en het onderwerp.
- De afsluiting "Let's BMAI. The Eclectik team".
- De zin op de bedankpagina.
