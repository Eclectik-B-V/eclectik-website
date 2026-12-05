import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ReviewNote } from "../shared/reviewNotes.js";

const { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } = vi.hoisted(() => ({
  get: vi.fn(),
  head: vi.fn(),
  put: vi.fn(),
  BlobNotFoundError: class BlobNotFoundError extends Error {},
  BlobPreconditionFailedError: class BlobPreconditionFailedError extends Error {},
}));

vi.mock("@vercel/blob", () => ({ get, head, put, BlobNotFoundError, BlobPreconditionFailedError }));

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
  return { statusCode: 200, stream: new Response(text).body, headers: new Headers(), blob: { etag } };
}

beforeEach(() => {
  get.mockReset();
  head.mockReset();
  put.mockReset();
  // By default the file exists and the Blob API knows it as "e1".
  head.mockResolvedValue({ etag: "e1", size: 2 });
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("blobStore.read", () => {
  it("returns an empty list and a null etag when the file does not exist", async () => {
    head.mockRejectedValue(new BlobNotFoundError("not found"));
    expect(await blobStore().read()).toEqual({ notes: [], etag: null });
    expect(head).toHaveBeenCalledWith(NOTES_PATH);
    expect(get).not.toHaveBeenCalled();
  });

  it("returns the notes and the etag of an existing file", async () => {
    get.mockResolvedValue(blobWith(JSON.stringify([note])));
    expect(await blobStore().read()).toEqual({ notes: [note], etag: "e1" });
    expect(get).toHaveBeenCalledWith(NOTES_PATH, { access: "private", useCache: false });
  });

  // Regression, 5 December 2026: once the file passed about 1 KB every save
  // answered 503, because the ETag header of the download no longer matched
  // the one the Blob API checks a conditional write against.
  it("takes the etag from the Blob API, not from the download response", async () => {
    head.mockResolvedValue({ etag: '"abc"', size: 1400 });
    get.mockResolvedValue(blobWith(JSON.stringify([note]), 'W/"abc"'));
    expect(await blobStore().read()).toEqual({ notes: [note], etag: '"abc"' });
  });

  it("asks for the etag before it downloads the content", async () => {
    const order: string[] = [];
    head.mockImplementation(async () => {
      order.push("head");
      return { etag: "e1", size: 2 };
    });
    get.mockImplementation(async () => {
      order.push("get");
      return blobWith("[]");
    });
    await blobStore().read();
    // The other way round, a write by someone else in between would go
    // unnoticed: newer etag, older content.
    expect(order).toEqual(["head", "get"]);
  });

  it("returns an empty list when the file disappears between the two calls", async () => {
    get.mockResolvedValue(null);
    expect(await blobStore().read()).toEqual({ notes: [], etag: null });
  });

  it("rethrows any other error of the Blob API instead of returning an empty list", async () => {
    head.mockRejectedValue(new Error("netwerk"));
    await expect(blobStore().read()).rejects.toThrow("netwerk");
    expect(get).not.toHaveBeenCalled();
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
