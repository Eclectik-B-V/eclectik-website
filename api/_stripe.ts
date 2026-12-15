import Stripe from "stripe";
import { BMAI_ORIGIN } from "../shared/bmaiSite.js";
import {
  BMAI_BETALEN_LIVE,
  WORKSHOP_PLEKKEN,
  WORKSHOP_PRODUCT,
  WORKSHOP_BEDANKT_PAD,
  WORKSHOP_ANNULEER_PAD,
} from "../shared/bmaiLadder.js";

export type StripeInstelling =
  | { ok: true; stripe: Stripe }
  | { ok: false; reden: "geen-sleutel" | "geen-testsleutel" };

// Zolang betalen niet live staat, accepteren we alleen een testsleutel.
export function stripeUitEnv(live: boolean = BMAI_BETALEN_LIVE): StripeInstelling {
  const sleutel = (process.env.STRIPE_SECRET_KEY ?? "").trim();
  if (!sleutel) return { ok: false, reden: "geen-sleutel" };
  if (!live && !sleutel.startsWith("sk_test_")) return { ok: false, reden: "geen-testsleutel" };
  return { ok: true, stripe: new Stripe(sleutel) };
}

// De sessie komt volledig van de server: de bezoeker bepaalt niets behalve het aantal plekken op de gehoste pagina.
export function bouwWorkshopSessie(opties: {
  prijsId: string;
  automatischeBtw: boolean;
}): Stripe.Checkout.SessionCreateParams {
  return {
    mode: "payment",
    line_items: [
      {
        price: opties.prijsId,
        quantity: 1,
        adjustable_quantity: {
          enabled: true,
          minimum: WORKSHOP_PLEKKEN.min,
          maximum: WORKSHOP_PLEKKEN.max,
        },
      },
    ],
    name_collection: {
      business: { enabled: true, optional: false },
      individual: { enabled: true, optional: false },
    },
    tax_id_collection: { enabled: true, required: "if_supported" },
    billing_address_collection: "required",
    customer_creation: "always",
    invoice_creation: { enabled: true },
    allow_promotion_codes: true,
    ...(opties.automatischeBtw ? { automatic_tax: { enabled: true } } : {}),
    metadata: { product: WORKSHOP_PRODUCT, bron: "letsbmai" },
    success_url: `${BMAI_ORIGIN}${WORKSHOP_BEDANKT_PAD}`,
    cancel_url: `${BMAI_ORIGIN}${WORKSHOP_ANNULEER_PAD}`,
  };
}
