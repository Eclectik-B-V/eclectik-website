// Reviewnotities op de testsite: model, schema's en pure regels.
// Gedeeld door de Vercel function (api/) en de browsercode.

import { z } from "zod";

export const REVIEW_AUTHORS = ["Marco", "Yarmilla", "Olivier"] as const;
export type ReviewAuthor = (typeof REVIEW_AUTHORS)[number];
export const AUTHOR_COLORS: Record<ReviewAuthor, string> = {
  Marco: "#2563eb",
  Yarmilla: "#a21caf",
  Olivier: "#059669",
};
export const MAX_TEXT = 2000;
export const MAX_NOTES = 1000;
export const SNIPPET_LENGTH = 160;

const AuthorSchema = z.enum(REVIEW_AUTHORS);
const StatusSchema = z.enum(["open", "verwerkt"]);
const IdSchema = z.string().min(1).max(100);
const TextSchema = z.string().trim().min(1).max(MAX_TEXT);

const PageSchema = z
  .string()
  .max(200)
  .refine((p) => p.startsWith("/") && !/[?#]/.test(p), "pad moet met / beginnen, zonder ? of #");

const AnchorSchema = z.object({
  selector: z.string().min(1).max(600),
  tag: z.string().min(1).max(20),
  snippet: z.string().max(200),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  viewport: z.number().int().min(200).max(10000),
});

export const NewNoteSchema = z.object({
  page: PageSchema,
  author: AuthorSchema,
  text: TextSchema,
  anchor: AnchorSchema,
});

export const NoteSchema = NewNoteSchema.extend({
  id: IdSchema,
  status: StatusSchema,
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
});

export const ActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("create"), note: NewNoteSchema }),
  z
    .object({
      action: z.literal("update"),
      id: IdSchema,
      author: AuthorSchema,
      text: TextSchema.optional(),
      status: StatusSchema.optional(),
    })
    .refine((a) => a.text !== undefined || a.status !== undefined, "text of status is verplicht"),
  z.object({ action: z.literal("delete"), id: IdSchema, author: AuthorSchema }),
]);

export type ReviewStatus = z.infer<typeof StatusSchema>;
export type ReviewAnchor = z.infer<typeof AnchorSchema>;
export type NewNote = z.infer<typeof NewNoteSchema>;
export type ReviewNote = z.infer<typeof NoteSchema>;
export type ReviewAction = z.infer<typeof ActionSchema>;

export type ApplyResult =
  | { ok: true; notes: ReviewNote[]; note?: ReviewNote }
  | { ok: false; reason: "not_found" | "not_author" | "full" };

// Past een actie toe op de lijst. De invoerlijst wordt nooit gewijzigd.
export function applyAction(
  notes: readonly ReviewNote[],
  action: ReviewAction,
  ctx: { id: string; now: string },
): ApplyResult {
  if (action.action === "create") {
    if (notes.length >= MAX_NOTES) return { ok: false, reason: "full" };
    const note: ReviewNote = {
      ...action.note,
      id: ctx.id,
      status: "open",
      createdAt: ctx.now,
      updatedAt: ctx.now,
    };
    return { ok: true, notes: [...notes, note], note };
  }

  const index = notes.findIndex((n) => n.id === action.id);
  if (index === -1) return { ok: false, reason: "not_found" };
  const current = notes[index];

  if (action.action === "delete") {
    if (current.author !== action.author) return { ok: false, reason: "not_author" };
    return { ok: true, notes: notes.filter((_, i) => i !== index) };
  }

  // update: de status wijzigen mag iedereen, de tekst alleen de schrijver
  if (action.text !== undefined && current.author !== action.author) {
    return { ok: false, reason: "not_author" };
  }
  const note: ReviewNote = {
    ...current,
    ...(action.text !== undefined ? { text: action.text } : {}),
    ...(action.status !== undefined ? { status: action.status } : {}),
    updatedAt: ctx.now,
  };
  return { ok: true, notes: notes.map((n, i) => (i === index ? note : n)), note };
}

// Alleen het pad: zonder query en hash, zonder slash aan het eind (behalve "/").
export function normalizePage(path: string): string {
  const bare = path.split(/[?#]/)[0];
  return bare.length > 1 ? bare.replace(/\/+$/, "") || "/" : bare;
}
