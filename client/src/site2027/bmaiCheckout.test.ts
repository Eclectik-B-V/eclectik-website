import { describe, expect, it, vi } from "vitest";
import { isStripeCheckoutUrl, vraagCheckoutUrl } from "./bmaiCheckout";

function antwoord(status: number, body: unknown, json = true): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: json ? async () => body : async () => { throw new Error("geen JSON"); },
  } as unknown as Response;
}

describe("isStripeCheckoutUrl", () => {
  it("accepteert alleen https op checkout.stripe.com", () => {
    expect(isStripeCheckoutUrl("https://checkout.stripe.com/c/pay/cs_test_1")).toBe(true);
    for (const fout of [
      "http://checkout.stripe.com/x",
      "https://checkout.stripe.com.evil.com/x",
      "https://evil.com/?u=checkout.stripe.com",
      "/workshop/thanks",
      "",
      null,
      42,
    ]) {
      expect(isStripeCheckoutUrl(fout)).toBe(false);
    }
  });
});

describe("vraagCheckoutUrl", () => {
  it("doet een POST zonder body en geeft de url terug", async () => {
    const fetchFn = vi.fn(async () => antwoord(200, { url: "https://checkout.stripe.com/c/pay/cs_test_1" }));
    const url = await vraagCheckoutUrl(fetchFn as unknown as typeof fetch);
    expect(url).toBe("https://checkout.stripe.com/c/pay/cs_test_1");
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [pad, opties] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(pad).toBe("/api/bmai-checkout");
    expect(opties.method).toBe("POST");
    expect(opties.body).toBeUndefined();
  });

  it("gooit bij een antwoord dat niet ok is", async () => {
    const fetchFn = async () => antwoord(503, { error: "Checkout is not available" });
    await expect(vraagCheckoutUrl(fetchFn as unknown as typeof fetch)).rejects.toThrow();
  });

  it("gooit bij een url buiten Stripe Checkout", async () => {
    const fetchFn = async () => antwoord(200, { url: "https://evil.com/" });
    await expect(vraagCheckoutUrl(fetchFn as unknown as typeof fetch)).rejects.toThrow();
  });

  it("gooit bij een antwoord zonder JSON", async () => {
    const fetchFn = async () => antwoord(200, null, false);
    await expect(vraagCheckoutUrl(fetchFn as unknown as typeof fetch)).rejects.toThrow();
  });
});
