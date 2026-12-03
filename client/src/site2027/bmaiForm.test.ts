import { describe, expect, it } from "vitest";
import { bouwPosterBody, valideerPosterVelden } from "./bmaiForm";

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

describe("bouwPosterBody", () => {
  it("knipt spaties weg", () => {
    const body = bouwPosterBody({ ...geldig, name: "  Ada ", email: " ada@example.com  ", company: "\tAcme " }, false);
    expect(body).toMatchObject({ name: "Ada", email: "ada@example.com", company: "Acme" });
  });

  it("markeert een inzending van de testhost", () => {
    expect(bouwPosterBody(geldig, true).site).toBe("2027");
  });

  it("stuurt op www geen site mee, zodat de download in het CRM komt", () => {
    expect("site" in bouwPosterBody(geldig, false)).toBe(false);
  });

  it("stuurt de vinkjes als booleans mee", () => {
    expect(bouwPosterBody(geldig, false)).toMatchObject({ workshop: false, consentMarketing: false });
    expect(bouwPosterBody({ ...geldig, workshop: true, consentMarketing: true }, false)).toMatchObject({
      workshop: true,
      consentMarketing: true,
    });
  });

  it("stuurt op de testhost precies de velden van het endpoint, met site", () => {
    expect(Object.keys(bouwPosterBody(geldig, true)).sort()).toEqual(
      ["company", "consentMarketing", "email", "name", "site", "workshop"],
    );
  });

  it("stuurt op www dezelfde velden zonder site", () => {
    expect(Object.keys(bouwPosterBody(geldig, false)).sort()).toEqual(
      ["company", "consentMarketing", "email", "name", "workshop"],
    );
  });

  it("stuurt voor de poster geen document mee", () => {
    expect("document" in bouwPosterBody(geldig, false)).toBe(false);
    expect("document" in bouwPosterBody(geldig, false, "poster")).toBe(false);
  });

  it("stuurt voor de gids document guide mee", () => {
    expect(bouwPosterBody(geldig, true, "guide")).toEqual({ ...geldig, site: "2027", document: "guide" });
  });
});
