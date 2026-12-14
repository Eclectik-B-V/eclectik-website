import { existsSync } from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import handler, { GUIDE_URL, POSTER_URL } from "./bmai-poster.js";
import { invoke, stubConsole, crmOk, crmFail, XSS, XSS_ESCAPED } from "./_test-helpers.js";

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

const validBody = (over: Record<string, unknown> = {}) => ({
  name: "Marco de Vries",
  email: "marco@acme-corp.com",
  company: "Acme BV",
  consentMarketing: true,
  ...over,
});

const post = (body: unknown = validBody()) => invoke(handler, { method: "POST", body });
const crmBody = (call: any) => JSON.parse(call[1].body);
const mail = () => sendMock.mock.calls[0][0];

let console_: ReturnType<typeof stubConsole>;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  console_ = stubConsole();
  fetchMock = vi.fn().mockResolvedValue(crmOk());
  vi.stubGlobal("fetch", fetchMock);
  sendMock.mockResolvedValue({ data: { id: "m1" }, error: null });
  vi.stubEnv("CRM_BASE_URL", "https://crm.example.com");
  vi.stubEnv("CRM_WEBHOOK_SECRET", "s3cret");
  vi.stubEnv("RESEND_API_KEY", "re_test_key");
  vi.stubEnv("CONTACT_FROM_EMAIL", "site@eclectik.co");
  vi.stubEnv("CONTACT_TO_EMAIL", "hello@eclectik.co");
});

