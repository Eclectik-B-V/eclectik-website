# BMAI-ladder met betalen via Stripe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Op `www.letsbmai.com` staat een ladder van vijf stappen met prijzen; stap 4 rekent direct af via Stripe Checkout in testmodus en komt via een geverifieerde webhook als mail binnen; stap 3 en 5 hebben een eigen formulier.

**Architecture:** De ladder (stappen, prijzen, schakelaar voor live) en de BMAI-hosts staan in `shared/`, zodat de pagina en de endpoints dezelfde bron lezen. Twee nieuwe Vercel-functies: `api/bmai-checkout.ts` maakt een Checkout-sessie en `api/stripe-webhook.ts` controleert de handtekening en mailt. Beide werken alleen op een BMAI-host en alleen met een testsleutel zolang `BMAI_BETALEN_LIVE` uit staat. Het bestaande `api/bmai-enquiry.ts` krijgt een testbron en een vierde soort interesse voor de formulieren op het BMAI-domein.

**Tech Stack:** React 19, Vite, wouter, TypeScript, Tailwind v4, vitest (omgeving `node`), Vercel-functies in `api/` met zod en Resend, `stripe` 23.x (API-versie 2026-11-18).

**Spec:** `docs/superpowers/specs/2026-12-14-bmai-ladder-stripe-design.md`

## Global Constraints

- Nooit een em dash of en dash, nergens: niet in code, commentaar, tests, tekst of commitberichten. Het euroteken mag alleen in de ladder (prijzen).
- Commentaar en namen in het Nederlands, zoals de omliggende code. Tekst die een bezoeker of ontvanger van een mail ziet is Engels en staat letterlijk in dit plan.
- `www.eclectik.co` en `2027.eclectik.co` veranderen niet. Niet aanraken: `client/src/pages/**`, `vercel.json`, `client/index.html`, `api/review-start.ts`. Het oude formulier op www stuurt geen `site` naar `/api/bmai-enquiry` en krijgt exact het gedrag van nu.
- Alleen testmodus. `BMAI_BETALEN_LIVE` blijft `false`. Open, lees of toon `.env.local` nooit. Tests gebruiken verzonnen waarden zoals `sk_test_dummy` en `whsec_test`. Geen sleutel of secret in git, in een logregel of in de client-bundel; `stripe` wordt alleen in `api/` geimporteerd.
- `api/` is kale ESM: relatieve imports met `.js`, gedeelde code als `../shared/naam.js`. Elk bestand in `api/` zonder `_` vooraan wordt een openbaar endpoint; hulpbestanden krijgen een `_`.
- Tests draaien in node, zonder jsdom en zonder netwerk: Stripe, Resend en het CRM zijn dubbels. Per taak: `pnpm exec vitest run <bestanden>`, daarna `pnpm check` en `pnpm test`.
- `pnpm check` ziet `api/` niet. Taken die `api/` raken draaien ook: `pnpm exec tsc --noEmit --skipLibCheck --strict --target es2022 --module nodenext --moduleResolution nodenext --types node <de gewijzigde api-bestanden>`. Werkt die opdracht niet zoals hij staat, pas dan de vlaggen aan tot de bestanden echt worden gecontroleerd en meld wat je draaide.
- Brown-paperstijl uit `client/src/site2027/pages/bmai/papier.tsx` (`KRAFT`, `STIPPEL`, `SCHADUW`, `Tape`, klassen `bmai-vel`, `bmai-postit`). Navy in plaats van rood of grijs op het bruin.
- Links via `LINKS`, knoppen meten met `trackCTAClick(label, plek)` uit `@/lib/tracking`.
- Commit per taak, in het Nederlands, `feat(bmai): ...`, afgesloten met `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Niet pushen.
- Controle op streepjes voor elke commit: `git diff --cached | perl -CSD -ne 'print "$.:$_" if /^\+.*[\x{2013}\x{2014}]/'` geeft niets.

## Review Focus

1. **Geen testsleutel terwijl live uit staat** (`sk_live_...`): het afrekenen geeft 503, roept Stripe niet aan en de sleutel staat in geen enkele logregel. Test in Task 3.
2. **Aanroep op een Eclectik-host** (`www.eclectik.co`, `2027.eclectik.co`, geen host): 404 bij elke methode, ook GET, voor het afrekenen en voor de webhook. Een host met hoofdletters, poort of punt erachter telt wel als BMAI-host. Tests in Task 3 en 4.
3. **Een melding die niet van Stripe komt of niet over de workshop gaat**: gewijzigde body, ontbrekende handtekening, ander product in hetzelfde account, sessie die nog niet betaald is. Geen mail. Test in Task 4.
4. **Een betaalde bestelling mag niet kwijtraken**: mislukt de mail, dan 500 zodat Stripe opnieuw stuurt; mislukt het opvragen van het aantal, dan gaat de mail toch uit; dezelfde melding twee keer geeft dezelfde sleutel tegen dubbel verzenden. Test in Task 4.
5. **Het oude formulier op www**: een aanvraag zonder `site` gaat nog naar CRM en mail met hetzelfde onderwerp; met `site` gaat er niets naar het CRM. Wat een bezoeker of koper invult, staat ontsnapt in de mail. Tests in Task 2 en 4.
6. **De browser volgt alleen een adres van Stripe**: een antwoord met een ander adres dan `https://checkout.stripe.com/...` stuurt de bezoeker nergens heen. Test in Task 6.

---

### Task 1: Gedeelde bron voor ladder en hosts

**Files:**
- Create: `shared/bmaiSite.ts`, `shared/bmaiLadder.ts`, `shared/bmaiLadder.test.ts`
- Modify: `client/src/site2027/host.ts` (BMAI_HOSTS, BMAI_ORIGIN en isBmaiHost verhuizen), `client/src/site2027/hostSync.test.ts` (alleen het kopcommentaar)

