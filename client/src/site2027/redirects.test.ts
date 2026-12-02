// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE2027_HOSTS } from "./host";
import { OVERSTAP_REDIRECTS } from "./redirects";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

type Regel = { source: string; destination: string; permanent?: boolean; has?: { type: string; value: string }[] };
const root = resolve(__dirname, "../../..");
const vercel = JSON.parse(readFileSync(resolve(root, "vercel.json"), "utf8")) as { redirects: Regel[] };

const routes = new Set<string>([...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES]);
const van = new Set(OVERSTAP_REDIRECTS.map((r) => r.van));

describe("OVERSTAP_REDIRECTS", () => {
  it.each(OVERSTAP_REDIRECTS.map((r) => [r.van, r.naar]))("%s gaat naar %s, een route van de nieuwe site", (_v, naar) => {
    expect(routes.has(naar)).toBe(true);
  });

  it.each(OVERSTAP_REDIRECTS.map((r) => r.van))("%s is zelf geen route van de nieuwe site", (v) => {
    expect(routes.has(v)).toBe(false);
  });

  it("vormt geen ketting", () => {
    for (const r of OVERSTAP_REDIRECTS) expect(van.has(r.naar)).toBe(false);
  });
});

describe("vercel.json", () => {
  const hostRegels = vercel.redirects.filter((r) => r.has?.some((c) => c.type === "host" && SITE2027_HOSTS.some((h) => h === c.value)));

  for (const host of SITE2027_HOSTS) {
    it.each(OVERSTAP_REDIRECTS.map((r) => [r.van, r.naar]))(`${host}: %s gaat permanent naar %s`, (v, naar) => {
      const regel = vercel.redirects.find((r) => r.source === v && r.has?.some((c) => c.type === "host" && c.value === host));
      expect(regel).toBeDefined();
      expect(regel!.destination).toBe(naar);
      expect(regel!.permanent).toBe(true);
      expect(regel!.has).toEqual([{ type: "host", value: host }]);
    });
  }

  it("heeft geen 2027-hostregel die niet uit de tabel komt", () => {
    for (const regel of hostRegels) {
      expect(OVERSTAP_REDIRECTS.some((r) => r.van === regel.source && r.naar === regel.destination)).toBe(true);
    }
    expect(hostRegels).toHaveLength(OVERSTAP_REDIRECTS.length * SITE2027_HOSTS.length);
  });
});
