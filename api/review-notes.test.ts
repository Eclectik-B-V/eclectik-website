import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHandler, MAX_ATTEMPTS } from "./review-notes.js";
import type { NotesStore } from "./_review-store.js";
import type { ReviewNote } from "../shared/reviewNotes.js";
import { invoke, stubConsole } from "./_test-helpers.js";

const NOW = "2026-12-04T10:00:00.000Z";
const HEADERS = { "x-review-code": "geheim" };

const anchor = { selector: "h1", tag: "h1", snippet: "Titel", x: 0.5, y: 0.5, viewport: 1280 };
const NEW_NOTE = { page: "/", author: "Marco" as const, text: "Kop te groot", anchor };

function existing(id: string, author: ReviewNote["author"] = "Marco"): ReviewNote {
  return { ...NEW_NOTE, id, author, status: "open", createdAt: NOW, updatedAt: NOW };
}

// In-memory store: a counter acts as the etag, `collisions` makes the next
// writes fail (as if someone else wrote first, adding `other` to the list).
function fakeStore(initial: ReviewNote[] = []) {
  const state = { notes: initial, version: 0, collisions: 0, readError: null as Error | null };
  const store = {
    read: vi.fn(async () => {
      if (state.readError) throw state.readError;
      return { notes: state.notes, etag: String(state.version) };
    }),
    write: vi.fn(async (notes: ReviewNote[], etag: string | null) => {
      if (state.collisions > 0) {
        state.collisions -= 1;
        state.notes = [...state.notes, existing(`other-${state.version}`, "Yarmilla")];
        state.version += 1;
        return false;
      }
      if (etag !== String(state.version)) return false;
      state.notes = notes;
      state.version += 1;
      return true;
    }),
  };
  return { state, store: store as typeof store & NotesStore };
}

function setup(initial: ReviewNote[] = []) {
  const fake = fakeStore(initial);
  const handler = createHandler(fake.store, { newId: () => "id-1", now: () => new Date(NOW) });
  const post = (body: unknown) => invoke(handler, { method: "POST", body, headers: HEADERS });
  return { ...fake, handler, post };
}

let con: ReturnType<typeof stubConsole>;
beforeEach(() => {
  process.env.REVIEW_CODE = "geheim";
  con = stubConsole();
});
afterEach(() => {
  delete process.env.REVIEW_CODE;
  con.restore();
});

describe("review-notes handler", () => {
  it("rejects other methods with 405", async () => {
    const { handler } = setup();
    const r = await invoke(handler, { method: "PUT", headers: HEADERS });
    expect(r.status).toBe(405);
    expect(r.body).toEqual({ error: "Method not allowed" });
  });

  it("answers 500 when REVIEW_CODE is not configured", async () => {
    delete process.env.REVIEW_CODE;
    const { handler } = setup();
    const r = await invoke(handler, { method: "GET", headers: HEADERS });
    expect(r.status).toBe(500);
    expect(r.body).toEqual({ error: "Server configuration error" });
    expect(con.errorSpy).toHaveBeenCalled();
  });

  it("answers 401 without or with a wrong code, without touching the store", async () => {
    const { handler, store } = setup();
    const missing = await invoke(handler, { method: "GET" });
    const wrong = await invoke(handler, { method: "GET", headers: { "x-review-code": "fout" } });
    const array = await invoke(handler, {
      method: "GET",
      headers: { "x-review-code": ["geheim", "geheim"] as unknown as string },
    });
    for (const r of [missing, wrong, array]) {
      expect(r.status).toBe(401);
      expect(r.body).toEqual({ error: "Invalid code" });
    }
    expect(store.read).not.toHaveBeenCalled();
    expect(store.write).not.toHaveBeenCalled();
  });

  it("returns the notes on GET with no-store", async () => {
    const { handler } = setup([existing("a")]);
    const r = await invoke(handler, { method: "GET", headers: HEADERS });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ notes: [existing("a")] });
    expect(r.headers["cache-control"]).toBe("no-store");
  });

  it("creates a note with the injected id and time", async () => {
    const { post, state } = setup();
    const r = await post({ action: "create", note: NEW_NOTE });
    expect(r.status).toBe(200);
    expect(r.body.note.id).toBe("id-1");
    expect(r.body.note.createdAt).toBe(NOW);
    expect(state.notes).toHaveLength(1);
    expect(state.notes[0].id).toBe("id-1");
  });

  it("rejects an invalid action with 400 and no zod details", async () => {
    const { post } = setup();
    const { text: _text, ...noText } = NEW_NOTE;
    const r = await post({ action: "create", note: noText });
    expect(r.status).toBe(400);
    expect(r.body).toEqual({ error: "Invalid request" });
  });

  it("lets only the author change the text, but anyone change the status", async () => {
    const { post } = setup([existing("a", "Marco")]);
    const text = await post({ action: "update", id: "a", author: "Olivier", text: "nieuw" });
    expect(text.status).toBe(403);
    expect(text.body).toEqual({ error: "Only the author can change this note" });
    const status = await post({ action: "update", id: "a", author: "Olivier", status: "verwerkt" });
    expect(status.status).toBe(200);
    expect(status.body.note.status).toBe("verwerkt");
  });

  it("answers 404 when deleting an unknown id and ok when the author deletes", async () => {
    const { post, state } = setup([existing("a", "Marco")]);
    const unknown = await post({ action: "delete", id: "zzz", author: "Marco" });
    expect(unknown.status).toBe(404);
    expect(unknown.body).toEqual({ error: "Note not found" });
    const ok = await post({ action: "delete", id: "a", author: "Marco" });
    expect(ok.status).toBe(200);
    expect(ok.body).toEqual({ ok: true });
    expect(state.notes).toHaveLength(0);
  });

  it("retries after a collision and keeps the note someone else added", async () => {
    const { post, state, store } = setup();
    state.collisions = 2;
    const r = await post({ action: "create", note: NEW_NOTE });
    expect(r.status).toBe(200);
    expect(store.write).toHaveBeenCalledTimes(3);
    const ids = state.notes.map((n) => n.id);
    expect(ids).toContain("id-1");
    expect(ids.filter((id) => id.startsWith("other-"))).toHaveLength(2);
  });

  it("answers 503 when every attempt collides", async () => {
    const { post, state, store } = setup();
    state.collisions = 1000;
    const r = await post({ action: "create", note: NEW_NOTE });
    expect(r.status).toBe(503);
    expect(r.body).toEqual({ error: "Busy, try again" });
    expect(store.write).toHaveBeenCalledTimes(MAX_ATTEMPTS);
    // A run of refusals must show up in the logs: it was invisible in December 2026.
    expect(con.errorSpy).toHaveBeenCalledWith(expect.stringContaining("write refused"));
  });

  it("does not log an error when a collision is solved by a retry", async () => {
    const { post, state } = setup();
    state.collisions = 2;
    const r = await post({ action: "create", note: NEW_NOTE });
    expect(r.status).toBe(200);
    expect(con.errorSpy).not.toHaveBeenCalled();
  });

  it("answers 502 when the store throws", async () => {
    const { handler, state } = setup();
    state.readError = new Error("blob down");
    const r = await invoke(handler, { method: "GET", headers: HEADERS });
    expect(r.status).toBe(502);
    expect(r.body).toEqual({ error: "Storage unavailable" });
    expect(con.errorSpy).toHaveBeenCalled();
  });
});