**Interfaces:**
- Produces, `shared/bmaiSite.ts`:
  - `export const BMAI_HOSTS = ["www.letsbmai.com", "letsbmai.com"] as const;`
  - `export const BMAI_ORIGIN = "https://www.letsbmai.com";`
  - `export function isBmaiHost(hostname: string): boolean` (zelfde gedrag als nu in `host.ts`: kleine letters, punt erachter weg)
- Produces, `shared/bmaiLadder.ts`:
  - `export const BMAI_BETALEN_LIVE: boolean = false;`
  - `export type BmaiStapId = "canvas" | "guide" | "tool" | "workshop" | "facilitated";`
  - `export const BMAI_LADDER: readonly { nr: number; id: BmaiStapId; prijsEur: number }[]` met in deze volgorde: canvas 0, guide 0, tool 395, workshop 495, facilitated 7995
  - `export function prijsLabel(prijsEur: number): string` (0 geeft `"Free"`, anders het euroteken met Engelse duizendtallen: `"€395"`, `"€7,995"`)
  - `export function pilTekst(id: BmaiStapId): string` (nummer met twee cijfers, middenpunt U+00B7, prijslabel: `"03 · €395"`)
  - `export const WORKSHOP_PLEKKEN = { min: 1, max: 10 } as const;`
  - `export const WORKSHOP_PRODUCT = "bmai-sessionleader-workshop";`
  - `export const WORKSHOP_BEDANKT_PAD = "/workshop/thanks";`
  - `export const WORKSHOP_ANNULEER_PAD = "/#start";`

- [ ] **Step 1: Schrijf de falende test `shared/bmaiLadder.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import * as host from "../client/src/site2027/host";
import { BMAI_BETALEN_LIVE, BMAI_LADDER, WORKSHOP_ANNULEER_PAD, WORKSHOP_BEDANKT_PAD, WORKSHOP_PLEKKEN, WORKSHOP_PRODUCT, pilTekst, prijsLabel } from "./bmaiLadder";
import { BMAI_HOSTS, BMAI_ORIGIN, isBmaiHost } from "./bmaiSite";

describe("BMAI-ladder", () => {
  it("heeft de vijf stappen met de prijzen van 1 december 2026", () => {
    expect(BMAI_LADDER.map((s) => [s.nr, s.id, s.prijsEur])).toEqual([
      [1, "canvas", 0], [2, "guide", 0], [3, "tool", 395], [4, "workshop", 495], [5, "facilitated", 7995],
    ]);
  });
  it("schrijft prijzen op zijn Engels", () => {
    expect(prijsLabel(0)).toBe("Free");
    expect(prijsLabel(395)).toBe("€395");
    expect(prijsLabel(7995)).toBe("€7,995");
  });
  it("maakt de pil van nummer en prijs", () => {
    expect(pilTekst("canvas")).toBe("01 · Free");
    expect(pilTekst("workshop")).toBe("04 · €495");
    expect(pilTekst("facilitated")).toBe("05 · €7,995");
  });
  it("staat niet op live en kent de grenzen van de workshop", () => {
    expect(BMAI_BETALEN_LIVE).toBe(false);
    expect(WORKSHOP_PLEKKEN).toEqual({ min: 1, max: 10 });
    expect(WORKSHOP_PRODUCT).toBe("bmai-sessionleader-workshop");
    expect(WORKSHOP_BEDANKT_PAD).toBe("/workshop/thanks");
    expect(WORKSHOP_ANNULEER_PAD).toBe("/#start");
  });
});

describe("BMAI-hosts in shared", () => {
  it("host.ts geeft dezelfde lijst en functie door", () => {
    expect(host.BMAI_HOSTS).toBe(BMAI_HOSTS);
    expect(host.BMAI_ORIGIN).toBe(BMAI_ORIGIN);
    expect(host.isBmaiHost).toBe(isBmaiHost);
  });
  it("herkent de hosts met hoofdletters en een punt erachter", () => {
    expect(isBmaiHost("WWW.LetsBMAI.com.")).toBe(true);
    expect(isBmaiHost("www.eclectik.co")).toBe(false);
    expect(isBmaiHost("letsbmai.com.evil.com")).toBe(false);
  });
});
```

- [ ] **Step 2: Draai de test en zie hem falen**

Run: `pnpm exec vitest run shared/bmaiLadder.test.ts`. Expected: FAIL, de modules bestaan nog niet.

- [ ] **Step 3: Maak `shared/bmaiSite.ts` en `shared/bmaiLadder.ts`** met de interfaces hierboven. In `host.ts` vervallen de drie definities en komt er `export { BMAI_HOSTS, BMAI_ORIGIN, isBmaiHost } from "@shared/bmaiSite";`; het commentaar bij de lijst (ook met de hand in `client/index.html`) verhuist mee naar `shared/bmaiSite.ts`. In `host.ts` blijft `isBmaiSite()` staan en gebruikt die de doorgegeven functie. Werk in `hostSync.test.ts` alleen het kopcommentaar bij: de lijst staat nu in `shared/bmaiSite.ts`.

- [ ] **Step 4: Draai de tests**

Run: `pnpm exec vitest run shared/bmaiLadder.test.ts client/src/site2027/host.test.ts client/src/site2027/hostSync.test.ts client/src/site2027/links.test.ts`, daarna `pnpm check` en `pnpm test`. Expected: alles PASS.

- [ ] **Step 5: Commit** `feat(bmai): ladder en BMAI-hosts als gedeelde bron`

---

### Task 2: Aanvragen vanaf het BMAI-domein in `api/bmai-enquiry.ts`

**Files:**
- Create: `api/_testbron.ts`
- Modify: `api/bmai-enquiry.ts`, `api/bmai-enquiry.test.ts`, `api/bmai-poster.ts` (alleen: `TESTBRONNEN` importeren in plaats van zelf definieren)

