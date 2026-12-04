// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  ActionSchema,
  applyAction,
  MAX_NOTES,
  NewNoteSchema,
  normalizePage,
  type NewNote,
  type ReviewNote,
} from "./reviewNotes";

function geldig(): NewNote {
  return {
    page: "/glint-support",
    author: "Marco",
    text: "Kop is te lang",
    anchor: { selector: "main > h1", tag: "h1", snippet: "Glint", x: 0.5, y: 0.25, viewport: 1280 },
  };
}

function notitie(id: string, author: ReviewNote["author"] = "Marco"): ReviewNote {
  return { ...geldig(), author, id, status: "open", createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z" };
}

const ctx = { id: "n1", now: "2026-12-04T09:00:00Z" };

describe("schema's", () => {
  it("accepteert een geldige notitie", () => {
    expect(NewNoteSchema.safeParse(geldig()).success).toBe(true);
  });
  it("trimt de tekst", () => {
    expect(NewNoteSchema.parse({ ...geldig(), text: "  hoi  " }).text).toBe("hoi");
  });
  it("wijst lege en te lange tekst af", () => {
    expect(NewNoteSchema.safeParse({ ...geldig(), text: "   " }).success).toBe(false);
    expect(NewNoteSchema.safeParse({ ...geldig(), text: "a".repeat(2001) }).success).toBe(false);
  });
  it("wijst een onbekende schrijver af", () => {
    expect(NewNoteSchema.safeParse({ ...geldig(), author: "Piet" }).success).toBe(false);
  });
  it("wijst ongeldige paden af", () => {
    expect(NewNoteSchema.safeParse({ ...geldig(), page: "glint" }).success).toBe(false);
    expect(NewNoteSchema.safeParse({ ...geldig(), page: "/x?y=1" }).success).toBe(false);
    expect(NewNoteSchema.safeParse({ ...geldig(), page: "/x#y" }).success).toBe(false);
  });
  it("wijst een x buiten 0 tot 1 af", () => {
    expect(NewNoteSchema.safeParse({ ...geldig(), anchor: { ...geldig().anchor, x: 1.2 } }).success).toBe(false);
  });
  it("controleert acties", () => {
    expect(ActionSchema.safeParse({ action: "update", id: "a", author: "Marco" }).success).toBe(false);
    expect(ActionSchema.safeParse({ action: "update", id: "a", author: "Marco", status: "verwerkt" }).success).toBe(true);
    expect(ActionSchema.safeParse({ action: "wissen", id: "a", author: "Marco" }).success).toBe(false);
  });
});

describe("applyAction create", () => {
  it("voegt een notitie achteraan toe en laat de invoer ongemoeid", () => {
    const lijst = [notitie("a")];
    const r = applyAction(lijst, { action: "create", note: geldig() }, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.notes).toHaveLength(2);
    expect(r.notes[1]).toBe(r.note);
    expect(r.note).toMatchObject({ id: "n1", status: "open", createdAt: ctx.now, updatedAt: ctx.now });
    expect(lijst).toHaveLength(1);
  });
  it("weigt bij MAX_NOTES notities", () => {
    const lijst = Array.from({ length: MAX_NOTES }, (_, i) => notitie(`n${i}`));
    expect(applyAction(lijst, { action: "create", note: geldig() }, ctx)).toEqual({ ok: false, reason: "full" });
  });
});

describe("applyAction update", () => {
  it("laat een ander de status wijzigen", () => {
    const lijst = [notitie("a", "Marco")];
    const r = applyAction(lijst, { action: "update", id: "a", author: "Olivier", status: "verwerkt" }, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.note).toMatchObject({ status: "verwerkt", updatedAt: ctx.now, createdAt: "2026-12-01T10:00:00Z" });
    expect(r.notes[0]).toBe(r.note);
    expect(lijst[0].status).toBe("open");
  });
  it("weigt tekstwijziging door een ander", () => {
    const r = applyAction([notitie("a", "Marco")], { action: "update", id: "a", author: "Olivier", text: "nieuw" }, ctx);
    expect(r).toEqual({ ok: false, reason: "not_author" });
  });
  it("staat tekstwijziging door de schrijver toe", () => {
    const r = applyAction([notitie("a", "Marco")], { action: "update", id: "a", author: "Marco", text: "nieuw" }, ctx);
    expect(r.ok && r.note?.text).toBe("nieuw");
  });
  it("geeft not_found bij onbekend id", () => {
    const r = applyAction([notitie("a")], { action: "update", id: "x", author: "Marco", status: "verwerkt" }, ctx);
    expect(r).toEqual({ ok: false, reason: "not_found" });
  });
});

describe("applyAction delete", () => {
  it("verwijdert door de schrijver", () => {
    const lijst = [notitie("a", "Marco"), notitie("b", "Olivier")];
    const r = applyAction(lijst, { action: "delete", id: "a", author: "Marco" }, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.notes.map((n) => n.id)).toEqual(["b"]);
    expect(r.note).toBeUndefined();
    expect(lijst).toHaveLength(2);
  });
  it("weigt een ander dan de schrijver", () => {
    expect(applyAction([notitie("a", "Marco")], { action: "delete", id: "a", author: "Olivier" }, ctx)).toEqual({ ok: false, reason: "not_author" });
  });
  it("geeft not_found bij onbekend id", () => {
    expect(applyAction([notitie("a")], { action: "delete", id: "x", author: "Marco" }, ctx)).toEqual({ ok: false, reason: "not_found" });
  });
});

describe("normalizePage", () => {
  it("haalt slash, query en hash weg", () => {
    expect(normalizePage("/glint-support/")).toBe("/glint-support");
    expect(normalizePage("/")).toBe("/");
    expect(normalizePage("/bmai?x=1#app")).toBe("/bmai");
  });
});
