import { describe, expect, it } from "vitest";
import {
  BMAI_HOSTS,
  BMAI_ORIGIN,
  BMAI_OP_EIGEN_DOMEIN,
  BMAI_VERBORGEN,
  NIEUWE_SITE_OP_WWW,
  eclectikOriginVoorBmai,
  isBmaiHost,
  isBmaiSite,
  isNieuweSiteVoor,
  isSite2027Host,
} from "./host";

describe("isSite2027Host", () => {
  it.each(["2027.eclectik.co", "www.2027.eclectik.co", "WWW.2027.eclectik.co", "2027.eclectik.co."])(
    "is waar voor %s",
    (host) => expect(isSite2027Host(host)).toBe(true),
  );

  it.each([
    "www.eclectik.co",
    "eclectik.co",
    "localhost",
    "eclectik-website.vercel.app",
    "2027.eclectik.co.evil.com",
    "evil2027.eclectik.co",
    "",
  ])("is onwaar voor '%s'", (host) => expect(isSite2027Host(host)).toBe(false));
});

describe("isNieuweSiteVoor", () => {
  it("www toont de oude site zolang de schakelaar uit staat", () => {
    expect(isNieuweSiteVoor("www.eclectik.co", false)).toBe(false);
    expect(isNieuweSiteVoor("eclectik.co", false)).toBe(false);
  });
  it("www toont de nieuwe site als de schakelaar aan staat", () => {
    expect(isNieuweSiteVoor("www.eclectik.co", true)).toBe(true);
  });
  it("de testhost toont altijd de nieuwe site", () => {
    expect(isNieuweSiteVoor("2027.eclectik.co", false)).toBe(true);
    expect(isNieuweSiteVoor("WWW.2027.ECLECTIK.CO.", false)).toBe(true);
  });
  it("de schakelaar staat uit tot de overstapdag", () => {
    expect(NIEUWE_SITE_OP_WWW).toBe(false);
  });
});

describe("isBmaiHost", () => {
  it.each(["www.letsbmai.com", "letsbmai.com", "WWW.LetsBMAI.com", "letsbmai.com."])("is waar voor %s", (host) =>
    expect(isBmaiHost(host)).toBe(true),
  );
  it.each([
    "www.eclectik.co",
    "2027.eclectik.co",
    "localhost",
    "eclectik-website.vercel.app",
    "letsbmai.com.evil.com",
    "evilletsbmai.com",
    "app.letsbmai.com",
    "",
  ])("is onwaar voor '%s'", (host) => expect(isBmaiHost(host)).toBe(false));
  it("de BMAI-hosts zijn geen testhosts en andersom", () => {
    for (const host of BMAI_HOSTS) expect(isSite2027Host(host)).toBe(false);
    expect(isBmaiHost("2027.eclectik.co")).toBe(false);
  });
});

describe("schakelaars en origins van BMAI", () => {
  it("stand: nog verborgen, maar de Eclectik-site linkt door naar het eigen domein", () => {
    expect(BMAI_VERBORGEN).toBe(true);
    expect(BMAI_OP_EIGEN_DOMEIN).toBe(true);
  });
  it("de canonieke origin is www", () => expect(BMAI_ORIGIN).toBe("https://www.letsbmai.com"));
  it("linkt naar de testsite tot www de nieuwe site toont", () => {
    expect(eclectikOriginVoorBmai(false)).toBe("https://2027.eclectik.co");
    expect(eclectikOriginVoorBmai(true)).toBe("https://www.eclectik.co");
  });
  it("isBmaiSite is onwaar zonder window en gooit niet", () => expect(isBmaiSite()).toBe(false));
});