**Interfaces:**
- Produces, `api/_testbron.ts`: `export const TESTBRONNEN = { "2027": { label: "[2027 test] ", host: "2027.eclectik.co" }, letsbmai: { label: "[letsbmai test] ", host: "www.letsbmai.com" } } as const;` en `export type Testbron = keyof typeof TESTBRONNEN;`
- Produces, body van `POST /api/bmai-enquiry`: bestaande velden plus `interest: "organisation" | "partner" | "app" | "facilitated"` en optioneel `site: "2027" | "letsbmai"`.

- [ ] **Step 1: Schrijf de falende tests** in `api/bmai-enquiry.test.ts`, in de stijl van de bestaande blokken (zie ook de testbronblokken in `api/bmai-poster.test.ts`):
  - `interest: "facilitated"` wordt aangenomen; de mail noemt `A BMAI Facilitated Workshop` in onderwerp en body; het CRM krijgt `interest: "facilitated"`.
  - De bestaande test voor een onbekende interesse (`"book"`) blijft 400 geven; hernoem hem naar "buiten de vier".
  - Met `site: "letsbmai"`: status 200 `{ ok: true }`, `fetch` (CRM) niet aangeroepen, onderwerp begint met `[letsbmai test] BMAI enquiry: `, de body bevat `<strong>Test:</strong> submitted on www.letsbmai.com, not stored in the CRM.` en niet `In the leads tab`.
  - Met `site: "2027"`: zelfde, met `[2027 test] ` en `2027.eclectik.co`.
  - Met `site: "letsbmai"` en een mail die mislukt: 502 `{ error: "Could not store the enquiry" }`.
  - Met `site: "staging"`: 400, geen CRM, geen mail.
  - Zonder `site` (het formulier op www): CRM wel aangeroepen, onderwerp exact `BMAI enquiry: Marco de Vries, Becoming a BMAI partner`, body bevat `In the leads tab` en niet `Test:`.

- [ ] **Step 2: Draai ze en zie ze falen.** Run: `pnpm exec vitest run api/bmai-enquiry.test.ts`.

- [ ] **Step 3: Pas het endpoint aan.**
  - `api/_testbron.ts` krijgt `TESTBRONNEN`; `api/bmai-poster.ts` importeert het uit `./_testbron.js` en verliest zijn eigen kopie. Verder verandert daar niets.
  - `INTERESTS` krijgt `facilitated: "A BMAI Facilitated Workshop"`. Werk het commentaar bij: de oude pagina (`client/src/pages/Bmai.tsx`) biedt bewust drie van de vier aan.
  - `BodySchema` krijgt `site: z.enum(["2027", "letsbmai"]).optional()`.
  - Met `site`: geen CRM-aanroep; de mail krijgt het label voor het onderwerp en de testregel in plaats van de regel over de leads-tab, op dezelfde manier als `sendNotification` in `api/bmai-poster.ts`; mislukt de mail, dan 502.
  - Zonder `site`: het gedrag van nu, ongewijzigd.

- [ ] **Step 4: Draai de tests en de typecontrole**

Run: `pnpm exec vitest run api/bmai-enquiry.test.ts api/bmai-poster.test.ts`, de losse `tsc`-opdracht uit de Global Constraints op `api/bmai-enquiry.ts api/bmai-poster.ts`, daarna `pnpm check` en `pnpm test`. Expected: alles PASS.

- [ ] **Step 5: Commit** `feat(bmai): aanvragen vanaf het BMAI-domein als testmail en de soort facilitated`

---

