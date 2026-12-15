# Bevestigingsmail aan de koper van de BMAI-workshop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** De koper van de workshop krijgt een bevestigingsmail, de afrekenpagina vraagt ook de naam van de persoon, en de melding aan Eclectik toont die naam en of de bevestiging is verstuurd.

**Architecture:** `bouwWorkshopSessie` vraagt naast de bedrijfsnaam de naam van de persoon. `api/_bmai-bestelmail.ts` krijgt een tweede bouwer, `bouwKopersMail`. De webhook stuurt eerst de bevestiging aan de koper (naar beste kunnen) en daarna de melding aan Eclectik, die de uitkomst vermeldt. Alleen een mislukte melding aan Eclectik geeft een 500.

**Tech Stack:** TypeScript, Vercel-functies in `api/` met Resend en `stripe` 23.x, vitest (omgeving `node`), React 19 voor de bedankpagina.

**Spec:** `docs/superpowers/specs/2026-12-15-bmai-kopersmail-design.md` (aanvulling op `docs/superpowers/specs/2026-12-14-bmai-ladder-stripe-design.md`)

## Global Constraints

- Nooit een em dash of en dash, nergens: niet in code, commentaar, tests, tekst of commitberichten.
- Commentaar en namen in het Nederlands, zoals de omliggende code. Tekst die een koper of ontvanger van een mail ziet is Engels en staat letterlijk in dit plan.
- `www.eclectik.co` en `2027.eclectik.co` veranderen niet. Niet aanraken: `client/src/pages/**`, `vercel.json`, `client/index.html`, `shared/bmaiLadder.ts`.
- Alleen testmodus. `BMAI_BETALEN_LIVE` blijft `false`. Open, lees of toon `.env.local` nooit. Tests gebruiken verzonnen waarden zoals `sk_test_dummy` en `whsec_test`. Geen sleutel, secret of e-mailadres van een koper in een logregel.
- `api/` is kale ESM: relatieve imports met `.js`. Elk bestand in `api/` zonder `_` vooraan wordt een openbaar endpoint; maak geen nieuw bestand in `api/` aan.
- Tests draaien in node, zonder netwerk: Stripe en Resend zijn dubbels, zoals in `api/stripe-webhook.test.ts`.
- Controle: `pnpm exec vitest run api/stripe-webhook.test.ts api/bmai-checkout.test.ts client/src/site2027/bmaiDomein.test.ts`, daarna `pnpm check` en `pnpm test`. `pnpm check` ziet `api/` niet, dus ook: `pnpm exec tsc --noEmit --skipLibCheck --strict --target es2022 --module nodenext --moduleResolution nodenext --types node api/_stripe.ts api/_bmai-bestelmail.ts api/stripe-webhook.ts`.
- Eén commit, in het Nederlands, `feat(bmai): ...`, afgesloten met `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Niet pushen.
- Controle op streepjes voor de commit: `git diff --cached | perl -CSD -ne 'print "$.:$_" if /^\+.*[\x{2013}\x{2014}]/'` geeft niets.

## Review Focus

1. **Een betaalde bestelling mag niet kwijtraken.** Mislukt de bevestiging aan de koper (fout van Resend of een exception), dan gaat de melding aan Eclectik toch uit en antwoordt de webhook 200. Alleen een mislukte melding aan Eclectik geeft 500.
2. **Geen e-mailadres van de koper.** Dan gaat er precies één mail uit (de melding), met de regel dat er geen bevestiging is verstuurd.
3. **Wat de koper intypt staat ontsnapt in beide mails**: naam van de persoon en bedrijfsnaam met HTML erin.
4. **Wat geen mail oplevert, levert er nog steeds geen op**: ander product, onbetaalde sessie, andere soort gebeurtenis, verkeerde host, ongeldige handtekening. Ook geen bevestiging aan de koper.
5. **Oude sessies zonder naam van de persoon**: is het algemene naamveld gelijk aan de bedrijfsnaam, dan staat er bij "Name" `not provided` en begint de bevestiging met `Hello,`.

---

### Task 1: Naam van de persoon, bevestiging aan de koper en de melding bijwerken

**Files:**
- Modify: `api/_stripe.ts` (`bouwWorkshopSessie`)
- Modify: `api/bmai-checkout.test.ts` (de verwachting op `name_collection`, rond regel 157)
- Modify: `api/_bmai-bestelmail.ts`
- Modify: `api/stripe-webhook.ts`
- Modify: `api/stripe-webhook.test.ts`
- Modify: `client/src/site2027/pages/BmaiBedankt2027.tsx`
- Modify: `client/src/site2027/bmaiDomein.test.ts`

**Interfaces:**
- Consumes: `bedrag`, `bouwBestelMail` en de private `regel` in `api/_bmai-bestelmail.ts`; `sanitizeSubject` uit `./_mail-subject.js`; `escapeHtml` uit `./_html.js`.
- Produces (alles in `api/_bmai-bestelmail.ts`):
  - `export type Bevestiging = "sent" | "failed" | "no-address";`
  - `export function kopersNaam(sessie: Stripe.Checkout.Session): string` (lege tekst als de naam onbekend is)
  - `export function bouwKopersMail(invoer: { sessie: Stripe.Checkout.Session; plekken: number | null; livemode: boolean }): { to: string; subject: string; html: string } | null`
  - `bouwBestelMail` krijgt een verplicht extra invoerveld `bevestiging: Bevestiging`.

- [ ] **Step 1: Pas de test op de afrekensessie aan (eerst rood)**

In `api/bmai-checkout.test.ts` wordt de verwachting:

```ts
name_collection: {
  business: { enabled: true, optional: false },
  individual: { enabled: true, optional: false },
},
```

Run: `pnpm exec vitest run api/bmai-checkout.test.ts`. Expected: FAIL op `name_collection`.

- [ ] **Step 2: Vraag de naam van de persoon in `bouwWorkshopSessie`**

In `api/_stripe.ts` krijgt `name_collection` het veld `individual: { enabled: true, optional: false }` naast `business`. Verder verandert de sessie niet.

Run: `pnpm exec vitest run api/bmai-checkout.test.ts`. Expected: PASS.

- [ ] **Step 3: Schrijf de tests voor de mails en de webhook (eerst rood)**

In `api/stripe-webhook.test.ts`. De bevestiging aan de koper gaat als eerste uit, de melding aan Eclectik als tweede. Vervang de helper `mail()` door twee helpers die op de ontvanger zoeken, zodat de tests niet van de volgorde afhangen:

```ts
const mailAan = (adres: string) => sendMock.mock.calls.map(c => c[0]).find(m => m.to === adres);
const melding = () => mailAan("hello@eclectik.co");
const bevestiging = () => mailAan("marco@acme-corp.com");
```

Bestaande tests die `mail()` gebruikten, gebruiken `melding()`. Waar een test nu `toHaveBeenCalledTimes(1)` verwacht bij een geslaagde boeking met e-mailadres, wordt dat `2`. De sleutel van de melding blijft `{ idempotencyKey: "stripe-event-evt_1" }`; zoek die aanroep op de ontvanger en niet op positie.

Aangepaste verwachtingen in bestaande tests:
- De melding bevat `NL123456789B01` en bevat `eu_vat` niet.
- De melding bevat `<strong>Confirmation to buyer:</strong> sent`.
- "valt terug op collected_information, customer_email en name" blijft slagen: `name: "Backup Naam"` verschilt van het bedrijf en staat dus in de melding. De bevestiging gaat daar naar `backup@acme-corp.com`.

Nieuwe tests, met deze namen:

```ts
describe("api/stripe-webhook: de bevestiging aan de koper", () => {
  it("stuurt de koper een bevestiging met de gegevens van de boeking", ...)
  // 200; sendMock 2 keer; bevestiging(): from "site@eclectik.co", to "marco@acme-corp.com",
  // replyTo "hello@eclectik.co", subject "[test] Your BMAI Sessionleader workshop booking";
  // html bevat elk van: "Hi Marco de Vries,", "Thank you for booking the BMAI Sessionleader workshop.",
  // "Your 3 seats are booked.", "We will email you within two working days to agree on a date. The workshop is online.",
  // "Acme BV", "EUR 1,485.00", "EUR 311.85", "EUR 1,796.85", "Questions? Reply to this email.",
  // "Let's BMAI.", "The Eclectik team", "This is a test payment. No money was taken."
  // de tweede parameter van die aanroep is { idempotencyKey: "bmai-koper-cs_test_1" }

  it("stuurt de bevestiging voor de melding", ...)
  // sendMock.mock.calls[0][0].to is "marco@acme-corp.com", calls[1][0].to is "hello@eclectik.co"

  it("laat bij livemode het testvoorvoegsel en de testzin weg", ...)
  // subject "Your BMAI Sessionleader workshop booking"; html zonder "This is a test payment"

  it("schrijft een plek als Your seat is booked.", ...)   // regelsMock [{ quantity: 1 }]
  it("schrijft Your booking is confirmed. als het aantal onbekend is", ...)   // regelsMock gooit; geen regel "Seats" in de bevestiging
  it("begint met Hello, als de naam van de persoon ontbreekt", ...)
  // customer_details zonder individual_name en met name gelijk aan business_name:
  // bevestiging bevat "<p>Hello,</p>" en niet "Hi "; melding bevat "<strong>Name:</strong> not provided"

  it("toont de korting in de bevestiging", ...)   // total_details.amount_discount 14850 geeft "EUR 148.50" na "Discount"
  it("escapet wat van de koper komt in de bevestiging", ...)
  // individual_name XSS en business_name XSS: bevestiging bevat XSS_ESCAPED en niet XSS

  it("stuurt zonder e-mailadres alleen de melding", ...)
  // customer_details zonder email, geen customer_email: 200; sendMock 1 keer, naar "hello@eclectik.co";
  // melding bevat "<strong>Confirmation to buyer:</strong> NOT sent, no email address"

  it("geeft 200 en meldt het als de bevestiging een fout geeft", ...)
  // sendMock: eerste aanroep { data: null, error: { message: "nee" } }, tweede goed:
  // 200; melding bevat "<strong>Confirmation to buyer:</strong> NOT sent, please confirm by hand"

  it("geeft 200 en meldt het als de bevestiging gooit", ...)   // eerste aanroep rejects, tweede goed; zelfde verwachting

  it("geeft 500 als de melding mislukt terwijl de bevestiging lukte", ...)
  // eerste aanroep goed, tweede { error }: 500 { error: "Could not notify" }

  it("gebruikt geen gedachtestreepjes in de bevestiging", ...)   // subject en html zonder en dash en em dash
});
```

Vul de bestaande tests in "wat geen mail oplevert" en "de poort" niet anders in: `expect(sendMock).not.toHaveBeenCalled()` dekt daar ook de bevestiging. Pas "als de mail niet lukt" aan waar nodig: "geeft 500 bij een error van Resend" en "geeft 500 als Resend gooit" laten elke aanroep mislukken en verwachten nog steeds 500.

Run: `pnpm exec vitest run api/stripe-webhook.test.ts`. Expected: FAIL (onbekende functies en ontbrekende regels).

- [ ] **Step 4: Bouw `kopersNaam`, `bouwKopersMail` en de aangepaste melding in `api/_bmai-bestelmail.ts`**

`kopersNaam(sessie)`: de eerste gevulde van `customer_details.individual_name`, `collected_information.individual_name`, en `customer_details.name` als die verschilt van de bedrijfsnaam (`customer_details.business_name` of `collected_information.business_name`). Anders `""`.

`bouwKopersMail`: geeft `null` als er geen e-mailadres is (`customer_details.email`, anders `customer_email`). Anders:

- `to`: dat e-mailadres.
- `subject`: `sanitizeSubject(` + (`livemode` ? `""` : `"[test] "`) + `"Your BMAI Sessionleader workshop booking")`.
- `html`: deze alinea's in deze volgorde, samengevoegd met `"\n"`, alles van de koper door `escapeHtml`:

```html
<p>Hi {naam},</p>                      <!-- zonder naam: <p>Hello,</p> -->
<p>Thank you for booking the BMAI Sessionleader workshop. {zin}</p>
<p>We will email you within two working days to agree on a date. The workshop is online.</p>
<p><strong>Company:</strong> {bedrijf}</p>            <!-- weglaten als er geen bedrijfsnaam is -->
<p><strong>Seats:</strong> {plekken}</p>              <!-- weglaten als plekken null is -->
<p><strong>Amount excluding VAT:</strong> {bedrag(amount_subtotal)}</p>
<p><strong>Discount:</strong> {bedrag(amount_discount)}</p>   <!-- alleen als amount_discount > 0 -->
<p><strong>VAT:</strong> {bedrag(amount_tax)}</p>
<p><strong>Total:</strong> {bedrag(amount_total)}</p>
<p>Questions? Reply to this email.</p>
<p>Let's BMAI.<br>The Eclectik team</p>
<p>This is a test payment. No money was taken.</p>    <!-- alleen als livemode false is -->
```

`{zin}`: bij 1 plek `Your seat is booked.`, bij meer `Your {n} seats are booked.`, bij onbekend aantal `Your booking is confirmed.`

`bouwBestelMail` verandert zo:
- De regel "Name" toont `kopersNaam(sessie)`, of `not provided` als die leeg is.
- De regel "VAT number as entered" toont alleen de waarden van `tax_ids`, gescheiden door `, `, zonder het type ervoor.
- Nieuwe regel direct na "Stripe session": `Confirmation to buyer` met `sent` bij `"sent"`, `NOT sent, please confirm by hand` bij `"failed"` en `NOT sent, no email address` bij `"no-address"`.

- [ ] **Step 5: Stuur de bevestiging vanuit `api/stripe-webhook.ts`**

Na de controle op de Resend-instellingen en voor de melding:

1. `bouwKopersMail({ sessie, plekken, livemode: event.livemode })`. Is het resultaat `null`, dan is de uitkomst `"no-address"`.
2. Anders versturen met `{ from, to: koper.to, replyTo: to, subject, html }` (waarbij `to` het meldingsadres `CONTACT_TO_EMAIL` is) en als tweede parameter `{ idempotencyKey: \`bmai-koper-${sessie.id}\` }`. Geeft Resend een `error` of gooit de aanroep, dan `console.error("stripe-webhook: bevestiging aan de koper mislukt", ...)` met alleen de foutmelding en nooit het e-mailadres, en de uitkomst is `"failed"`. Anders `"sent"`.
3. De melding aan Eclectik gaat daarna uit zoals nu, met `bevestiging` als extra invoer voor `bouwBestelMail`. Haar sleutel, foutafhandeling en de 500 bij mislukken blijven gelijk.

Een commentaarregel legt uit waarom de bevestiging de webhook niet laat mislukken: de melding is de garantie dat geen bestelling kwijtraakt, en een herhaling door Stripe om de bevestiging kan de melding niet beter maken.

Run: `pnpm exec vitest run api/stripe-webhook.test.ts api/bmai-checkout.test.ts`. Expected: PASS.

- [ ] **Step 6: De bedankpagina**

In `client/src/site2027/pages/BmaiBedankt2027.tsx` wordt de alinea:

```
A confirmation is on its way to your inbox. We will email you within two working days to agree on a date. Your invoice arrives by email.
```

In `client/src/site2027/bmaiDomein.test.ts` komt bij de test op de bedankpagina de verwachting dat de bron `A confirmation is on its way to your inbox.` bevat.

Run: `pnpm exec vitest run client/src/site2027/bmaiDomein.test.ts`. Expected: PASS.

- [ ] **Step 7: Volledige controle**

Run: `pnpm check`, `pnpm test` en de `tsc`-opdracht voor `api/` uit de Global Constraints. Expected: alles groen, geen typefouten.

- [ ] **Step 8: Commit**

```bash
git add api/_stripe.ts api/bmai-checkout.test.ts api/_bmai-bestelmail.ts api/stripe-webhook.ts api/stripe-webhook.test.ts client/src/site2027/pages/BmaiBedankt2027.tsx client/src/site2027/bmaiDomein.test.ts
git commit -m "feat(bmai): bevestigingsmail aan de koper en de naam van de persoon bij het afrekenen"
```

Het commitbericht krijgt een korte toelichting en de regel `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
