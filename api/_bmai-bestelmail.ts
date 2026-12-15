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

// De interne melding voor een betaalde workshop. Alles wat van de koper komt gaat door escapeHtml.
export function bouwBestelMail(invoer: {
  sessie: Stripe.Checkout.Session;
  plekken: number | null;
  livemode: boolean;
}): { subject: string; html: string; replyTo: string | undefined } {
  const { sessie, plekken, livemode } = invoer;
  const klant = sessie.customer_details;
  const bedrijf =
    klant?.business_name || sessie.collected_information?.business_name || "(no company name)";
  const naam = klant?.individual_name || klant?.name || "";
  const email = klant?.email || sessie.customer_email || undefined;
  const btwnummers = (klant?.tax_ids ?? []).map(t => `${t.type} ${t.value}`).join(", ");
  const betaling =
    typeof sessie.payment_intent === "string" ? sessie.payment_intent : sessie.payment_intent?.id;

  const aantalTekst = plekken == null ? "" : `, ${plekken} ${plekken === 1 ? "seat" : "seats"}`;
  const subject = sanitizeSubject(
    `${livemode ? "" : "[stripe test] "}BMAI workshop booking: ${bedrijf}${aantalTekst}`
  );

  const html = [
    "<h2>New BMAI workshop booking</h2>",
    regel("Company", escapeHtml(bedrijf)),
    regel("Name", escapeHtml(naam)),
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
    "<p>Reply to this email to reach the buyer and agree on a date within two working days.</p>",
    livemode ? "" : "<p>This is a test payment. No money was taken.</p>",
  ]
    .filter(Boolean)
    .join("\n");

  return { subject, html, replyTo: email };
}
