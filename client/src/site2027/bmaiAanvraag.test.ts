import { describe, expect, it } from "vitest";
import { AANVRAAG, bouwAanvraagBody, keuzeUitHash, keuzeUitHref, valideerAanvraag, type AanvraagVelden } from "./bmaiAanvraag";

const GOED: AanvraagVelden = {
  firstName: "  Anna ",
  lastName: " de Vries ",
  email: " anna@voorbeeld.nl ",
  company: " Voorbeeld BV ",
  role: " HR lead ",
  consent: true,
  consentMarketing: false,
};

describe("keuzeUitHash", () => {
  it("herkent #waitlist en #request", () => {
    expect(keuzeUitHash("#waitlist")).toBe("waitlist");
    expect(keuzeUitHash("#request")).toBe("request");
  });

  it.each(["", "#poster", "#Request", "waitlist"])("geeft undefined voor %j", (hash) => {
    expect(keuzeUitHash(hash)).toBeUndefined();
  });
});

describe("valideerAanvraag", () => {
  it("accepteert complete velden", () => {
    expect(valideerAanvraag(GOED)).toBe(true);
  });

  it("weigert een leeg bedrijf", () => {
    expect(valideerAanvraag({ ...GOED, company: "" })).toBe(false);
  });

  it("weigert een voornaam met alleen spaties", () => {
    expect(valideerAanvraag({ ...GOED, firstName: "   " })).toBe(false);
  });

  it("weigert zonder toestemming", () => {
    expect(valideerAanvraag({ ...GOED, consent: false })).toBe(false);
  });

  it("laat de rol leeg toe", () => {
    expect(valideerAanvraag({ ...GOED, role: "" })).toBe(true);
  });
});

describe("bouwAanvraagBody", () => {
  it("trimt de velden en zet de wachtlijst op app", () => {
    expect(bouwAanvraagBody(GOED, "waitlist", undefined)).toEqual({
      firstName: "Anna",
      lastName: "de Vries",
      email: "anna@voorbeeld.nl",
      company: "Voorbeeld BV",
      role: "HR lead",
      interest: "app",
      src: "letsbmai-ladder-3",
      consent: true,
      consentMarketing: false,
    });
  });

  it("zet de aanvraag op facilitated", () => {
    const body = bouwAanvraagBody({ ...GOED, consentMarketing: true }, "request", undefined);
    expect(body.interest).toBe("facilitated");
    expect(body.src).toBe("letsbmai-ladder-5");
    expect(body.consentMarketing).toBe(true);
  });

  it("zet site bij een testbron en laat het anders weg", () => {
    expect(bouwAanvraagBody(GOED, "request", "letsbmai").site).toBe("letsbmai");
    expect(bouwAanvraagBody(GOED, "request", "2027").site).toBe("2027");
    expect("site" in bouwAanvraagBody(GOED, "request", undefined)).toBe(false);
  });
});

describe("keuzeUitHref", () => {
  it("geeft de keuze uit de hash van een href", () => {
    expect(keuzeUitHref("/#waitlist")).toBe("waitlist");
    expect(keuzeUitHref("#request")).toBe("request");
    expect(keuzeUitHref("https://www.letsbmai.com/#waitlist")).toBe("waitlist");
  });

  it("geeft null als er geen keuze in zit", () => {
    expect(keuzeUitHref("/#poster")).toBeNull();
    expect(keuzeUitHref("/contact")).toBeNull();
    expect(keuzeUitHref("")).toBeNull();
    expect(keuzeUitHref(null)).toBeNull();
    expect(keuzeUitHref(undefined)).toBeNull();
  });
});

describe("AANVRAAG", () => {
  it("bevat geen streepjes of euroteken", () => {
    expect(JSON.stringify(AANVRAAG)).not.toMatch(/[\u2013\u2014\u20ac]/);
  });
});
