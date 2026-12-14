import { describe, expect, it } from "vitest";
import { bouwPosterBody, posterTestbron, valideerPosterVelden } from "./bmaiForm";

const geldig = { name: "Ada", email: "ada@example.com", company: "Acme", workshop: false, consentMarketing: false };

describe("valideerPosterVelden", () => {
  it("accepteert ingevulde velden", () => {
    expect(valideerPosterVelden(geldig)).toBe(true);
  });

  it.each(["name", "email", "company"] as const)("weigert een leeg veld %s", (veld) => {
    expect(valideerPosterVelden({ ...geldig, [veld]: "" })).toBe(false);
  });

  it.each(["name", "email", "company"] as const)("weigert een veld %s met alleen spaties", (veld) => {
    expect(valideerPosterVelden({ ...geldig, [veld]: "   \t " })).toBe(false);
  });

  it("vraagt de vinkjes niet af", () => {
    expect(valideerPosterVelden({ ...geldig, workshop: false, consentMarketing: false })).toBe(true);
  });
});

describe("posterTestbron", () => {
  it("BMAI-domein, verborgen: testmail met eigen label", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: true, bmaiVerborgen: true })).toBe("letsbmai");
  });
  it("BMAI-domein, openbaar: geen testbron, dus naar het CRM", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: true, bmaiVerborgen: false })).toBeUndefined();
  });
  it("testhost: zoals het was", () => {
    expect(posterTestbron({ opSite2027: true, opBmai: false, bmaiVerborgen: true })).toBe("2027");
  });
  it("www: geen testbron", () => {
    expect(posterTestbron({ opSite2027: false, opBmai: false, bmaiVerborgen: true })).toBeUndefined();
  });
});

describe("bouwPosterBody", () => {
  it("knipt spaties weg", () => {
    const body = bouwPosterBody({ ...geldig, name: "  Ada ", email: " ada@example.com  ", company: "\tAcme " }, undefined);
    expect(body).toMatchObject({ name: "Ada", email: "ada@example.com", company: "Acme" });
  });

  it("markeert een inzending van de testhost", () => {
    expect(bouwPosterBody(geldig, "2027").site).toBe("2027");
  });

  it("stuurt op www geen site mee, zodat de download in het CRM komt", () => {
    expect("site" in bouwPosterBody(geldig, undefined)).toBe(false);
  });

  it("stuurt de vinkjes als booleans mee", () => {
    expect(bouwPosterBody(geldig, undefined)).toMatchObject({ workshop: false, consentMarketing: false });
    expect(bouwPosterBody({ ...geldig, workshop: true, consentMarketing: true }, undefined)).toMatchObject({
      workshop: true,
      consentMarketing: true,
    });
  });

  it("stuurt op de testhost precies de velden van het endpoint, met site", () => {
    expect(Object.keys(bouwPosterBody(geldig, "2027")).sort()).toEqual(
      ["company", "consentMarketing", "email", "name", "site", "workshop"],
    );
  });

  it("stuurt op www dezelfde velden zonder site", () => {
    expect(Object.keys(bouwPosterBody(geldig, undefined)).sort()).toEqual(
      ["company", "consentMarketing", "email", "name", "workshop"],
    );
  });

  it("stuurt voor de poster geen document mee", () => {
    expect("document" in bouwPosterBody(geldig, undefined)).toBe(false);
    expect("document" in bouwPosterBody(geldig, undefined, "poster")).toBe(false);
  });

  it("stuurt voor de gids document guide mee", () => {
    expect(bouwPosterBody(geldig, "2027", "guide")).toEqual({ ...geldig, site: "2027", document: "guide" });
  });

  it("markeert een inzending van het BMAI-domein", () => {
    expect(bouwPosterBody(geldig, "letsbmai", "guide")).toEqual({ ...geldig, site: "letsbmai", document: "guide" });
  });
});
