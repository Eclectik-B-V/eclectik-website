import { describe, expect, it } from "vitest";
import * as host from "../client/src/site2027/host";
import { BMAI_BETALEN_LIVE, BMAI_LADDER, WORKSHOP_ANNULEER_PAD, WORKSHOP_BEDANKT_PAD, WORKSHOP_PLEKKEN, WORKSHOP_PRODUCT, pilTekst, prijsLabel } from "./bmaiLadder";
import { BMAI_HOSTS, BMAI_ORIGIN, isBmaiHost } from "./bmaiSite";

describe("BMAI-ladder", () => {
  it("heeft de vijf stappen met de prijzen van 1 december 2026", () => {
    expect(BMAI_LADDER.map((s) => [s.nr, s.id, s.prijsEur])).toEqual([
      [1, "canvas", 0], [2, "guide", 0], [3, "tool", 395], [4, "workshop", 495], [5, "facilitated", 7995],
    ]);
  });
  it("schrijft prijzen op zijn Engels", () => {
    expect(prijsLabel(0)).toBe("Free");
    expect(prijsLabel(395)).toBe("€395");
    expect(prijsLabel(7995)).toBe("€7,995");
  });
  it("maakt de pil van nummer en prijs", () => {
    expect(pilTekst("canvas")).toBe("01 · Free");
    expect(pilTekst("workshop")).toBe("04 · €495");
    expect(pilTekst("facilitated")).toBe("05 · €7,995");
  });
  it("staat niet op live en kent de grenzen van de workshop", () => {
    expect(BMAI_BETALEN_LIVE).toBe(false);
    expect(WORKSHOP_PLEKKEN).toEqual({ min: 1, max: 10 });
    expect(WORKSHOP_PRODUCT).toBe("bmai-sessionleader-workshop");
    expect(WORKSHOP_BEDANKT_PAD).toBe("/workshop/thanks");
    expect(WORKSHOP_ANNULEER_PAD).toBe("/#start");
  });
});

describe("BMAI-hosts in shared", () => {
  it("host.ts geeft dezelfde lijst en functie door", () => {
    expect(host.BMAI_HOSTS).toBe(BMAI_HOSTS);
    expect(host.BMAI_ORIGIN).toBe(BMAI_ORIGIN);
    expect(host.isBmaiHost).toBe(isBmaiHost);
  });
  it("herkent de hosts met hoofdletters en een punt erachter", () => {
    expect(isBmaiHost("WWW.LetsBMAI.com.")).toBe(true);
    expect(isBmaiHost("www.eclectik.co")).toBe(false);
    expect(isBmaiHost("letsbmai.com.evil.com")).toBe(false);
  });
});