### Task 3: Afrekenen met Stripe Checkout

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml` (`pnpm add stripe@^23.3.0`)
- Create: `api/_host.ts`, `api/_stripe.ts`, `api/bmai-checkout.ts`, `api/bmai-checkout.test.ts`

**Interfaces:**
- Consumes: `isBmaiHost`, `BMAI_ORIGIN` uit `../shared/bmaiSite.js`; `BMAI_BETALEN_LIVE`, `WORKSHOP_PLEKKEN`, `WORKSHOP_PRODUCT`, `WORKSHOP_BEDANKT_PAD`, `WORKSHOP_ANNULEER_PAD` uit `../shared/bmaiLadder.js`.
- Produces, `api/_host.ts`: `export function publiekeHost(headers: Record<string, string | string[] | undefined>): string`. Leest `x-forwarded-host` en anders `host`; eerste waarde, kleine letters, zonder poort en zonder punt erachter. Zelfde regel als `requestHost` in `api/review-start.ts`, dat je niet aanraakt.
- Produces, `api/_stripe.ts`:
  - `export type StripeInstelling = { ok: true; stripe: Stripe } | { ok: false; reden: "geen-sleutel" | "geen-testsleutel" };`
  - `export function stripeUitEnv(live: boolean = BMAI_BETALEN_LIVE): StripeInstelling`. Leest `process.env.STRIPE_SECRET_KEY` (getrimd). Leeg: `geen-sleutel`. Niet live en de sleutel begint niet met `sk_test_`: `geen-testsleutel`. Anders `new Stripe(sleutel)`.
  - `export function bouwWorkshopSessie(opties: { prijsId: string; automatischeBtw: boolean }): Stripe.Checkout.SessionCreateParams`
- Produces, `POST /api/bmai-checkout`: zonder body. Antwoord 200 `{ url: string }`.

`bouwWorkshopSessie` geeft precies dit terug (met `automatic_tax: { enabled: true }` erbij als `automatischeBtw` waar is, anders ontbreekt de sleutel):

```ts
{
  mode: "payment",
  line_items: [{ price: prijsId, quantity: 1, adjustable_quantity: { enabled: true, minimum: 1, maximum: 10 } }],
  name_collection: { business: { enabled: true, optional: false } },
  tax_id_collection: { enabled: true, required: "if_supported" },
  billing_address_collection: "required",
  customer_creation: "always",
  invoice_creation: { enabled: true },
  allow_promotion_codes: true,
  metadata: { product: "bmai-sessionleader-workshop", bron: "letsbmai" },
  success_url: "https://www.letsbmai.com/workshop/thanks",
  cancel_url: "https://www.letsbmai.com/#start",
}
```

De waarden komen uit de gedeelde constanten, niet als losse tekst. `ui_mode` gaat niet mee (de gehoste pagina is de standaard).

Het endpoint, in deze volgorde:
1. `Cache-Control: no-store`.
2. Host geen BMAI-host: 404 `{ error: "Not found" }`, bij elke methode.
3. Geen POST: 405 `{ error: "Method not allowed" }`.
4. `STRIPE_WORKSHOP_PRICE_ID` leeg of `stripeUitEnv()` niet ok: 503 `{ error: "Checkout is not available" }`. Log welke instelling ontbreekt of geweigerd is, nooit een waarde.
5. `stripe.checkout.sessions.create(bouwWorkshopSessie({ prijsId, automatischeBtw: process.env.STRIPE_AUTOMATIC_TAX === "1" }))`. Lukt het en is er een `url`: 200 `{ url }`. Gooit Stripe of ontbreekt de `url`: 502 `{ error: "Could not start checkout" }`, met alleen `type` en `message` van de fout in het log.

Het endpoint leest `req.body` niet.

- [ ] **Step 1: Installeer het pakket.** Run: `pnpm add stripe@^23.3.0`. Expected: `stripe` staat onder `dependencies`.

- [ ] **Step 2: Schrijf de falende tests `api/bmai-checkout.test.ts`.** Dubbel voor het pakket `stripe` naar het voorbeeld van de `resend`-dubbel in `api/bmai-enquiry.test.ts`: een klasse met `checkout.sessions.create = createMock`. Gebruik `invoke` uit `./_test-helpers.js` met `headers: { host: ... }`. Zet met `vi.stubEnv` standaard `STRIPE_SECRET_KEY=sk_test_dummy` en `STRIPE_WORKSHOP_PRICE_ID=price_1`. Gevallen:
  - `host: "www.eclectik.co"` met GET en met POST, `host: "2027.eclectik.co"`, en zonder host: 404, `createMock` niet aangeroepen.
  - `x-forwarded-host: "WWW.LetsBMAI.com:443"` en `host: "letsbmai.com."` met POST: 200.
  - GET op `www.letsbmai.com`: 405.
  - Geen `STRIPE_SECRET_KEY`: 503. Geen `STRIPE_WORKSHOP_PRICE_ID`: 503.
  - `STRIPE_SECRET_KEY=sk_live_geheim123`: 503, `createMock` niet aangeroepen, en geen argument van `console.error` bevat `sk_live_geheim123`.
  - Goed geval: `createMock` geeft `{ url: "https://checkout.stripe.com/c/pay/cs_test_1" }`; antwoord 200 met die `url`; `createMock` een keer aangeroepen met exact `bouwWorkshopSessie({ prijsId: "price_1", automatischeBtw: false })`; kop `cache-control` is `no-store`.
  - Body `{ quantity: 500, success_url: "https://evil.example" }`: de parameters zijn dezelfde als in het goede geval.
  - `STRIPE_AUTOMATIC_TAX=1`: de parameters bevatten `automatic_tax: { enabled: true }`. Met `STRIPE_AUTOMATIC_TAX=true` en zonder de variabele ontbreekt `automatic_tax`.
  - `createMock` gooit: 502. `createMock` geeft `{ url: null }`: 502.
  - `bouwWorkshopSessie({ prijsId: "price_1", automatischeBtw: false })` is gelijk aan het object hierboven (letterlijk uitgeschreven in de test).

- [ ] **Step 3: Draai ze en zie ze falen.** Run: `pnpm exec vitest run api/bmai-checkout.test.ts`.

- [ ] **Step 4: Schrijf `api/_host.ts`, `api/_stripe.ts` en `api/bmai-checkout.ts`** volgens de interfaces en de volgorde hierboven. Handler in de vorm van de andere endpoints: `export default async function handler(req: VercelRequest, res: VercelResponse)`.

- [ ] **Step 5: Draai de tests en de typecontrole**

Run: `pnpm exec vitest run api/bmai-checkout.test.ts`, de losse `tsc`-opdracht op `api/bmai-checkout.ts api/_stripe.ts api/_host.ts`, daarna `pnpm check` en `pnpm test`. Expected: alles PASS, en de typecontrole kent elke parameternaam uit `bouwWorkshopSessie`. Kent het pakket een naam niet, stop dan en meld het: pas de naam niet op eigen gezag aan.

- [ ] **Step 6: Commit** `feat(bmai): afrekenen van de workshop via Stripe Checkout, alleen in testmodus`

---

### Task 4: De melding van Stripe als mail

**Files:**
- Create: `api/_bmai-bestelmail.ts`, `api/stripe-webhook.ts`, `api/stripe-webhook.test.ts`

**Interfaces:**
- Consumes: `publiekeHost` uit `./_host.js`; `stripeUitEnv` uit `./_stripe.js`; `isBmaiHost` uit `../shared/bmaiSite.js`; `WORKSHOP_PRODUCT` uit `../shared/bmaiLadder.js`; `sanitizeSubject`, `escapeHtml`.
- Produces, `api/_bmai-bestelmail.ts`:
  - `export function bedrag(centen: number | null | undefined, valuta: string | null | undefined): string` (`bedrag(148500, "eur")` geeft `"EUR 1,485.00"`; zonder bedrag `"unknown"`)
  - `export function bouwBestelMail(invoer: { sessie: Stripe.Checkout.Session; plekken: number | null; livemode: boolean }): { subject: string; html: string; replyTo: string | undefined }`
- Produces, `POST /api/stripe-webhook`: een Web-standaard handler, `export default { async fetch(request: Request): Promise<Response> { ... } }`, zodat de ruwe body met `await request.text()` wordt gelezen.

Het endpoint, in deze volgorde:
1. Host geen BMAI-host (uit `x-forwarded-host`, anders `host`, anders de host van `request.url`): 404, bij elke methode.
2. Geen POST: 405.
3. `STRIPE_WEBHOOK_SECRET` leeg of `stripeUitEnv()` niet ok: 503. Log welke instelling, nooit een waarde.
4. Geen kop `stripe-signature`, of `stripe.webhooks.constructEvent(ruweBody, handtekening, secret)` gooit: 400 `{ error: "Invalid signature" }`.
5. Een ander type dan `checkout.session.completed` of `checkout.session.async_payment_succeeded`: 200 `{ received: true }`, verder niets.
6. `metadata.product` van de sessie is niet `WORKSHOP_PRODUCT`, of `payment_status` is `"unpaid"`: 200 `{ received: true }`, verder niets. Elke andere status (`"paid"`, `"no_payment_required"` bij een kortingscode van 100%) gaat door.
7. Aantal plekken: de som van `quantity` uit `stripe.checkout.sessions.listLineItems(sessie.id)`. Gooit dat, of is de som 0, dan is het aantal `null` en gaat het verder.
8. Mail via Resend naar `CONTACT_TO_EMAIL`, van `CONTACT_FROM_EMAIL`, met `replyTo` uit de mail en als tweede argument `{ idempotencyKey: "stripe-event-" + event.id }`. Ontbrekende Resend-instellingen, een `error` in het antwoord of een worp: 500 `{ error: "Could not notify" }`.
9. 200 `{ received: true }`.

De mail:
- Bedrijf: `customer_details.business_name`, anders `collected_information.business_name`, anders `"(no company name)"`. Naam: `customer_details.individual_name`, anders `customer_details.name`. E-mail: `customer_details.email`, anders `customer_email`; dat is ook `replyTo`.
- Onderwerp, door `sanitizeSubject`: `BMAI workshop booking: <bedrijf>, <n> seats` (`1 seat` bij een; zonder aantal vervalt `, <n> seats`). Bij `livemode` onwaar staat er `[stripe test] ` voor.
- Body, alles wat van de koper komt door `escapeHtml`, een regel per gegeven met een vet label zoals in de andere mails: kop `New BMAI workshop booking`; `Company`; `Name`; `Email`; `Country` (`customer_details.address.country`); `VAT number as entered` (alle `tax_ids` als `type waarde`, of `not provided`); `Seats` (het aantal, of `see Stripe`); `Amount excluding VAT` (`amount_subtotal`); `Discount` (`total_details.amount_discount`, alleen als dat groter is dan 0); `VAT` (`total_details.amount_tax`); `Total` (`amount_total`); `Stripe payment` (het id van `payment_intent` met een link naar `https://dashboard.stripe.com/test/payments/<id>`, live zonder `test/`; zonder id vervalt de regel); `Stripe session` (het id).
- Slot: `Reply to this email to reach the buyer and agree on a date within two working days.` Bij een test daarna: `This is a test payment. No money was taken.`

