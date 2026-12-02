import { describe, expect, it } from "vitest";
import { NIEUWE_SITE_OP_WWW, isNieuweSiteVoor, isSite2027Host } from "./host";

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
