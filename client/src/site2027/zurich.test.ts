import { describe, expect, it } from "vitest";
import { NAVIGATION } from "./navigation";
import { zichtbaar, zurichVoorbij } from "./zurich";

describe("Zürich verdwijnt na 28 januari 2027", () => {
  it("is voorbij vanaf middernacht Zürich", () => {
    expect(zurichVoorbij(new Date("2027-01-28T22:59:59Z"))).toBe(false); // 23:59:59 in Zürich
    expect(zurichVoorbij(new Date("2027-01-28T23:00:00Z"))).toBe(true); // middernacht
  });

  it("filtert de knop en het menu-item", () => {
    expect(zichtbaar(NAVIGATION.home.buttons, new Date("2027-01-28T12:00:00Z")).map((b) => b.label)).toEqual([
      "Jan 28 Zurich event",
      "Download BMAI",
    ]);
    expect(zichtbaar(NAVIGATION.home.buttons, new Date("2027-01-29T00:30:00+01:00")).map((b) => b.label)).toEqual([
      "Download BMAI",
    ]);
    expect(
      zichtbaar(NAVIGATION.proveIt.items, new Date("2027-01-29T12:00:00Z")).some(
        (i) => i.kind === "link" && i.href === "#zurich",
      ),
    ).toBe(false);
  });
});