- [ ] **Step 1: Schrijf de falende tests `api/stripe-webhook.test.ts`.** Maak de dubbel voor `stripe` zo dat `webhooks.constructEvent` en `webhooks.generateTestHeaderString` echt blijven en alleen `checkout.sessions.listLineItems` een dubbel is; geen netwerk. Teken elke body met `generateTestHeaderString({ payload, secret: "whsec_test" })`. Roep de handler aan met `new Request("https://www.letsbmai.com/api/stripe-webhook", { method: "POST", headers, body })`. Basisgebeurtenis: `id: "evt_1"`, `type: "checkout.session.completed"`, `livemode: false`, sessie `cs_test_1` met `payment_status: "paid"`, `metadata.product: "bmai-sessionleader-workshop"`, `customer_details` (`business_name: "Acme BV"`, `individual_name: "Marco de Vries"`, `email: "marco@acme-corp.com"`, `address.country: "NL"`, `tax_ids: [{ type: "eu_vat", value: "NL123456789B01" }]`), `amount_subtotal: 148500`, `total_details.amount_tax: 31185`, `amount_total: 179685`, `currency: "eur"`, `payment_intent: "pi_1"`; `listLineItems` geeft `{ data: [{ quantity: 3 }] }`. Gevallen:
  - Host `www.eclectik.co` met GET en met POST: 404, geen mail. GET op de BMAI-host: 405.
  - Geen `STRIPE_WEBHOOK_SECRET`: 503. `STRIPE_SECRET_KEY=sk_live_x`: 503.
  - Geen handtekening: 400. Handtekening van een andere body: 400. Handtekening met een ander secret: 400. Telkens geen mail.
  - Basisgeval: 200; een mail; onderwerp `[stripe test] BMAI workshop booking: Acme BV, 3 seats`; de body bevat `Acme BV`, `Marco de Vries`, `marco@acme-corp.com`, `NL`, `eu_vat NL123456789B01`, `EUR 1,485.00`, `EUR 311.85`, `EUR 1,796.85`, `pi_1`, `cs_test_1` en `This is a test payment`; `replyTo` is `marco@acme-corp.com`; het tweede argument van `send` is `{ idempotencyKey: "stripe-event-evt_1" }`.
  - `livemode: true`: het onderwerp begint met `BMAI workshop booking:`, de link bevat geen `test/` en de testzin ontbreekt.
  - Een plek (`quantity: 1`): `1 seat`.
  - `metadata.product: "iets-anders"`, geen metadata, en `payment_status: "unpaid"`: 200, geen mail.
  - `checkout.session.async_payment_succeeded` met een betaalde sessie: een mail. `checkout.session.expired`: 200, geen mail.
  - `listLineItems` gooit: toch een mail, onderwerp `[stripe test] BMAI workshop booking: Acme BV`, body bevat `see Stripe`.
  - Resend geeft `{ error }`: 500. Resend gooit: 500. Geen `RESEND_API_KEY`: 500.
  - `business_name` is de `XSS`-waarde uit `./_test-helpers.js`: de body bevat `XSS_ESCAPED` en niet `XSS`.
  - Onderwerp en body bevatten geen U+2013 of U+2014.
  - `bedrag(49500, "eur")` is `"EUR 495.00"`, `bedrag(null, "eur")` is `"unknown"`.

- [ ] **Step 2: Draai ze en zie ze falen.** Run: `pnpm exec vitest run api/stripe-webhook.test.ts`.

