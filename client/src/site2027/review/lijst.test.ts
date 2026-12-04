import { describe, expect, it } from "vitest";
import type { ReviewAuthor, ReviewNote, ReviewStatus } from "@shared/reviewNotes";
import { STANDAARD_FILTER, datumTekst, filterNotes, nummers, openNotitiesAlsTekst } from "./lijst";

function note(p: {
  id: string;
  page: string;
  author: ReviewAuthor;
  createdAt: string;
  status?: ReviewStatus;
  tag?: string;
  snippet?: string;
  text?: string;
}): ReviewNote {
  return {
    id: p.id,
    page: p.page,
    author: p.author,
    text: p.text ?? "tekst",
    status: p.status ?? "open",
    createdAt: p.createdAt,
    updatedAt: p.createdAt,
    anchor: { selector: "p", tag: p.tag ?? "p", snippet: p.snippet ?? "", x: 0.5, y: 0.5, viewport: 1200 },
  };
}

const olivier = note({ id: "o", page: "/bmai", author: "Olivier", createdAt: "2026-12-05T08:10:00.000Z", tag: "p", snippet: "Run the workshop on screens", text: "Prijs noemen?" });
const marco = note({ id: "m", page: "/glint-support", author: "Marco", createdAt: "2026-12-04T13:32:00.000Z", tag: "h1", snippet: "The results are in. That is when the hard part starts.", text: "Korter, en noem Glint eerder." });
const yarmilla = note({ id: "y", page: "/glint-support", author: "Yarmilla", createdAt: "2026-12-04T14:01:00.000Z", tag: "img", snippet: "", text: "Andere foto.\nLiefst met mensen erop." });
const klaar = note({ id: "k", page: "/bmai", author: "Marco", createdAt: "2026-12-06T09:00:00.000Z", status: "verwerkt" });

describe("nummers", () => {
  it("telt per pagina op createdAt en laat verwerkte notities hun nummer houden", () => {
    const n = nummers([olivier, marco, yarmilla, klaar]);
    expect(n.get("k")).toBe(2);
    expect(n.get("o")).toBe(1);
    expect(n.get("m")).toBe(1);
    expect(n.get("y")).toBe(2);
  });
  it("gebruikt id bij gelijke tijd", () => {
    const a = note({ id: "b", page: "/x", author: "Marco", createdAt: "2026-12-04T10:00:00.000Z" });
    const b = note({ id: "a", page: "/x", author: "Marco", createdAt: "2026-12-04T10:00:00.000Z" });
    const n = nummers([a, b]);
    expect(n.get("a")).toBe(1);
    expect(n.get("b")).toBe(2);
  });
});

describe("filterNotes", () => {
  const alle = [olivier, marco, yarmilla, klaar];
  it("bereik pagina geeft alleen die pagina", () => {
    const r = filterNotes(alle, { ...STANDAARD_FILTER, status: "alles" }, "/glint-support");
    expect(r.map((x) => x.id)).toEqual(["m", "y"]);
  });
  it("filtert op naam en status, en sorteert op pagina en tijd", () => {
    expect(filterNotes(alle, { bereik: "site", naam: "Marco", status: "alles" }, "/").map((x) => x.id)).toEqual(["k", "m"]);
    expect(filterNotes(alle, { bereik: "site", naam: "iedereen", status: "open" }, "/").map((x) => x.id)).toEqual(["o", "m", "y"]);
    expect(filterNotes(alle, { bereik: "site", naam: "iedereen", status: "alles" }, "/").map((x) => x.id)).toEqual(["o", "k", "m", "y"]);
  });
});

describe("datumTekst", () => {
  it("toont de Amsterdamse tijd", () => {
    expect(datumTekst("2026-12-04T13:32:00.000Z")).toBe("4 dec 2026, 14:32");
  });
});

describe("openNotitiesAlsTekst", () => {
  it("geeft precies de verwachte tekst en laat verwerkte notities weg", () => {
    const verwacht = [
      "Open notities testsite 2027.eclectik.co, 4 december 2026",
      "",
      "/bmai",
      "1. Olivier, 5 dec 2026, 09:10",
      "   Bij <p>: \"Run the workshop on screens\"",
      "   Notitie: Prijs noemen?",
      "",
      "/glint-support",
      "1. Marco, 4 dec 2026, 14:32",
      "   Bij <h1>: \"The results are in. That is when the hard part starts.\"",
      "   Notitie: Korter, en noem Glint eerder.",
      "",
      "2. Yarmilla, 4 dec 2026, 15:01",
      "   Bij <img>: \"\"",
      "   Notitie: Andere foto.",
      "   Liefst met mensen erop.",
    ].join("\n");
    expect(openNotitiesAlsTekst([olivier, marco, yarmilla, klaar], new Date("2026-12-04T12:00:00Z"))).toBe(verwacht);
  });
  it("geeft een vaste tekst zonder open notities", () => {
    expect(openNotitiesAlsTekst([], new Date())).toBe("Geen open notities.");
  });
});
