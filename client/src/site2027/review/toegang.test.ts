import { afterEach, describe, expect, it, vi } from "vitest";
import { CODE_KEY, codeUitHash, leesCode, startReviewToegang, wisToegang } from "./toegang";

function maakWindow(hash: string, opslag: Map<string, string>, kapot = false) {
  const replaceState = vi.fn();
  vi.stubGlobal("window", {
    location: { hash, pathname: "/bmai", search: "?a=1" },
    history: { replaceState },
    localStorage: {
      getItem: (k: string) => {
        if (kapot) throw new Error("geblokkeerd");
        return opslag.get(k) ?? null;
      },
      setItem: (k: string, v: string) => {
        if (kapot) throw new Error("geblokkeerd");
        opslag.set(k, v);
      },
      removeItem: (k: string) => {
        if (kapot) throw new Error("geblokkeerd");
        opslag.delete(k);
      },
    },
  });
  return { replaceState };
}

afterEach(() => vi.unstubAllGlobals());

describe("codeUitHash", () => {
  it("leest de code uit de hash en weigert de rest", () => {
    expect(codeUitHash("#review=abc123")).toBe("abc123");
    expect(codeUitHash("#poster")).toBeNull();
    expect(codeUitHash("#review=")).toBeNull();
    expect(codeUitHash("#review=a b")).toBeNull();
    expect(codeUitHash("")).toBeNull();
  });
});

describe("startReviewToegang", () => {
  it("geeft false en gooit niet als de opslag geblokkeerd is", () => {
    maakWindow("#review=abc", new Map(), true);
    expect(startReviewToegang()).toBe(false);
  });

  it("bewaart de code en haalt de hash uit de adresbalk", () => {
    const opslag = new Map<string, string>();
    const { replaceState } = maakWindow("#review=abc", opslag);
    expect(startReviewToegang()).toBe(true);
    expect(opslag.get(CODE_KEY)).toBe("abc");
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(replaceState.mock.calls[0][2]).toBe("/bmai?a=1");
  });

  it("geeft true als er al een code bewaard is en laat de hash met rust als die ontbreekt", () => {
    const { replaceState } = maakWindow("", new Map([[CODE_KEY, "oud"]]));
    expect(startReviewToegang()).toBe(true);
    expect(replaceState).not.toHaveBeenCalled();
  });

  it("leesCode en wisToegang werken met de opslag", () => {
    const opslag = new Map([[CODE_KEY, "abc"]]);
    maakWindow("", opslag);
    expect(leesCode()).toBe("abc");
    wisToegang();
    expect(leesCode()).toBeNull();
  });
});
