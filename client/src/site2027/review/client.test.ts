import { describe, expect, it, vi } from "vitest";
import type { NewNote } from "@shared/reviewNotes";
import { DEV_KEY, ReviewError, httpClient, lokaleClient } from "./client";

const nieuw: NewNote = {
  page: "/bmai",
  author: "Marco",
  text: "  Korter graag  ",
  anchor: { selector: "p", tag: "p", snippet: "Hallo", x: 0.5, y: 0.5, viewport: 1200 },
};

function nep(status: number, body: unknown = {}) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

describe("httpClient", () => {
  it("list haalt notities op met de code in de header", async () => {
    const fetchFn = nep(200, { notes: [{ id: "1" }] });
    const notes = await httpClient("c", fetchFn as unknown as typeof fetch).list();
    expect(notes).toEqual([{ id: "1" }]);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/review-notes");
    expect((init.headers as Record<string, string>)["x-review-code"]).toBe("c");
  });

  it("create stuurt een POST met de actie", async () => {
    const fetchFn = nep(200, { note: { id: "1" } });
    const note = await httpClient("c", fetchFn as unknown as typeof fetch).create(nieuw);
    expect(note).toEqual({ id: "1" });
    const init = (fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ action: "create", note: nieuw });
  });

  it("vertaalt statuscodes naar fouten", async () => {
    const soort = async (fetchFn: typeof fetch) => {
      try {
        await httpClient("c", fetchFn).list();
      } catch (e) {
        return (e as ReviewError).soort;
      }
      return null;
    };
    expect(await soort(nep(401) as unknown as typeof fetch)).toBe("toegang");
    expect(await soort(nep(403) as unknown as typeof fetch)).toBe("niet_van_jou");
    expect(await soort(nep(404) as unknown as typeof fetch)).toBe("niet_gevonden");
    expect(await soort(nep(409) as unknown as typeof fetch)).toBe("vol");
    expect(await soort(nep(500) as unknown as typeof fetch)).toBe("storing");
    expect(await soort((async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toBe("storing");
  });
});

describe("lokaleClient", () => {
  function opslag() {
    const m = new Map<string, string>();
    return { m, s: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) } };
  }

  it("create geeft een open notitie met getrimde tekst en list geeft hem terug", async () => {
    const { s, m } = opslag();
    const client = lokaleClient(s);
    const note = await client.create(nieuw);
    expect(note.status).toBe("open");
    expect(note.text).toBe("Korter graag");
    expect(await client.list()).toEqual([note]);
    expect(m.has(DEV_KEY)).toBe(true);
  });

  it("de tekst wijzigen door een ander mag niet", async () => {
    const client = lokaleClient(opslag().s);
    const note = await client.create(nieuw);
    await expect(client.update({ id: note.id, author: "Olivier", text: "x" })).rejects.toMatchObject({
      soort: "niet_van_jou",
    });
  });

  it("de status wijzigen mag iedereen, onbekend id geeft niet_gevonden", async () => {
    const client = lokaleClient(opslag().s);
    const note = await client.create(nieuw);
    const bijgewerkt = await client.update({ id: note.id, author: "Olivier", status: "verwerkt" });
    expect(bijgewerkt.status).toBe("verwerkt");
    await expect(client.remove({ id: "nope", author: "Marco" })).rejects.toMatchObject({ soort: "niet_gevonden" });
  });

  it("verwijderen door de schrijver leegt de lijst", async () => {
    const client = lokaleClient(opslag().s);
    const note = await client.create(nieuw);
    await client.remove({ id: note.id, author: "Marco" });
    expect(await client.list()).toEqual([]);
  });
});
