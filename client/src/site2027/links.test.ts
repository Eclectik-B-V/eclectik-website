import { describe, expect, it } from "vitest";
import { LINKS } from "./links";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";

describe("LINKS", () => {
  const bekend = new Set<string>([...Object.values(SITE2027_PAGES), ...SITE2027_SHARED_ROUTES]);

  it.each(Object.entries(LINKS))("%s wijst naar een route van de testsite", (_naam, pad) => {
    expect(bekend.has(pad.split("#")[0])).toBe(true);
  });
});
