import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import handler from "./stripe-webhook.js";
import { bedrag } from "./_bmai-bestelmail.js";
import { stubConsole, XSS, XSS_ESCAPED } from "./_test-helpers.js";

const { sendMock, regelsMock } = vi.hoisted(() => ({ sendMock: vi.fn(), regelsMock: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

// De echte Stripe-klasse (zonder netwerk bij het aanmaken), met alleen listLineItems als dubbel.
vi.mock("stripe", async importOriginal => {
  const echt = await importOriginal<typeof import("stripe")>();
  const Echt = echt.default;
  return {
    ...echt,
    default: class extends Echt {
      constructor(sleutel: string) {
        super(sleutel);
        (this.checkout.sessions as any).listLineItems = regelsMock;
      }
    },
  };
});

import Stripe from "stripe";

const SECRET = "whsec_test";
const URL_BMAI = "https://www.letsbmai.com/api/stripe-webhook";

const sessie = (over: Record<string, unknown> = {}) => ({
  id: "cs_test_1",
  object: "checkout.session",
  payment_status: "paid",
  metadata: { product: "bmai-sessionleader-workshop" },
  customer_details: {
    business_name: "Acme BV",
    individual_name: "Marco de Vries",
    email: "marco@acme-corp.com",
    address: { country: "NL" },
    tax_ids: [{ type: "eu_vat", value: "NL123456789B01" }],
  },
  amount_subtotal: 148500,
  total_details: { amount_tax: 31185 },
  amount_total: 179685,
  currency: "eur",
  payment_intent: "pi_1",
  ...over,
});

const gebeurtenis = (over: Record<string, unknown> = {}, sessieOver: Record<string, unknown> = {}) => ({
  id: "evt_1",
  object: "event",
  type: "checkout.session.completed",
  livemode: false,
  data: { object: sessie(sessieOver) },
  ...over,
});

const tekenen = (payload: string, secret = SECRET) =>
  new Stripe("sk_test_dummy").webhooks.generateTestHeaderString({ payload, secret });

function verzoek(
  gebeurtenisBody: object = gebeurtenis(),
  opties: { methode?: string; url?: string; headers?: Record<string, string>; handtekening?: string | null; payload?: string } = {}
) {
  const payload = opties.payload ?? JSON.stringify(gebeurtenisBody);
  const headers: Record<string, string> = { ...opties.headers };
  if (opties.handtekening !== null) headers["stripe-signature"] = opties.handtekening ?? tekenen(payload);
  const methode = opties.methode ?? "POST";
  return new Request(opties.url ?? URL_BMAI, {
    method: methode,
    headers,
    ...(methode === "GET" ? {} : { body: payload }),
  });
}

const mail = () => sendMock.mock.calls[0][0];

let console_: ReturnType<typeof stubConsole>;

beforeEach(() => {
  console_ = stubConsole();
  sendMock.mockResolvedValue({ data: { id: "m1" }, error: null });
  regelsMock.mockResolvedValue({ data: [{ quantity: 3 }] });
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_dummy");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
  vi.stubEnv("CONTACT_FROM_EMAIL", "site@eclectik.co");
  vi.stubEnv("CONTACT_TO_EMAIL", "hello@eclectik.co");
});

afterEach(() => {
  console_.restore();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("api/stripe-webhook: de poort", () => {
  it.each(["GET", "POST"])("%s op www.eclectik.co geeft 404 zonder mail", async methode => {
    const r = await handler.fetch(
      verzoek(gebeurtenis(), { methode, url: "https://www.eclectik.co/api/stripe-webhook" })
    );
    expect(r.status).toBe(404);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("gebruikt x-forwarded-host boven de host van de url", async () => {
    const r = await handler.fetch(
      verzoek(gebeurtenis(), { url: "https://www.eclectik.co/api/stripe-webhook", headers: { "x-forwarded-host": "www.letsbmai.com" } })
    );
    expect(r.status).toBe(200);
  });

  it("geeft 405 bij GET op de BMAI-host", async () => {
    const r = await handler.fetch(verzoek(gebeurtenis(), { methode: "GET" }));
    expect(r.status).toBe(405);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("geeft 503 zonder STRIPE_WEBHOOK_SECRET", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(503);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("geeft 503 met een livesleutel", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_x");
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(503);
    expect(sendMock).not.toHaveBeenCalled();
  });
});

describe("api/stripe-webhook: de handtekening", () => {
  it("weigert een verzoek zonder handtekening", async () => {
    const r = await handler.fetch(verzoek(gebeurtenis(), { handtekening: null }));
    expect(r.status).toBe(400);
    expect(await r.json()).toEqual({ error: "Invalid signature" });
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("weigert de handtekening van een andere body", async () => {
    const r = await handler.fetch(verzoek(gebeurtenis(), { handtekening: tekenen('{"andere":"body"}') }));
    expect(r.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("weigert de handtekening met een ander secret", async () => {
    const payload = JSON.stringify(gebeurtenis());
    const r = await handler.fetch(verzoek(gebeurtenis(), { payload, handtekening: tekenen(payload, "whsec_ander") }));
    expect(r.status).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });
});

describe("api/stripe-webhook: de mail", () => {
  it("stuurt bij een betaalde workshop een mail met alle gegevens", async () => {
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ received: true });
    expect(sendMock).toHaveBeenCalledTimes(1);
    const m = mail();
    expect(m.from).toBe("site@eclectik.co");
    expect(m.to).toBe("hello@eclectik.co");
    expect(m.replyTo).toBe("marco@acme-corp.com");
    expect(m.subject).toBe("[stripe test] BMAI workshop booking: Acme BV, 3 seats");
    for (const stuk of [
      "New BMAI workshop booking",
      "Acme BV",
      "Marco de Vries",
      "marco@acme-corp.com",
      "NL",
      "eu_vat NL123456789B01",
      "EUR 1,485.00",
      "EUR 311.85",
      "EUR 1,796.85",
      "pi_1",
      "https://dashboard.stripe.com/test/payments/pi_1",
      "cs_test_1",
      "Reply to this email to reach the buyer and agree on a date within two working days.",
      "This is a test payment",
    ]) {
      expect(m.html).toContain(stuk);
    }
    expect(sendMock.mock.calls[0][1]).toEqual({ idempotencyKey: "stripe-event-evt_1" });
  });

  it("laat bij livemode het testvoorvoegsel, de testlink en de testzin weg", async () => {
    await handler.fetch(verzoek(gebeurtenis({ livemode: true })));
    const m = mail();
    expect(m.subject.startsWith("BMAI workshop booking:")).toBe(true);
    expect(m.html).toContain("https://dashboard.stripe.com/payments/pi_1");
    expect(m.html).not.toContain("test/");
    expect(m.html).not.toContain("This is a test payment");
  });

  it("schrijft een plek als 1 seat", async () => {
    regelsMock.mockResolvedValue({ data: [{ quantity: 1 }] });
    await handler.fetch(verzoek());
    expect(mail().subject).toBe("[stripe test] BMAI workshop booking: Acme BV, 1 seat");
  });

  it("valt terug op collected_information, customer_email en name", async () => {
    await handler.fetch(
      verzoek(
        gebeurtenis(
          {},
          {
            customer_email: "backup@acme-corp.com",
            customer_details: { name: "Backup Naam", address: { country: "NL" }, tax_ids: [] },
            collected_information: { business_name: "Tweede BV" },
          }
        )
      )
    );
    const m = mail();
    expect(m.subject).toContain("Tweede BV");
    expect(m.html).toContain("Backup Naam");
    expect(m.replyTo).toBe("backup@acme-corp.com");
    expect(m.html).toContain("not provided");
  });

  it("zet (no company name) als er geen bedrijf is", async () => {
    await handler.fetch(
      verzoek(gebeurtenis({}, { customer_details: { email: "a@b.nl", address: { country: "NL" }, tax_ids: [] } }))
    );
    expect(mail().subject).toContain("(no company name)");
  });

  it("laat een mail van async_payment_succeeded door", async () => {
    const r = await handler.fetch(verzoek(gebeurtenis({ type: "checkout.session.async_payment_succeeded" })));
    expect(r.status).toBe(200);
    expect(sendMock).toHaveBeenCalledTimes(1);
  });

  it("stuurt toch een mail als listLineItems gooit", async () => {
    regelsMock.mockRejectedValue(new Error("stripe stuk"));
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(200);
    expect(mail().subject).toBe("[stripe test] BMAI workshop booking: Acme BV");
    expect(mail().html).toContain("see Stripe");
  });

  it("escapet wat van de koper komt", async () => {
    await handler.fetch(
      verzoek(gebeurtenis({}, { customer_details: { ...sessie().customer_details, business_name: XSS } }))
    );
    expect(mail().html).toContain(XSS_ESCAPED);
    expect(mail().html).not.toContain(XSS);
  });

  it("gebruikt geen gedachtestreepjes", async () => {
    await handler.fetch(verzoek());
    expect(mail().subject).not.toMatch(/[\u2013\u2014]/);
    expect(mail().html).not.toMatch(/[\u2013\u2014]/);
  });
});

describe("api/stripe-webhook: gratis boeking, korting en lege telling", () => {
  it("stuurt een mail bij no_payment_required met totaal 0", async () => {
    const r = await handler.fetch(
      verzoek(gebeurtenis({}, { payment_status: "no_payment_required", amount_total: 0 }))
    );
    expect(r.status).toBe(200);
    expect(sendMock).toHaveBeenCalledTimes(1);
  });

  it("toont de korting als die er is", async () => {
    await handler.fetch(
      verzoek(gebeurtenis({}, { total_details: { amount_tax: 31185, amount_discount: 49500 } }))
    );
    expect(mail().html).toContain("Discount");
    expect(mail().html).toContain("EUR 495.00");
  });

  it.each([["nul", { amount_tax: 31185, amount_discount: 0 }], ["afwezig", { amount_tax: 31185 }]])(
    "toont geen korting bij %s",
    async (_naam, totalen) => {
      await handler.fetch(verzoek(gebeurtenis({}, { total_details: totalen })));
      expect(mail().html).not.toContain("Discount");
    }
  );

  it("telt een lege lijst als onbekend aantal", async () => {
    regelsMock.mockResolvedValue({ data: [] });
    await handler.fetch(verzoek());
    expect(mail().subject).toBe("[stripe test] BMAI workshop booking: Acme BV");
    expect(mail().html).toContain("see Stripe");
  });
});

describe("api/stripe-webhook: wat geen mail oplevert", () => {
  it.each([
    ["een ander product", { metadata: { product: "iets-anders" } }],
    ["geen metadata", { metadata: undefined }],
    ["een onbetaalde sessie", { payment_status: "unpaid" }],
  ])("geeft 200 zonder mail bij %s", async (_naam, sessieOver) => {
    const r = await handler.fetch(verzoek(gebeurtenis({}, sessieOver)));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ received: true });
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("geeft 200 zonder mail bij checkout.session.expired", async () => {
    const r = await handler.fetch(verzoek(gebeurtenis({ type: "checkout.session.expired" })));
    expect(r.status).toBe(200);
    expect(sendMock).not.toHaveBeenCalled();
  });
});

describe("api/stripe-webhook: als de mail niet lukt", () => {
  it("geeft 500 bij een error van Resend", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "nee" } });
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(500);
    expect(await r.json()).toEqual({ error: "Could not notify" });
  });

  it("geeft 500 als Resend gooit", async () => {
    sendMock.mockRejectedValue(new Error("netwerk"));
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(500);
  });

  it("geeft 500 zonder RESEND_API_KEY", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const r = await handler.fetch(verzoek());
    expect(r.status).toBe(500);
    expect(sendMock).not.toHaveBeenCalled();
  });
});

describe("api/_bmai-bestelmail: bedrag", () => {
  it("zet centen om naar een leesbaar bedrag", () => {
    expect(bedrag(49500, "eur")).toBe("EUR 495.00");
    expect(bedrag(148500, "eur")).toBe("EUR 1,485.00");
  });
  it("geeft unknown zonder bedrag", () => {
    expect(bedrag(null, "eur")).toBe("unknown");
    expect(bedrag(undefined, "eur")).toBe("unknown");
  });
});
