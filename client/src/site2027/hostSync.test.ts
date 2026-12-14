// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BMAI_HOSTS, BMAI_VERBORGEN, SITE2027_HOSTS } from "./host";

// De hostlijst staat op drie plekken: host.ts (de BMAI-hosts in shared/bmaiSite.ts), de twee inline scripts in client/index.html
// en de headerregels in vercel.json: twee voor de testsite en twee voor de BMAI-hosts. Deze test
// houdt ze gelijk. De vierde plek, de korte reviewlink in api/review-start.ts met zijn rewrites,
// wordt bewaakt in api/review-start.test.ts.
const root = resolve(__dirname, "../../..");
const html = readFileSync(resolve(root, "client/index.html"), "utf8");
const vercel = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8")) as {
  headers: { source: string; has?: { type: string; value: string }[]; headers: { key: string; value: string }[] }[];
};

describe("SITE2027_HOSTS blijft gelijk in index.html en vercel.json", () => {
  it.each([...SITE2027_HOSTS])("%s staat in beide inline scripts van index.html", (host) => {
    const treffers = html.split(`'${host}'`).length - 1;
    expect(treffers).toBeGreaterThanOrEqual(2);
  });

  it.each([...SITE2027_HOSTS])("%s heeft een noindex-regel met hostvoorwaarde in vercel.json", (host) => {
    const regel = vercel.headers.find((h) => h.has?.some((c) => c.type === "host" && c.value === host));
    expect(regel).toBeDefined();
    const robots = regel!.headers.find((h) => h.key === "X-Robots-Tag");
    expect(robots?.value).toContain("noindex");
  });

  it("index.html noemt geen host die niet in SITE2027_HOSTS staat", () => {
    const gevonden = new Set(html.match(/'(?:www\.)?2027\.eclectik\.co'/g)?.map((m) => m.slice(1, -1)));
    expect([...gevonden].sort()).toEqual([...SITE2027_HOSTS].sort());
  });
});

describe("BMAI_HOSTS volgt BMAI_VERBORGEN in index.html en vercel.json", () => {
  it.each([...BMAI_HOSTS])("%s staat in beide inline scripts zolang het domein verborgen is", (host) => {
    const treffers = html.split(`'${host}'`).length - 1;
    if (BMAI_VERBORGEN) expect(treffers).toBe(2);
    else expect(treffers).toBe(0);
  });

  it.each([...BMAI_HOSTS])("%s heeft een noindex-regel zolang het domein verborgen is", (host) => {
    const regel = vercel.headers.find((h) => h.has?.some((c) => c.type === "host" && c.value === host));
    if (!BMAI_VERBORGEN) return expect(regel).toBeUndefined();
    expect(regel).toBeDefined();
    expect(regel!.source).toBe("/(.*)");
    expect(regel!.has).toEqual([{ type: "host", value: host }]);
    expect(regel!.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }]);
  });
});