afterEach(() => {
  console_.restore();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("api/bmai-poster: de poort", () => {
  it.each(["GET", "PUT", "DELETE"])("%s returns 405", async method => {
    const res = await invoke(handler, { method, body: validBody() });
    expect(res.status).toBe(405);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("geeft de poster ook zonder toestemming voor marketingmail", async () => {
    const res = await post(validBody({ consentMarketing: false }));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
    expect(crmBody(fetchMock.mock.calls[0]).consentMarketing).toBe(false);
    expect(mail().html).toContain("Marketing opt-in:</strong> no");
  });

  it("neemt een ontbrekende toestemming als nee", async () => {
    const { consentMarketing: _weg, ...zonder } = validBody();
    const res = await post(zonder);
    expect(res.status).toBe(200);
    expect(crmBody(fetchMock.mock.calls[0]).consentMarketing).toBe(false);
  });

  it.each(["2026", "letsbmai.com", "LETSBMAI", ""])("weigert de onbekende site '%s'", async (site) => {
    const res = await post(validBody({ site }));
    expect(res.status).toBe(400);
    expect(res.body.url).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it.each(["name", "email", "company"])("weigert een aanvraag zonder %s", async field => {
    const res = await post(validBody({ [field]: "  " }));
    expect(res.status).toBe(400);
    expect(res.body.url).toBeUndefined();
  });

  it("weigert een adres dat geen adres is", async () => {
    const res = await post(validBody({ email: "geen adres" }));
    expect(res.status).toBe(400);
  });

  it("noemt geen veldnamen in een afwijzing", async () => {
    const res = await post(validBody({ email: "geen adres" }));
    expect(JSON.stringify(res.body)).not.toContain("email");
  });
});

describe("api/bmai-poster: de poster", () => {
  it("geeft de link naar de poster terug", async () => {
    const res = await post();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
  });

  it("wijst naar een PDF die echt in client/public staat", () => {
    expect(POSTER_URL).toMatch(/^\/downloads\/.+\.pdf$/);
    expect(existsSync(new URL(`../client/public${POSTER_URL}`, import.meta.url))).toBe(true);
  });
});

describe("api/bmai-poster: wat er naar het CRM gaat", () => {
  it("stuurt een bmai_poster_download-signaal met de opt-in", async () => {
    await post(validBody({ src: "linkedin" }));
    expect(fetchMock.mock.calls[0][0]).toBe("https://crm.example.com/api/website-signal");
    expect(crmBody(fetchMock.mock.calls[0])).toEqual({
      source: "website",
      event: "bmai_poster_download",
      email: "marco@acme-corp.com",
      name: "Marco de Vries",
      company: "Acme BV",
      consentMarketing: true,
      workshop: false,
      src: "linkedin",
    });
  });

  it("stuurt de workshopwens mee", async () => {
    await post(validBody({ workshop: true }));
    expect(crmBody(fetchMock.mock.calls[0]).workshop).toBe(true);
  });

  it("zet workshop standaard op false", async () => {
    await post();
    expect(crmBody(fetchMock.mock.calls[0]).workshop).toBe(false);
  });

  it("knipt spaties van de velden", async () => {
    await post(validBody({ name: "  Marco de Vries ", company: " Acme BV  " }));
    const body = crmBody(fetchMock.mock.calls[0]);
    expect(body.name).toBe("Marco de Vries");
    expect(body.company).toBe("Acme BV");
  });
});

describe("api/bmai-poster: de mail", () => {
  it("meldt de download met naam en bedrijf", async () => {
    await post();
    expect(mail().subject).toBe("BMAI poster download: Marco de Vries, Acme BV");
    expect(mail().replyTo).toBe("marco@acme-corp.com");
    expect(mail().html).toContain("In the leads tab:</strong> yes");
  });

  it("zet opt-in en workshop in de mail", async () => {
    await post(validBody({ workshop: true }));
    expect(mail().html).toContain("Marketing opt-in:</strong> yes");
    expect(mail().html).toContain("Workshop:</strong> yes");
    sendMock.mockClear();
    await post(validBody({ consentMarketing: false }));
    expect(mail().html).toContain("Workshop:</strong> no");
  });

  it("zegt dat hij met de hand moet als het CRM hem niet nam", async () => {
    fetchMock.mockResolvedValue(crmFail());
    await post();
    expect(mail().html).toContain("Add this one by hand");
  });

  it("ontsnapt wat een bezoeker invult", async () => {
    await post(validBody({ company: XSS }));
    expect(mail().html).toContain(XSS_ESCAPED);
    expect(mail().html).not.toContain(XSS);
  });

  it("gebruikt nergens een em dash of en dash", async () => {
    await post();
    expect(mail().subject).not.toMatch(/[—–]/);
    expect(mail().html).not.toMatch(/[—–]/);
  });
});

describe("api/bmai-poster: wanneer is hij binnen", () => {
  it("geeft de poster als het CRM faalt maar de mail aankomt", async () => {
    fetchMock.mockResolvedValue(crmFail());
    const res = await post();
    expect(res.status).toBe(200);
    expect(res.body.url).toBe(POSTER_URL);
  });

  it("geeft de poster als de mail faalt maar het CRM hem nam", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "nope" } });
    const res = await post();
    expect(res.status).toBe(200);
  });

  it("geeft geen poster als allebei mislukken", async () => {
    fetchMock.mockResolvedValue(crmFail());
    sendMock.mockRejectedValue(new Error("boom"));
    const res = await post();
    expect(res.status).toBe(502);
    expect(res.body.url).toBeUndefined();
  });
});

describe("api/bmai-poster: inzendingen van de testsite", () => {
  const post2027 = (over: Record<string, unknown> = {}) =>
    post(validBody({ site: "2027", ...over }));

  it("roept het CRM niet aan en geeft de poster", async () => {
    const res = await post2027();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
  });

  it("zet [2027 test] voor het onderwerp en een testregel in de mail", async () => {
    await post2027({ workshop: true });
    expect(mail().subject).toBe("[2027 test] BMAI poster download: Marco de Vries, Acme BV");
    expect(mail().html).toContain(
      "<p><strong>Test:</strong> submitted on 2027.eclectik.co, not stored in the CRM.</p>"
    );
    expect(mail().html).toContain("Workshop:</strong> yes");
    expect(mail().html).not.toMatch(/[—–]/);
    expect(mail().subject).not.toMatch(/[—–]/);
  });

  it("geeft 502 zonder link als de mail mislukt", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "nope" } });
    const res = await post2027();
    expect(res.status).toBe(502);
    expect(res.body.url).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("zet de testregel niet in een mail van www", async () => {
    await post();
    expect(mail().subject).not.toContain("[2027 test]");
    expect(mail().html).not.toContain("Test:");
  });
});

