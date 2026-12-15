import { Resend } from "resend";
import type Stripe from "stripe";
import { isBmaiHost } from "../shared/bmaiSite.js";
import { WORKSHOP_PRODUCT } from "../shared/bmaiLadder.js";
import { publiekeHost } from "./_host.js";
import { stripeUitEnv } from "./_stripe.js";
import { bouwBestelMail, bouwKopersMail, type Bevestiging } from "./_bmai-bestelmail.js";

const TYPES = ["checkout.session.completed", "checkout.session.async_payment_succeeded"];

// Stripe meldt hier een betaalde Checkout-sessie. Web-standaard handler, zodat de ruwe body
// met request.text() te lezen is: de handtekening klopt alleen op exact de bytes die Stripe stuurde.
export default {
  async fetch(request: Request): Promise<Response> {
    const koppen: Record<string, string> = {};
    request.headers.forEach((waarde, naam) => {
      koppen[naam] = waarde;
    });
    const host = publiekeHost(koppen) || new URL(request.url).hostname.toLowerCase();
    if (!isBmaiHost(host)) return Response.json({ error: "Not found" }, { status: 404 });
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });

    const secret = (process.env.STRIPE_WEBHOOK_SECRET ?? "").trim();
    if (!secret) {
      console.error("stripe-webhook: STRIPE_WEBHOOK_SECRET ontbreekt");
      return Response.json({ error: "Webhook is not available" }, { status: 503 });
    }
    const instelling = stripeUitEnv();
    if (!instelling.ok) {
      console.error(`stripe-webhook: Stripe-instelling niet bruikbaar (${instelling.reden})`);
      return Response.json({ error: "Webhook is not available" }, { status: 503 });
    }
    const stripe = instelling.stripe;

    const handtekening = request.headers.get("stripe-signature");
    const ruweBody = await request.text();
    let event;
    try {
      if (!handtekening) throw new Error("geen handtekening");
      event = stripe.webhooks.constructEvent(ruweBody, handtekening, secret);
    } catch {
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    if (!TYPES.includes(event.type)) return Response.json({ received: true });
    const sessie = event.data.object as Stripe.Checkout.Session;
    if (sessie.metadata?.product !== WORKSHOP_PRODUCT || sessie.payment_status === "unpaid") {
      return Response.json({ received: true });
    }

    // Volgt Stripe's eigen regel: alleen "unpaid" wacht nog. Een boeking met een korting van 100% komt
    // als "no_payment_required" binnen en moet ook een mail krijgen, anders gaat hij verloren.
    // Een mislukte telling mag de melding niet tegenhouden: het aantal staat dan als "see Stripe" in de mail.
    let plekken: number | null = null;
    try {
      const regels = await stripe.checkout.sessions.listLineItems(sessie.id);
      const som = regels.data.reduce((totaal, r) => totaal + (r.quantity ?? 0), 0);
      plekken = som > 0 ? som : null;
    } catch (err) {
      console.error("stripe-webhook: regels ophalen mislukt", { message: (err as Error).message });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.CONTACT_FROM_EMAIL;
    const to = process.env.CONTACT_TO_EMAIL;
    if (!apiKey || !from || !to) {
      console.error("stripe-webhook: Resend-instellingen ontbreken, melding NIET verstuurd");
      return Response.json({ error: "Could not notify" }, { status: 500 });
    }

    const resend = new Resend(apiKey);

    // De bevestiging aan de koper is best effort en laat de webhook nooit mislukken: de melding hieronder
    // is de garantie dat geen bestelling kwijtraakt, en een herhaling door Stripe om de bevestiging
    // kan die melding niet beter maken.
    let bevestiging: Bevestiging = "no-address";
    try {
      const koper = bouwKopersMail({ sessie, plekken, livemode: event.livemode });
      if (koper) {
        const { error } = await resend.emails.send(
          { from, to: koper.to, replyTo: to, subject: koper.subject, html: koper.html },
          { idempotencyKey: `bmai-koper-${sessie.id}` }
        );
        if (error) {
          console.error("stripe-webhook: bevestiging aan de koper mislukt", { message: error.message });
          bevestiging = "failed";
        } else {
          bevestiging = "sent";
        }
      }
    } catch (err) {
      console.error("stripe-webhook: bevestiging aan de koper mislukt", { message: (err as Error).message });
      bevestiging = "failed";
    }

    try {
      const mail = bouwBestelMail({ sessie, plekken, livemode: event.livemode, bevestiging });
      const { error } = await resend.emails.send(
        { from, to, replyTo: mail.replyTo, subject: mail.subject, html: mail.html },
        { idempotencyKey: `stripe-event-${event.id}` }
      );
      if (error) {
        console.error("stripe-webhook: Resend gaf een fout", error);
        return Response.json({ error: "Could not notify" }, { status: 500 });
      }
    } catch (err) {
      console.error("stripe-webhook: mail versturen mislukt", err);
      return Response.json({ error: "Could not notify" }, { status: 500 });
    }
    return Response.json({ received: true });
  },
};
