import type { VercelRequest, VercelResponse } from "@vercel/node";
import { isBmaiHost } from "../shared/bmaiSite.js";
import { publiekeHost } from "./_host.js";
import { bouwWorkshopSessie, stripeUitEnv } from "./_stripe.js";

// Start een Stripe Checkout-sessie voor de workshop. Alleen op het BMAI-domein, zonder invoer van de bezoeker.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");

  if (!isBmaiHost(publiekeHost(req.headers))) {
    return res.status(404).json({ error: "Not found" });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const prijsId = (process.env.STRIPE_WORKSHOP_PRICE_ID ?? "").trim();
  if (!prijsId) {
    console.error("bmai-checkout: STRIPE_WORKSHOP_PRICE_ID ontbreekt");
    return res.status(503).json({ error: "Checkout is not available" });
  }
  const instelling = stripeUitEnv();
  if (!instelling.ok) {
    console.error(`bmai-checkout: Stripe-instelling niet bruikbaar (${instelling.reden})`);
    return res.status(503).json({ error: "Checkout is not available" });
  }

  try {
    const sessie = await instelling.stripe.checkout.sessions.create(
      bouwWorkshopSessie({
        prijsId,
        automatischeBtw: process.env.STRIPE_AUTOMATIC_TAX === "1",
      })
    );
    if (!sessie.url) throw new Error("Stripe gaf geen url terug");
    return res.status(200).json({ url: sessie.url });
  } catch (err) {
    const fout = (err ?? {}) as { type?: string; message?: string };
    console.error("bmai-checkout: sessie aanmaken mislukt", { type: fout.type, message: fout.message });
    return res.status(502).json({ error: "Could not start checkout" });
  }
}