describe("api/bmai-poster: het BMAI-domein zolang het verborgen is", () => {
  const postBmai = (over: Record<string, unknown> = {}) => post(validBody({ site: "letsbmai", ...over }));

  it("geeft de poster en slaat het CRM over, ook met CRM-instellingen", async () => {
    const res = await postBmai();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("zet [letsbmai test] voor het onderwerp en noemt het domein in de mail", async () => {
    await postBmai();
    expect(mail().subject).toBe("[letsbmai test] BMAI poster download: Marco de Vries, Acme BV");
    expect(mail().html).toContain(
      "<p><strong>Test:</strong> submitted on www.letsbmai.com, not stored in the CRM.</p>",
    );
    expect(mail().html).not.toContain("2027.eclectik.co");
  });

  it("geeft 502 zonder link als de mail mislukt", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "kapot" } });
    const res = await postBmai();
    expect(res.status).toBe(502);
    expect(res.body.url).toBeUndefined();
  });

  it("geeft de guide met het eigen onderwerp", async () => {
    const res = await postBmai({ document: "guide" });
    expect(res.body).toEqual({ ok: true, url: GUIDE_URL });
    expect(mail().subject).toBe("[letsbmai test] BMAI workshop guide download: Marco de Vries, Acme BV");
  });
});

describe("api/bmai-poster: de workshop guide", () => {
  const guide = (over: Record<string, unknown> = {}) => post(validBody({ document: "guide", ...over }));

  it("geeft de link naar de gids terug", async () => {
    const res = await guide();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, url: GUIDE_URL });
  });

  it("wijst naar een eigen PDF die echt in client/public staat", () => {
    expect(GUIDE_URL).toMatch(/^\/downloads\/.+\.pdf$/);
    expect(GUIDE_URL).not.toBe(POSTER_URL);
    expect(existsSync(new URL(`../client/public${GUIDE_URL}`, import.meta.url))).toBe(true);
  });

  it("stuurt een bmai_guide_download-signaal met dezelfde velden", async () => {
    await guide({ src: "linkedin" });
    expect(crmBody(fetchMock.mock.calls[0])).toEqual({
      source: "website",
      event: "bmai_guide_download",
      email: "marco@acme-corp.com",
      name: "Marco de Vries",
      company: "Acme BV",
      consentMarketing: true,
      workshop: false,
      src: "linkedin",
    });
  });

  it("noemt de gids in onderwerp en kop van de mail", async () => {
    await guide();
    expect(mail().subject).toBe("BMAI workshop guide download: Marco de Vries, Acme BV");
    expect(mail().html).toContain("BMAI workshop guide downloaded");
  });

  it("slaat op de testhost het CRM over en geeft toch de gids", async () => {
    const res = await guide({ site: "2027" });
    expect(res.body).toEqual({ ok: true, url: GUIDE_URL });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mail().subject).toBe("[2027 test] BMAI workshop guide download: Marco de Vries, Acme BV");
  });

  it("weigert een onbekend document", async () => {
    const res = await guide({ document: "slides" });
    expect(res.status).toBe(400);
    expect(res.body.url).toBeUndefined();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("behandelt een expliciet poster-document als zonder veld", async () => {
    const res = await guide({ document: "poster" });
    expect(res.body).toEqual({ ok: true, url: POSTER_URL });
    expect(crmBody(fetchMock.mock.calls[0]).event).toBe("bmai_poster_download");
    expect(mail().subject).toBe("BMAI poster download: Marco de Vries, Acme BV");
  });
});
