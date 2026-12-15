// Het afrekenen van de BMAI-workshop (stap 4): vraag het endpoint om een Stripe Checkout-pagina.

export const TESTREGEL = "Test mode: no payment is taken and no invoice is sent.";

// Alleen een https-pagina op checkout.stripe.com is een geldige bestemming.
export function isStripeCheckoutUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

// De CSP staat geen form-post naar Stripe toe (form-action 'self'), dus halen we de url als JSON op.
export async function vraagCheckoutUrl(fetchFn: typeof fetch = fetch): Promise<string> {
  const antwoord = await fetchFn("/api/bmai-checkout", { method: "POST" });
  if (!antwoord.ok) throw new Error(`Checkout niet gestart (status ${antwoord.status})`);
  const data = (await antwoord.json()) as { url?: unknown } | null;
  const url = data?.url;
  if (!isStripeCheckoutUrl(url)) throw new Error("Checkout gaf geen geldige Stripe-url terug");
  return url;
}
