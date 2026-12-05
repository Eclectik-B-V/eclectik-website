import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { ActionSchema, applyAction } from "../shared/reviewNotes.js";
import { blobStore, type NotesStore } from "./_review-store.js";

export const MAX_ATTEMPTS = 4;

/**
 * Constant-time string comparison. Both sides are hashed to a fixed-width
 * SHA-256 digest first, because `timingSafeEqual` throws on unequal lengths and
 * an early length check would leak the code length.
 */
function constantTimeEquals(a: string, b: string): boolean {
  const digestA = createHash("sha256").update(a, "utf8").digest();
  const digestB = createHash("sha256").update(b, "utf8").digest();
  return timingSafeEqual(digestA, digestB);
}

export function createHandler(
  store: NotesStore,
  deps: { newId?: () => string; now?: () => Date } = {},
) {
  const newId = deps.newId ?? randomUUID;
  const now = deps.now ?? (() => new Date());

  return async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "GET" && req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }

    const expected = process.env.REVIEW_CODE;
    if (!expected) {
      console.error("REVIEW_CODE is not set: review notes are unreachable until it is configured");
      return res.status(500).json({ error: "Server configuration error" });
    }

    // An array (repeated header) counts as invalid. The offered code is never logged.
    const offered = req.headers["x-review-code"];
    if (typeof offered !== "string" || !constantTimeEquals(offered, expected)) {
      return res.status(401).json({ error: "Invalid code" });
    }

    try {
      if (req.method === "GET") {
        const { notes } = await store.read();
        return res.status(200).json({ notes });
      }

      const parsed = ActionSchema.safeParse(req.body);
      if (!parsed.success) {
        // No zod details in the response.
        return res.status(400).json({ error: "Invalid request" });
      }
      const action = parsed.data;

      // Optimistic concurrency: read, apply, write conditionally, and start over
      // on a collision so a note added in between is never lost.
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const { notes, etag } = await store.read();
        const result = applyAction(notes, action, {
          id: newId(),
          now: now().toISOString(),
        });
        if (!result.ok) {
          switch (result.reason) {
            case "not_found":
              return res.status(404).json({ error: "Note not found" });
            case "not_author":
              return res.status(403).json({ error: "Only the author can change this note" });
            case "full":
              return res.status(409).json({ error: "Too many notes" });
          }
        }
        if (await store.write(result.notes, etag)) {
          return action.action === "delete"
            ? res.status(200).json({ ok: true })
            : res.status(200).json({ note: result.note });
        }
      }
      // Real collisions are rare with three reviewers. A run of them means the
      // conditional write itself is broken, so make it visible in the logs.
      console.error(`Review notes: write refused ${MAX_ATTEMPTS} times in a row`);
      return res.status(503).json({ error: "Busy, try again" });
    } catch (err) {
      console.error("Review notes storage error:", err);
      return res.status(502).json({ error: "Storage unavailable" });
    }
  };
}

export default createHandler(blobStore());
