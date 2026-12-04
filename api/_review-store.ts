import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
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
      const result = await get(NOTES_PATH, READ_OPTIONS);
      if (result === null) return { notes: [], etag: null };
      const text = await new Response(result.stream).text();
      // Invalid JSON or shape throws: an empty list here would let the next
      // write wipe every note.
      const notes = NotesSchema.parse(JSON.parse(text));
      return { notes, etag: result.blob.etag };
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
