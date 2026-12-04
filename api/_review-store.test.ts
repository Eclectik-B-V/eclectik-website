import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReviewNote } from "../shared/reviewNotes.js";

const { get, put, BlobPreconditionFailedError } = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  BlobPreconditionFailedError: class BlobPreconditionFailedError extends Error {},
}));

vi.mock("@vercel/blob", () => ({ get, put, BlobPreconditionFailedError }));

import { blobStore, NOTES_PATH } from "./_review-store.js";

const note: ReviewNote = {
  id: "n1",
  page: "/",
  author: "Marco",
  text: "Kop te groot",
  status: "open",
  createdAt: "2026-12-04T10:00:00.000Z",
  updatedAt: "2026-12-04T10:00:00.000Z",
  anchor: { selector: "h1", tag: "h1", snippet: "Titel", x: 0.5, y: 0.5, viewport: 1280 },
};

function blobWith(text: string, etag = "e1") {
  return { statusCode: 200, stream: new Response(text).body, blob: { etag } };
}

beforeEach(() => {
  get.mockReset();
  put.mockReset();
});

describe("blobStore.read", () => {
  it("returns an empty list and a null etag when the file does not exist", async () => {
    get.mockResolvedValue(null);
    expect(await blobStore().read()).toEqual({ notes: [], etag: null });
    expect(get).toHaveBeenCalledWith(NOTES_PATH, { access: "private", useCache: false });
  });

  it("returns the notes and the etag of an existing file", async () => {
    get.mockResolvedValue(blobWith(JSON.stringify([note])));
    expect(await blobStore().read()).toEqual({ notes: [note], etag: "e1" });
  });

  it("rejects on invalid JSON instead of returning an empty list", async () => {
    get.mockResolvedValue(blobWith("geen json"));
    await expect(blobStore().read()).rejects.toThrow();
  });

  it("rejects on a list with the wrong shape", async () => {
    get.mockResolvedValue(blobWith('[{"id":1}]'));
    await expect(blobStore().read()).rejects.toThrow();
  });
});

describe("blobStore.write", () => {
  it("creates the file without overwrite when there is no etag", async () => {
    put.mockResolvedValue({});
    expect(await blobStore().write([note], null)).toBe(true);
    const [path, body, options] = put.mock.calls[0];
    expect(path).toBe(NOTES_PATH);
    expect(JSON.parse(body)).toEqual([note]);
    expect(options).toEqual({
      access: "private",
      contentType: "application/json",
      allowOverwrite: false,
    });
    expect(options).not.toHaveProperty("ifMatch");
  });

  it("overwrites conditionally on the etag", async () => {
    put.mockResolvedValue({});
    expect(await blobStore().write([note], "e1")).toBe(true);
    expect(put.mock.calls[0][2]).toEqual({
      access: "private",
      contentType: "application/json",
      allowOverwrite: true,
      ifMatch: "e1",
    });
  });

  it("returns false when the etag no longer matches", async () => {
    put.mockRejectedValue(new BlobPreconditionFailedError("stale"));
    expect(await blobStore().write([note], "e1")).toBe(false);
  });

  it("rethrows any other error when writing with an etag", async () => {
    put.mockRejectedValue(new Error("netwerk"));
    await expect(blobStore().write([note], "e1")).rejects.toThrow("netwerk");
  });

  it("returns false when the first create loses the race", async () => {
    put.mockRejectedValue(new Error("exists"));
    get.mockResolvedValue(blobWith("[]"));
    expect(await blobStore().write([note], null)).toBe(false);
    expect(get).toHaveBeenCalledWith(NOTES_PATH, { access: "private", useCache: false });
  });

  it("rethrows when the create fails and the file still does not exist", async () => {
    put.mockRejectedValue(new Error("netwerk"));
    get.mockResolvedValue(null);
    await expect(blobStore().write([note], null)).rejects.toThrow("netwerk");
  });
});