- [ ] **Step 3: Schrijf `api/_bmai-bestelmail.ts` en `api/stripe-webhook.ts`** volgens de interfaces en de volgorde hierboven.

- [ ] **Step 4: Draai de tests en de typecontrole**

Run: `pnpm exec vitest run api/stripe-webhook.test.ts`, de losse `tsc`-opdracht op `api/stripe-webhook.ts api/_bmai-bestelmail.ts`, daarna `pnpm check` en `pnpm test`. Expected: alles PASS.

- [ ] **Step 5: Commit** `feat(bmai): betaalde workshop komt via een geverifieerde Stripe-melding als mail binnen`

---

### Task 5: Formulier voor wachtlijst en aanvraag

**Files:**
- Create: `client/src/site2027/bmaiAanvraag.ts`, `client/src/site2027/bmaiAanvraag.test.ts`, `client/src/site2027/pages/bmai/AanvraagForm.tsx`
- Modify: `client/src/site2027/links.ts`, `client/src/site2027/links.test.ts`, `client/src/site2027/pages/Bmai2027.tsx`, `client/src/site2027/pages/bmai/WorkshopApp.tsx`, `client/src/site2027/pages/bmai/data.ts` (alleen `WORKSHOP_APP.knop` en `.regel`), `client/src/site2027/bmaiPagina.test.ts`

**Interfaces:**
- Consumes: `posterTestbron`, `Testbron` uit `./bmaiForm`; `BMAI_VERBORGEN`, `isBmaiSite`, `isSite2027` uit `./host`; het endpoint uit Task 2.
- Produces, `links.ts`: `PADEN.bmaiWaitlist = "/contact"`; `BMAI_PADEN.planWorkshop = "/#request"` en `BMAI_PADEN.bmaiWaitlist = "/#waitlist"`. Gevolg: op de oude site blijven beide `/contact`; op de nieuwe Eclectik-site met de schakelaar aan worden ze `https://www.letsbmai.com/#request` en `https://www.letsbmai.com/#waitlist`; op het BMAI-domein `/#request` en `/#waitlist`.
- Produces, `bmaiAanvraag.ts`:
  - `export type AanvraagKeuze = "waitlist" | "request";`
  - `export const AANVRAAG: Record<AanvraagKeuze, { label: string; interest: "app" | "facilitated"; src: string; knop: string; bedankt: string }>`
  - `export function keuzeUitHash(hash: string): AanvraagKeuze | undefined`
  - `export type AanvraagVelden = { firstName: string; lastName: string; email: string; company: string; role: string; consent: boolean; consentMarketing: boolean };`
  - `export function valideerAanvraag(v: AanvraagVelden): boolean` (voornaam, achternaam, e-mail en bedrijf niet leeg na trimmen, en `consent` waar)
  - `export function bouwAanvraagBody(v: AanvraagVelden, keuze: AanvraagKeuze, testbron: Testbron | undefined)`: getrimde velden, `interest` en `src` uit `AANVRAAG[keuze]`, `consent: true`, `consentMarketing` als boolean, en `site` alleen als er een testbron is.

Teksten, letterlijk:

| | `waitlist` | `request` |
|---|---|---|
| `label` | Join the waitlist for the online tool | Request a facilitated workshop |
| `interest` | `app` | `facilitated` |
| `src` | `letsbmai-ladder-3` | `letsbmai-ladder-5` |
| `knop` | Join the waitlist | Send request |
| `bedankt` | Thank you. You are on the waitlist. We will email you when the online tool is available. | Thank you. We will reply within two working days. |

- Sectie: kop `Join the waitlist or request a workshop.`; tekst `Leave your details and we will reply. Nothing is agreed until we have spoken.`; handgeschreven regel `For business customers.`
- Velden: `First name`, `Last name`, `Work email`, `Company`, `Role (optional)`.
- Vinkjes, letterlijk van de oude pagina: `I agree that Eclectik stores my details to reply to this enquiry.` (verplicht) en `Eclectik may also send me occasional updates about BMAI. I can withdraw this at any time. (optional)`.
- Meldingen: `Please fill in your name, work email and company, and tick the first box.` en `That did not go through. Please try again, or email us directly.`
- `WORKSHOP_APP.knop` wordt `Join the waitlist`; `WORKSHOP_APP.regel` wordt `The app is not available yet. Join the waitlist and we will tell you when it is.`

- [ ] **Step 1: Schrijf de falende tests.**
  - `bmaiAanvraag.test.ts`: `keuzeUitHash("#waitlist")` is `"waitlist"`, `"#request"` is `"request"`, en `""`, `"#poster"`, `"#Request"` en `"waitlist"` geven `undefined`. `valideerAanvraag` weigert een leeg bedrijf, alleen spaties in de voornaam en `consent: false`. `bouwAanvraagBody` trimt, geeft voor `waitlist` `interest: "app"` en `src: "letsbmai-ladder-3"`, voor `request` `interest: "facilitated"` en `src: "letsbmai-ladder-5"`, zet `site: "letsbmai"` bij die testbron en laat `site` weg zonder testbron. `JSON.stringify(AANVRAAG)` bevat geen U+2013, U+2014 of euroteken.
  - `links.test.ts`: de lijst `BMAI_NAMEN` in de test krijgt `planWorkshop` en `bmaiWaitlist`; voeg de verwachtingen toe voor de drie situaties uit de interface hierboven. De test "oude site: exact de paden van nu" blijft ongewijzigd slagen.
  - `bmaiPagina.test.ts`: `LINKS.planWorkshop` en `LINKS.bmaiWaitlist` zijn `"/contact"` (zonder window is de situatie "oud"); `WORKSHOP_APP.knop` is `"Join the waitlist"`; de bron van `WorkshopApp.tsx` bevat `LINKS.bmaiWaitlist` en niet `LINKS.contact`; de bron van `Bmai2027.tsx` bevat `id="request"`, `id="waitlist"` en `<AanvraagForm`; de bron van `AanvraagForm.tsx` bevat `"/api/bmai-enquiry"` en `posterTestbron(`.

