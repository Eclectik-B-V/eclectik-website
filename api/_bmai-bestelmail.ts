import type Stripe from "stripe";
import { sanitizeSubject } from "./_mail-subject.js";
import { escapeHtml } from "./_html.js";

// Bedrag in centen als "EUR 1,485.00". Zonder bedrag "unknown".
export function bedrag(centen: number | null | undefined, valuta: string | null | undefined): string {
  if (centen == null) return "unknown";
  const tekst = (centen / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${(valuta ?? "").toUpperCase()} ${tekst}`.trim();
}

function regel(label: string, waarde: string): string {
  return `<p><strong>${label}:</strong> ${waarde}</p>`;
}

export type Bevestiging = "sent" | "failed" | "no-address";

function bedrijfsnaam(sessie: Stripe.Checkout.Session): string {
  return sessie.customer_details?.business_name || sessie.collected_information?.business_name || "";
}

// De naam van de persoon: de ingevulde persoonsnaam, anders de algemene naam als die niet gewoon het bedrijf is.
export function kopersNaam(sessie: Stripe.Checkout.Session): string {
  const klant = sessie.customer_details;
  const persoon = klant?.individual_name || sessie.collected_information?.individual_name;
  if (persoon) return persoon;
  if (klant?.name && klant.name !== bedrijfsnaam(sessie)) return klant.name;
  return "";
}

// De bevestiging aan de koper. Geeft null zonder e-mailadres. Alles van de koper gaat door escapeHtml.
export function bouwKopersMail(invoer: {
  sessie: Stripe.Checkout.Session;
  plekken: number | null;
  livemode: boolean;
}): { to: string; subject: string; html: string } | null {
  const { sessie, plekken, livemode } = invoer;
  const to = sessie.customer_details?.email || sessie.customer_email || "";
  if (!to) return null;
  const naam = kopersNaam(sessie);
  const bedrijf = bedrijfsnaam(sessie);
  const korting = sessie.total_details?.amount_discount ?? 0;
  const zin =
    plekken == null
      ? "Your booking is confirmed."
      : plekken === 1
        ? "Your seat is booked."
        : `Your ${plekken} seats are booked.`;
  const subject = sanitizeSubject(`${livemode ? "" : "[test] "}Your BMAI Sessionleader workshop booking`);
  const html = [
    naam ? `<p>Hi ${escapeHtml(naam)},</p>` : "<p>Hello,</p>",
    `<p>Thank you for booking the BMAI Sessionleader workshop. ${zin}</p>`,
    "<p>We will email you within two working days to agree on a date. The workshop is online.</p>",
    bedrijf ? regel("Company", escapeHtml(bedrijf)) : "",
    plekken == null ? "" : regel("Seats", String(plekken)),
    regel("Amount excluding VAT", escapeHtml(bedrag(sessie.amount_subtotal, sessie.currency))),
    korting > 0 ? regel("Discount", escapeHtml(bedrag(korting, sessie.currency))) : "",
    regel("VAT", escapeHtml(bedrag(sessie.total_details?.amount_tax, sessie.currency))),
    regel("Total", escapeHtml(bedrag(sessie.amount_total, sessie.currency))),
    "<p>Questions? Reply to this email.</p>",
    "<p>Let's BMAI.<br>The Eclectik team</p>",
    livemode ? "" : "<p>This is a test payment. No money was taken.</p>",
  ]
    .filter(Boolean)
    .join("\n");
  return { to, subject, html };
}

// De interne melding voor een betaalde workshop. Alles wat van de koper komt gaat door escapeHtml.
export function bouwBestelMail(invoer: {
  sessie: Stripe.Checkout.Session;
  plekken: number | null;
  livemode: boolean;
  bevestiging: Bevestiging;
}): { subject: string; html: string; replyTo: string | undefined } {
  const { sessie, plekken, livemode, bevestiging } = invoer;
  const klant = sessie.customer_details;
  const bedrijf =
    klant?.business_name || sessie.collected_information?.business_name || "(no company name)";
  const naam = kopersNaam(sessie);
  const email = klant?.email || sessie.customer_email || undefined;
  const btwnummers = (klant?.tax_ids ?? []).map(t => t.value).join(", ");
  const betaling =
    typeof sessie.payment_intent === "string" ? sessie.payment_intent : sessie.payment_intent?.id;

  const aantalTekst = plekken == null ? "" : `, ${plekken} ${plekken === 1 ? "seat" : "seats"}`;
  const subject = sanitizeSubject(
    `${livemode ? "" : "[stripe test] "}BMAI workshop booking: ${bedrijf}${aantalTekst}`
  );

  const html = [
    "<h2>New BMAI workshop booking</h2>",
    regel("Company", escapeHtml(bedrijf)),
    regel("Name", naam ? escapeHtml(naam) : "not provided"),
    regel("Email", escapeHtml(email ?? "")),
    regel("Country", escapeHtml(klant?.address?.country ?? "")),
    regel("VAT number as entered", btwnummers ? escapeHtml(btwnummers) : "not provided"),
    regel("Seats", plekken == null ? "see Stripe" : String(plekken)),
    regel("Amount excluding VAT", escapeHtml(bedrag(sessie.amount_subtotal, sessie.currency))),
    (sessie.total_details?.amount_discount ?? 0) > 0
      ? regel("Discount", escapeHtml(bedrag(sessie.total_details?.amount_discount, sessie.currency)))
      : "",
    regel("VAT", escapeHtml(bedrag(sessie.total_details?.amount_tax, sessie.currency))),
    regel("Total", escapeHtml(bedrag(sessie.amount_total, sessie.currency))),
    betaling
      ? regel(
          "Stripe payment",
          `<a href="https://dashboard.stripe.com/${livemode ? "" : "test/"}payments/${encodeURIComponent(betaling)}">${escapeHtml(betaling)}</a>`
        )
      : "",
    regel("Stripe session", escapeHtml(sessie.id)),
    regel(
      "Confirmation to buyer",
      bevestiging === "sent"
        ? "sent"
        : bevestiging === "failed"
          ? "NOT sent, please confirm by hand"
          : "NOT sent, no email address"
    ),
    "<p>Reply to this email to reach the buyer and agree on a date within two working days.</p>",
    livemode ? "" : "<p>This is a test payment. No money was taken.</p>",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, replyTo: email };
}
