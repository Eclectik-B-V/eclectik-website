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
    const body = bouwPosterBody({ ...geldig, name: "  Ada ", email: " ada@example.com  ", company: "\tAcme " });
    expect(body).toMatchObject({ name: "Ada", email: "ada@example.com", company: "Acme" });
  });

  it("zet site altijd op 2027", () => {
    expect(bouwPosterBody(geldig).site).toBe("2027");
  });

  it("stuurt de vinkjes als booleans mee", () => {
    expect(bouwPosterBody(geldig)).toMatchObject({ workshop: false, consentMarketing: false });
    expect(bouwPosterBody({ ...geldig, workshop: true, consentMarketing: true })).toMatchObject({
      workshop: true,
      consentMarketing: true,
    });
  });

  it("stuurt precies de velden van het endpoint", () => {
    expect(Object.keys(bouwPosterBody(geldig)).sort()).toEqual(
      ["company", "consentMarketing", "email", "name", "site", "workshop"],
    );
  });
});