- [ ] **Step 2: Draai ze en zie ze falen.** Run: `pnpm exec vitest run client/src/site2027/bmaiAanvraag.test.ts client/src/site2027/links.test.ts client/src/site2027/bmaiPagina.test.ts`.

- [ ] **Step 3: Bouw het.**
  - `links.ts` en `bmaiAanvraag.ts` volgens de interfaces.
  - `AanvraagForm.tsx` naar het voorbeeld van `PosterForm.tsx` (zelfde veld- en knopklassen, `bmai-vel`, `toast` van sonner, `noValidate`, id's met `a-` vooraan). Twee keuzerondjes bovenaan met de labels. De keuze begint op `keuzeUitHash(window.location.hash) ?? "request"` en volgt `hashchange`. Verzenden: `POST /api/bmai-enquiry` met `bouwAanvraagBody(velden, keuze, posterTestbron({ opSite2027: isSite2027(), opBmai: isBmaiSite(), bmaiVerborgen: BMAI_VERBORGEN }))`. Na succes staat `AANVRAAG[keuze].bedankt` op de plek van het formulier, met `role="status"`. De knop is uit tijdens het verzenden. Onder de knop de regel met de link naar `LINKS.privacy`, zoals in `PosterForm.tsx`.
  - `Bmai2027.tsx`: direct na `<WorkshopApp />` een sectie `id="request"` in de stijl van de sectie `#poster` (stippellijn, kraft, tekst links, formulier rechts), met bovenin `<span id="waitlist" aria-hidden="true" className="block" />`.
  - `WorkshopApp.tsx`: de knop gaat naar `LINKS.bmaiWaitlist`. `Hero.tsx` en `BmaiGuide2027.tsx` veranderen niet: ze gebruiken al `LINKS.planWorkshop`.

- [ ] **Step 4: Draai de tests.** Run: de drie testbestanden, `client/src/site2027/bmaiDomein.test.ts`, daarna `pnpm check` en `pnpm test`. Expected: alles PASS.

- [ ] **Step 5: Commit** `feat(bmai): formulier voor wachtlijst en aanvraag op de BMAI-pagina`

---

### Task 6: De ladder en de afrekenknop

**Files:**
- Create: `client/src/site2027/bmaiCheckout.ts`, `client/src/site2027/bmaiCheckout.test.ts`, `client/src/site2027/pages/bmai/BoekKnop.tsx`
- Modify: `client/src/site2027/pages/bmai/data.ts` (`STAPPEN` en het type `Stap`), `client/src/site2027/pages/bmai/Sections.tsx` (`Starten`), `client/src/site2027/bmaiPagina.test.ts`

**Interfaces:**
- Consumes: `pilTekst`, `BmaiStapId`, `BMAI_BETALEN_LIVE` uit `@shared/bmaiLadder`; `LINKS.bmaiWaitlist` en `LINKS.planWorkshop` uit Task 5; het endpoint uit Task 3.
- Produces, `bmaiCheckout.ts`:
  - `export const TESTREGEL = "Test mode: no payment is taken and no invoice is sent.";`
  - `export function isStripeCheckoutUrl(url: unknown): url is string` (een tekst die als URL te lezen is, met protocol `https:` en hostnaam exact `checkout.stripe.com`)
  - `export async function vraagCheckoutUrl(fetchFn: typeof fetch = fetch): Promise<string>`: `POST /api/bmai-checkout` zonder body; gooit bij een antwoord dat niet ok is en bij een `url` die niet door `isStripeCheckoutUrl` komt.
- Produces, type `Stap` in `data.ts`: `id: BmaiStapId`, `pil`, `titel`, `tekst`, `knop`, `href?: string`, `actie?: "afrekenen"`, en de vier kleurvelden. Het veld `tweede` vervalt.

`STAPPEN`, letterlijk (de pil komt uit `pilTekst(id)`):

| id | titel | tekst | knop | doel |
|---|---|---|---|---|
| `canvas` | Download the canvas | Get the BMAI canvas with a short introduction to the framework. | Download the canvas | `href: "#poster"` |
| `guide` | Get the workshop guide | A step-by-step guide to run the workshop with your own team. | Get the workshop guide | `href: LINKS.workshopGuide` |
| `tool` | Use the BMAI Canvas online tool | Run the workshop on screens instead of sticky notes. One-time price per session leader. Not available yet: join the waitlist. Workshop participants get a discount. | Join the waitlist | `href: LINKS.bmaiWaitlist` |
| `workshop` | Become a BMAI session leader | An online workshop that teaches you to lead a BMAI session with your own teams or clients. Price per participant. We agree on the date with you after booking. | Book your seat | `actie: "afrekenen"` |
| `facilitated` | Request a BMAI Facilitated Workshop | Work with Eclectik to map your AI initiatives, identify value opportunities, clarify ownership and agree on next steps. Online, led by a certified session leader. You receive an invoice after we agree on the date. | Request a workshop | `href: LINKS.planWorkshop` |

De eerste vier vellen zijn licht (de kleuren van de huidige eerste stap), het vijfde is navy (de kleuren van de huidige derde stap).

- [ ] **Step 1: Schrijf de falende tests.**
  - `bmaiCheckout.test.ts`: `isStripeCheckoutUrl` is waar voor `https://checkout.stripe.com/c/pay/cs_test_1` en onwaar voor `http://checkout.stripe.com/x`, `https://checkout.stripe.com.evil.com/x`, `https://evil.com/?u=checkout.stripe.com`, `/workshop/thanks`, `""`, `null` en `42`. `vraagCheckoutUrl` met een dubbel voor fetch: roept `"/api/bmai-checkout"` aan met `method: "POST"`; geeft de `url` bij een goed antwoord; gooit bij status 503; gooit bij een goed antwoord met `url: "https://evil.com/"`; gooit bij een antwoord zonder JSON.
  - `bmaiPagina.test.ts`, vervang de tests over de drie stappen: de vijf titels in volgorde; de pillen `["01 · Free", "02 · Free", "03 · €395", "04 · €495", "05 · €7,995"]`; de doelen `["#poster", LINKS.workshopGuide, LINKS.bmaiWaitlist, undefined, LINKS.planWorkshop]` voor `href` en `actie` alleen bij de vierde; `STAPPEN[4].knop` is `"Request a workshop"`; de regels over de hero en de guide blijven zoals ze zijn. De test op tekens wordt: `STAPPEN` zonder U+2013 en U+2014 (het euroteken mag), `WORKSHOP_APP` zonder U+2013, U+2014 en euroteken. De bron van `Sections.tsx` bevat `Five steps. Start where you are.` en `All prices exclude VAT. For business customers.` en niet `Three ways to start`. De bron van `BoekKnop.tsx` bevat `vraagCheckoutUrl(` en `TESTREGEL`.

- [ ] **Step 2: Draai ze en zie ze falen.** Run: `pnpm exec vitest run client/src/site2027/bmaiCheckout.test.ts client/src/site2027/bmaiPagina.test.ts`.

- [ ] **Step 3: Bouw het.**
  - `bmaiCheckout.ts` en `STAPPEN` volgens de interfaces en de tabel. Werk het commentaar boven `STAPPEN` bij: de ladder van 1 december 2026, met prijzen sinds het ontwerp van 14 december 2026.
  - `BoekKnop.tsx`: een `<button type="button">` met de knopklassen van het vel (`className` als prop). Klik: `trackCTAClick("Book your seat", "bmai")`, knop uit, `vraagCheckoutUrl()`, daarna `window.location.assign(url)`. Bij een fout: knop weer aan en `toast.error("Booking is not available right now. Please email us at info@eclectik.co.")`. Als `BMAI_BETALEN_LIVE` onwaar is, staat `TESTREGEL` onder de knop, klein en in de tekstkleur van het vel.
  - `Starten` in `Sections.tsx`: kop `Five steps. Start where you are.`; de vellen in een raster `grid gap-7 sm:grid-cols-2 lg:grid-cols-6`, de eerste drie `lg:col-span-2`, de vierde `lg:col-span-3`, de vijfde `sm:col-span-2 lg:col-span-3`, zodat er vanaf tabletbreedte nooit een vel alleen in een halve rij staat. Schrijf de klassen als hele tekst uit (Tailwind leest de bron). Een vel met `actie: "afrekenen"` toont `<BoekKnop />`, de andere de bestaande `<a>`. De tweede knop van het oude eerste vel vervalt. Onder het raster: `<p>` met `All prices exclude VAT. For business customers.`, vet, in navy.

- [ ] **Step 4: Draai de tests.** Run: de twee testbestanden, daarna `pnpm check` en `pnpm test`. Expected: alles PASS.

- [ ] **Step 5: Commit** `feat(bmai): ladder van vijf stappen met prijzen en de knop om de workshop te boeken`

---

### Task 7: Bedankpagina na het afrekenen

**Files:**
- Create: `client/src/site2027/pages/BmaiBedankt2027.tsx`
- Modify: `client/src/site2027/routes.ts`, `client/src/site2027/RouterBmai.tsx`, `client/src/site2027/bmaiDomein.test.ts`

**Interfaces:**
- Consumes: `WORKSHOP_BEDANKT_PAD`, `BMAI_BETALEN_LIVE` uit `@shared/bmaiLadder`; `TESTREGEL` uit `./bmaiCheckout`; `KRAFT` uit `./pages/bmai/papier`.
- Produces: `BMAI_ROUTES = { bmai: "/", workshopGuide: "/workshop-guide", workshopBedankt: WORKSHOP_BEDANKT_PAD }`.

- [ ] **Step 1: Schrijf de falende tests** in `bmaiDomein.test.ts`: `BMAI_ROUTES` is gelijk aan `{ bmai: "/", workshopGuide: "/workshop-guide", workshopBedankt: "/workshop/thanks" }` (pas de bestaande test "heeft precies ..." aan); de bron van `RouterBmai.tsx` bevat `BMAI_ROUTES.workshopBedankt` en `BmaiBedankt2027`; de bron van `BmaiBedankt2027.tsx` bevat `<meta name="robots" content="noindex" />`, `Thank you. Your seat is booked.`, `TESTREGEL` en `LINKS.bmai`, en bevat geen `fetch(`.

- [ ] **Step 2: Draai ze en zie ze falen.** Run: `pnpm exec vitest run client/src/site2027/bmaiDomein.test.ts`.

- [ ] **Step 3: Bouw het.** De pagina naar het voorbeeld van `NotFound2027.tsx`: `Shell2027 page="standaard"`, `<title>Your seat is booked | Eclectik</title>`, de noindex-meta, een `PageIntro` met `background={KRAFT}`, `eyebrowTone="navy"`, eyebrow `BMAI Sessionleader workshop`, titel `Thank you. Your seat is booked.` en de tekst `We will email you within two working days to agree on a date. Your invoice arrives by email.` Als `BMAI_BETALEN_LIVE` onwaar is, daaronder `TESTREGEL` in vet. Dan een `Pill` in navy naar `LINKS.bmai` met `Back to BMAI`. De pagina vraagt niets op. Voeg de route toe in `RouterBmai.tsx`, voor de doorverwijzingen.

- [ ] **Step 4: Draai de tests.** Run: `pnpm exec vitest run client/src/site2027/bmaiDomein.test.ts client/src/site2027/seo.test.ts client/src/site2027/links.test.ts`, daarna `pnpm check`, `pnpm test` en `pnpm build`. Expected: alles PASS en de build slaagt. Controleer daarna dat de client-bundel het pakket niet bevat: `grep -l "Stripe-Signature" dist/public/assets/*.js` geeft niets.

- [ ] **Step 5: Commit** `feat(bmai): bedankpagina na het boeken van de workshop`
