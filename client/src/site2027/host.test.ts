import { describe, expect, it } from "vitest";
import { isSite2027Host } from "./host";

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
