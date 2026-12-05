import { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } from "@vercel/blob";
import { z } from "zod";
import { NoteSchema, type ReviewNote } from "../shared/reviewNotes.js";

// The underscore keeps this file out of Vercel's function routing.
export const NOTES_PATH = "review/notes.json";

export interface NotesStore {
  /** etag is null when the file does not exist yet. */
  read(): Promise<{ notes: ReviewNote[]; etag: string | null }>;
  /** false means someone else wrote first; the caller should read and retry. */
  write(notes: ReviewNote[], etag: string | null): Promise<boolean>;
}

const NotesSchema = z.array(NoteSchema);
const READ_OPTIONS = { access: "private", useCache: false } as const;

export function blobStore(): NotesStore {
  return {
    async read() {
      // The etag for the conditional write comes from the Blob API, not from the
      // download. Once the file passed about 1 KB the CDN served it compressed
      // (br) and turned the ETag header into a weak one, W/"...", which ifMatch
      // never accepts: every save was refused (503 for all reviewers, 4 and
      // 5 December 2026). The API first, the content second: if someone writes
      // in between, we hold the older etag and our write is refused, which is
      // the safe side.
      let meta: { etag: string };
      try {
        meta = await head(NOTES_PATH);
      } catch (err) {
        if (err instanceof BlobNotFoundError) return { notes: [], etag: null };
        throw err;
      }
      const result = await get(NOTES_PATH, READ_OPTIONS);
      if (result === null) return { notes: [], etag: null };
      const text = await new Response(result.stream).text();
      // Invalid JSON or shape throws: an empty list here would let the next
      // write wipe every note.
      const notes = NotesSchema.parse(JSON.parse(text));
      return { notes, etag: meta.etag };
    },

    async write(notes, etag) {
      const body = JSON.stringify(notes);
      if (etag === null) {
        try {
          await put(NOTES_PATH, body, {
            access: "private",
            contentType: "application/json",
            allowOverwrite: false,
          });
          return true;
        } catch (err) {
          // A failed create is a lost race only if the file exists by now.
          const now = await get(NOTES_PATH, READ_OPTIONS);
          if (now !== null) return false;
          throw err;
        }
      }
      try {
        await put(NOTES_PATH, body, {
          access: "private",
          contentType: "application/json",
          allowOverwrite: true,
          ifMatch: etag,
        });
        return true;
      } catch (err) {
        if (err instanceof BlobPreconditionFailedError) return false;
        throw err;
      }
    },
  };
}
