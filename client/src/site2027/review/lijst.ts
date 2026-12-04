// Pure hulpen voor de notitielijst: nummering, filter en de tekstexport.
import type { ReviewAuthor, ReviewNote, ReviewStatus } from "@shared/reviewNotes";

export type Filter = {
  bereik: "pagina" | "site";
  naam: ReviewAuthor | "iedereen";
  status: ReviewStatus | "alles";
};

export const STANDAARD_FILTER: Filter = { bereik: "pagina", naam: "iedereen", status: "open" };

const opTijd = (a: ReviewNote, b: ReviewNote) =>
  a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

const opPaginaEnTijd = (a: ReviewNote, b: ReviewNote) =>
  a.page < b.page ? -1 : a.page > b.page ? 1 : opTijd(a, b);

// Nummering per pagina, over alle notities van die pagina ongeacht status.
export function nummers(notes: readonly ReviewNote[]): Map<string, number> {
  const resultaat = new Map<string, number>();
  const teller = new Map<string, number>();
  for (const n of [...notes].sort(opPaginaEnTijd)) {
    const volgend = (teller.get(n.page) ?? 0) + 1;
    teller.set(n.page, volgend);
    resultaat.set(n.id, volgend);
  }
  return resultaat;
}

export function filterNotes(notes: readonly ReviewNote[], filter: Filter, page: string): ReviewNote[] {
  return notes
    .filter((n) => filter.bereik === "site" || n.page === page)
    .filter((n) => filter.naam === "iedereen" || n.author === filter.naam)
    .filter((n) => filter.status === "alles" || n.status === filter.status)
    .sort(opPaginaEnTijd);
}

const ZONE = "Europe/Amsterdam";

export function datumTekst(iso: string): string {
  return new Intl.DateTimeFormat("nl-NL", {
    timeZone: ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function openNotitiesAlsTekst(notes: readonly ReviewNote[], vandaag: Date): string {
  const open = notes.filter((n) => n.status === "open").sort(opPaginaEnTijd);
  if (open.length === 0) return "Geen open notities.";

  const nummer = nummers(notes);
  const datum = new Intl.DateTimeFormat("nl-NL", {
    timeZone: ZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(vandaag);

  const paginas: string[] = [];
  for (const n of open) if (!paginas.includes(n.page)) paginas.push(n.page);

  const blokken = paginas.map((pagina) => {
    const regels = open
      .filter((n) => n.page === pagina)
      .map((n) => {
        const [eerste, ...rest] = n.text.split("\n");
        return [
          `${nummer.get(n.id)}. ${n.author}, ${datumTekst(n.createdAt)}`,
          `   Bij <${n.anchor.tag}>: "${n.anchor.snippet}"`,
          `   Notitie: ${eerste}`,
          ...rest.map((r) => `   ${r}`),
        ].join("\n");
      });
    return `${pagina}\n${regels.join("\n\n")}`;
  });

  return `Open notities testsite 2027.eclectik.co, ${datum}\n\n${blokken.join("\n\n")}`;
}
