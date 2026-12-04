import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import handler, { REVIEW_HOSTS } from "./review-start.js";
import { invoke, stubConsole } from "./_test-helpers.js";
import { SITE2027_HOSTS } from "../client/src/site2027/host";
import { codeUitHash } from "../client/src/site2027/review/toegang";

const CODE = "abc-DEF_123";
const get = (headers: Record<string, string>) => invoke(handler, { method: "GET", headers });

describe("review-start: the short review link", () => {
  let consoleStub: ReturnType<typeof stubConsole>;

  beforeEach(() => {
    consoleStub = stubConsole();
    process.env.REVIEW_CODE = CODE;
  });

  afterEach(() => {
    consoleStub.restore();
    delete process.env.REVIEW_CODE;
  });

  it("redirects the test host to the fragment the client understands", async () => {
    const out = await get({ host: "2027.eclectik.co" });
    expect(out.status).toBe(302);
    expect(out.headers.location).toBe(`/#review=${CODE}`);
    expect(out.headers["cache-control"]).toBe("no-store");
    // The client must be able to read the code back out of that fragment.
    expect(codeUitHash(out.headers.location.slice(1))).toBe(CODE);
  });

  it("accepts every host of the test site, also behind a proxy header", async () => {
    for (const host of SITE2027_HOSTS) {
      expect((await get({ host })).status).toBe(302);
      expect((await get({ host: "internal.vercel.app", "x-forwarded-host": host })).status).toBe(302);
    }
  });

  it("normalises case, port and a trailing dot in the host", async () => {
    expect((await get({ host: "2027.Eclectik.co:443" })).status).toBe(302);
    expect((await get({ host: "2027.eclectik.co." })).status).toBe(302);
  });

  it.each(["www.eclectik.co", "eclectik.co", "eclectik-website.vercel.app", "2027.eclectik.co.evil.example"])(
    "answers 404 without a code on %s",
    async (host) => {
      const out = await get({ host });
      expect(out.status).toBe(404);
      expect(out.headers.location).toBeUndefined();
      expect(JSON.stringify(out.body)).not.toContain(CODE);
    },
  );

  it("answers 404 when the forwarded host is not the test site, whatever host says", async () => {
    const out = await get({ host: "2027.eclectik.co", "x-forwarded-host": "www.eclectik.co" });
    expect(out.status).toBe(404);
    expect(out.headers.location).toBeUndefined();
  });

  it("answers 404 without any host header", async () => {
    expect((await get({})).status).toBe(404);
  });

  it("refuses other methods", async () => {
    const out = await invoke(handler, { method: "POST", headers: { host: "2027.eclectik.co" } });
    expect(out.status).toBe(405);
    expect(out.headers.location).toBeUndefined();
  });

  it("fails loudly when REVIEW_CODE is missing", async () => {
    delete process.env.REVIEW_CODE;
    const out = await get({ host: "2027.eclectik.co" });
    expect(out.status).toBe(500);
    expect(out.headers.location).toBeUndefined();
    expect(consoleStub.errorSpy).toHaveBeenCalled();
  });

  it.each(["met spatie", "a#b", "a/b", "x".repeat(101)])(
    "fails instead of sending a code the client cannot read (%s)",
    async (bad) => {
      process.env.REVIEW_CODE = bad;
      const out = await get({ host: "2027.eclectik.co" });
      expect(out.status).toBe(500);
      expect(out.headers.location).toBeUndefined();
    },
  );

  it("never logs the code", async () => {
    await get({ host: "2027.eclectik.co" });
    await get({ host: "www.eclectik.co" });
    const logged = JSON.stringify([...consoleStub.errorSpy.mock.calls, ...consoleStub.warnSpy.mock.calls]);
    expect(logged).not.toContain(CODE);
  });
});

describe("review-start: host list and routing stay in sync", () => {
  const vercel = JSON.parse(readFileSync(resolve(__dirname, "../vercel.json"), "utf8")) as {
    rewrites: { source: string; destination: string; has?: { type: string; value: string }[] }[];
  };

  it("uses the same hosts as the client", () => {
    expect([...REVIEW_HOSTS].sort()).toEqual([...SITE2027_HOSTS].sort());
  });

  it.each([...SITE2027_HOSTS])("vercel.json rewrites /review on %s to this function", (host) => {
    const index = vercel.rewrites.findIndex(
      (r) => r.source === "/review" && r.has?.some((c) => c.type === "host" && c.value === host),
    );
    expect(index).toBeGreaterThanOrEqual(0);
    expect(vercel.rewrites[index].destination).toBe("/api/review-start");
    // It must win from the catch-all that serves the app.
    const catchAll = vercel.rewrites.findIndex((r) => r.destination === "/index.html");
    expect(index).toBeLessThan(catchAll);
  });

  it("has no /review rewrite without a host condition", () => {
    const open = vercel.rewrites.filter((r) => r.source === "/review" && !r.has?.length);
    expect(open).toEqual([]);
  });
});
