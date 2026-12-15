import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import handler from "./bmai-checkout.js";
import { bouwWorkshopSessie } from "./_stripe.js";
import { invoke, stubConsole } from "./_test-helpers.js";

const { createMock } = vi.hoisted(() => ({ createMock: vi.fn() }));

vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { create: createMock } };
  },
}));

const BMAI = { host: "www.letsbmai.com" };
const post = (headers: Record<string, string> = BMAI, body?: unknown) =>
  invoke(handler, { method: "POST", headers, body });
const params = () => createMock.mock.calls[0][0];

let console_: ReturnType<typeof stubConsole>;

beforeEach(() => {
  console_ = stubConsole();
  createMock.mockResolvedValue({ url: "https://checkout.stripe.com/c/pay/cs_test_1" });
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_dummy");
  vi.stubEnv("STRIPE_WORKSHOP_PRICE_ID", "price_1");
  vi.stubEnv("STRIPE_AUTOMATIC_TAX", "");
});

afterEach(() => {
  console_.restore();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("api/bmai-checkout: de poort", () => {
  it.each([
    ["GET", { host: "www.eclectik.co" }],
    ["POST", { host: "www.eclectik.co" }],
    ["POST", { host: "2027.eclectik.co" }],
    ["POST", {}],
  ])("%s op %j geeft 404 zonder Stripe aan te roepen", async (method, headers) => {
    const r = await invoke(handler, { method, headers });
    expect(r.status).toBe(404);
    expect(r.body).toEqual({ error: "Not found" });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("accepteert x-forwarded-host met hoofdletters en poort", async () => {
    const r = await post({ "x-forwarded-host": "WWW.LetsBMAI.com:443" });
    expect(r.status).toBe(200);
  });

  it("accepteert een host met punt erachter", async () => {
    const r = await post({ host: "letsbmai.com." });
    expect(r.status).toBe(200);
  });

  it("geeft 405 bij GET op de BMAI-host", async () => {
    const r = await invoke(handler, { method: "GET", headers: BMAI });
    expect(r.status).toBe(405);
    expect(r.body).toEqual({ error: "Method not allowed" });
  });
});

describe("api/bmai-checkout: instellingen", () => {
  it("geeft 503 zonder STRIPE_SECRET_KEY", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    const r = await post();
    expect(r.status).toBe(503);
    expect(r.body).toEqual({ error: "Checkout is not available" });
  });

  it("geeft 503 zonder STRIPE_WORKSHOP_PRICE_ID", async () => {
    vi.stubEnv("STRIPE_WORKSHOP_PRICE_ID", "");
    const r = await post();
    expect(r.status).toBe(503);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("weigert een live sleutel en lekt hem niet in het log", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_geheim123");
    const r = await post();
    expect(r.status).toBe(503);
    expect(createMock).not.toHaveBeenCalled();
    const gelogd = [...console_.errorSpy.mock.calls, ...console_.warnSpy.mock.calls].flat();
    expect(gelogd.length).toBeGreaterThan(0);
    for (const arg of gelogd) expect(String(arg)).not.toContain("sk_live_geheim123");
  });
});

describe("api/bmai-checkout: sessie aanmaken", () => {
  it("geeft de url terug en maakt precies de verwachte sessie", async () => {
    const r = await post();
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ url: "https://checkout.stripe.com/c/pay/cs_test_1" });
    expect(r.headers["cache-control"]).toBe("no-store");
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(params()).toEqual(bouwWorkshopSessie({ prijsId: "price_1", automatischeBtw: false }));
  });

  it("negeert de body van de bezoeker", async () => {
    await post(BMAI, { quantity: 500, success_url: "https://evil.example" });
    expect(params()).toEqual(bouwWorkshopSessie({ prijsId: "price_1", automatischeBtw: false }));
  });

  it("zet automatic_tax alleen bij STRIPE_AUTOMATIC_TAX=1", async () => {
    vi.stubEnv("STRIPE_AUTOMATIC_TAX", "1");
    await post();
    expect(params().automatic_tax).toEqual({ enabled: true });

    createMock.mockClear();
    vi.stubEnv("STRIPE_AUTOMATIC_TAX", "true");
    await post();
    expect(params()).not.toHaveProperty("automatic_tax");

    createMock.mockClear();
    vi.unstubAllEnvs();
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_dummy");
    vi.stubEnv("STRIPE_WORKSHOP_PRICE_ID", "price_1");
    await post();
    expect(params()).not.toHaveProperty("automatic_tax");
  });

  it("geeft 502 als Stripe gooit", async () => {
    createMock.mockRejectedValue(Object.assign(new Error("boem"), { type: "StripeAPIError" }));
    const r = await post();
    expect(r.status).toBe(502);
    expect(r.body).toEqual({ error: "Could not start checkout" });
  });

  it("geeft 502 als Stripe afwijst zonder foutobject", async () => {
    createMock.mockRejectedValueOnce(null);
    const r = await post();
    expect(r.status).toBe(502);
    expect(r.body).toEqual({ error: "Could not start checkout" });
  });

  it("geeft 502 als er geen url komt", async () => {
    createMock.mockResolvedValue({ url: null });
    const r = await post();
    expect(r.status).toBe(502);
    expect(r.body).toEqual({ error: "Could not start checkout" });
  });
});

describe("bouwWorkshopSessie", () => {
  it("geeft de afgesproken parameters", () => {
    expect(bouwWorkshopSessie({ prijsId: "price_1", automatischeBtw: false })).toEqual({
      mode: "payment",
      line_items: [
        {
          price: "price_1",
          quantity: 1,
          adjustable_quantity: { enabled: true, minimum: 1, maximum: 10 },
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
      metadata: { product: "bmai-sessionleader-workshop", bron: "letsbmai" },
      success_url: "https://www.letsbmai.com/workshop/thanks",
      cancel_url: "https://www.letsbmai.com/#start",
    });
  });
});
