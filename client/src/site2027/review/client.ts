// Opslagclients voor reviewnotities: de echte endpoint (httpClient) en een lokale variant voor de dev-server.
import {
  ActionSchema,
  NewNoteSchema,
  applyAction,
  type NewNote,
  type ReviewAuthor,
  type ReviewNote,
  type ReviewStatus,
} from "@shared/reviewNotes";

export type ReviewFout = "toegang" | "niet_gevonden" | "niet_van_jou" | "vol" | "storing";

export class ReviewError extends Error {
  constructor(public soort: ReviewFout) {
    super(soort);
    this.name = "ReviewError";
  }
}

export interface ReviewClient {
  list(): Promise<ReviewNote[]>;
  create(note: NewNote): Promise<ReviewNote>;
  update(input: { id: string; author: ReviewAuthor; text?: string; status?: ReviewStatus }): Promise<ReviewNote>;
  remove(input: { id: string; author: ReviewAuthor }): Promise<void>;
}

const ENDPOINT = "/api/review-notes";

function foutVoorStatus(status: number): ReviewFout {
  if (status === 401) return "toegang";
  if (status === 403) return "niet_van_jou";
  if (status === 404) return "niet_gevonden";
  if (status === 409) return "vol";
  return "storing";
}

export function httpClient(code: string, fetchFn: typeof fetch = (...a) => fetch(...a)): ReviewClient {
  async function aanroep(actie?: Record<string, unknown>): Promise<any> {
    let res: Response;
    try {
      res = await fetchFn(
        ENDPOINT,
        actie
          ? {
              method: "POST",
              headers: { "x-review-code": code, "content-type": "application/json" },
              body: JSON.stringify(actie),
            }
          : { headers: { "x-review-code": code } },
      );
    } catch {
      throw new ReviewError("storing");
    }
    if (!res.ok) throw new ReviewError(foutVoorStatus(res.status));
    try {
      return await res.json();
    } catch {
      throw new ReviewError("storing");
    }
  }

  return {
    async list() {
      return (await aanroep()).notes;
    },
    async create(note) {
      return (await aanroep({ action: "create", note })).note;
    },
    async update(input) {
      return (await aanroep({ action: "update", ...input })).note;
    },
    async remove(input) {
      await aanroep({ action: "delete", ...input });
    },
  };
}

export const DEV_KEY = "ec-review-notes-dev";

const REDEN_NAAR_FOUT = { not_found: "niet_gevonden", not_author: "niet_van_jou", full: "vol" } as const;

// Dezelfde regels als de server, maar in localStorage: voor de dev-server, zonder endpoint.
export function lokaleClient(storage: Pick<Storage, "getItem" | "setItem">): ReviewClient {
  function lees(): ReviewNote[] {
    try {
      const lijst = JSON.parse(storage.getItem(DEV_KEY) ?? "[]");
      return Array.isArray(lijst) ? lijst : [];
    } catch {
      return [];
    }
  }

  async function pas(actie: unknown): Promise<ReviewNote | undefined> {
    const res = applyAction(lees(), ActionSchema.parse(actie), {
      id: crypto.randomUUID(),
      now: new Date().toISOString(),
    });
    if (!res.ok) throw new ReviewError(REDEN_NAAR_FOUT[res.reason]);
    storage.setItem(DEV_KEY, JSON.stringify(res.notes));
    return res.note;
  }

  return {
    async list() {
      return lees();
    },
    async create(note) {
      return (await pas({ action: "create", note: NewNoteSchema.parse(note) })) as ReviewNote;
    },
    async update(input) {
      return (await pas({ action: "update", ...input })) as ReviewNote;
    },
    async remove(input) {
      await pas({ action: "delete", ...input });
    },
  };
}

export function maakClient(code: string): ReviewClient {
  return import.meta.env.DEV ? lokaleClient(window.localStorage) : httpClient(code);
}
