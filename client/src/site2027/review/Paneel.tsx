// Het zijpaneel: lijst met notities, filters, kopieren en naar de plek gaan.
import { Fragment, useMemo, useState } from "react";
import { toast } from "sonner";
import { REVIEW_AUTHORS, type ReviewAuthor, type ReviewNote } from "@shared/reviewNotes";
import type { ReviewFout } from "./client";
import { filterNotes, openNotitiesAlsTekst, type Filter } from "./lijst";
import { vindElement } from "./plek";
import { wisToegang } from "./toegang";
import PaneelItem from "./PaneelItem";

const knop = "rounded-lg border border-ec-line px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:opacity-50";

function Keuze<T extends string>({
  label,
  opties,
  waarde,
  onKies,
}: {
  label: string;
  opties: { waarde: T; tekst: string }[];
  waarde: T;
  onKies: (w: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {opties.map((o) => (
        <button
          key={o.waarde}
          type="button"
          aria-pressed={o.waarde === waarde}
          onClick={() => onKies(o.waarde)}
          className={
            "rounded-full border px-3 py-1 text-sm font-medium " +
            (o.waarde === waarde ? "border-ec-navy bg-ec-navy text-white" : "border-ec-line hover:bg-black/5")
          }
        >
          {o.tekst}
        </button>
      ))}
    </div>
  );
}

const uurMinuut = (d: Date) =>
  new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", hour: "2-digit", minute: "2-digit" }).format(d);

export default function Paneel({
  notes,
  filter,
  onFilter,
  pagina,
  nummer,
  naam,
  fout,
  bijgewerkt,
  herberekening,
  onVernieuw,
  onSluit,
  onGaNaar,
  onStatus,
  onAanpassen,
  onWeghalen,
  onNaamWisselen,
}: {
  notes: ReviewNote[];
  filter: Filter;
  onFilter: (f: Filter) => void;
  pagina: string;
  nummer: Map<string, number>;
  naam: ReviewAuthor | null;
  fout: ReviewFout | null;
  bijgewerkt: Date | null;
  herberekening: number;
  onVernieuw: () => Promise<void>;
  onSluit: () => void;
  onGaNaar: (note: ReviewNote) => void;
  onStatus: (note: ReviewNote) => Promise<void>;
  onAanpassen: (note: ReviewNote, punt: { x: number; y: number }) => void;
  onWeghalen: (note: ReviewNote) => Promise<void>;
  onNaamWisselen: () => void;
}) {
  const [verlaten, setVerlaten] = useState(false);
  const [vernieuwt, setVernieuwt] = useState(false);

  const getoond = useMemo(() => filterNotes(notes, filter, pagina), [notes, filter, pagina]);
  // De plekcontrole hoort bij de huidige pagina en volgt de opmaak.
  const vondsten = useMemo(() => {
    const root = document.getElementById("root");
    const uit = new Map<string, ReturnType<typeof vindElement>>();
    for (const n of getoond) {
      if (n.page === pagina) uit.set(n.id, root ? vindElement(root, n.anchor) : null);
    }
    return uit;
    // herberekening is bewust een afhankelijkheid: de opmaak kan zijn veranderd
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getoond, pagina, herberekening]);

  async function kopieer() {
    try {
      await navigator.clipboard.writeText(openNotitiesAlsTekst(notes, new Date()));
      toast.success("Open notities gekopieerd");
    } catch {
      toast.error("Kopieren is niet gelukt");
    }
  }

  async function vernieuw() {
    setVernieuwt(true);
    try {
      await onVernieuw();
    } finally {
      setVernieuwt(false);
    }
  }

  return (
    <aside
      data-review-ui
      aria-label="Notities"
      className="fixed right-0 top-0 z-[1000] flex h-[calc(100dvh-72px)] w-full max-w-[400px] flex-col bg-white font-brand text-ec-navy shadow-2xl md:h-dvh"
    >
      <div className="flex items-center gap-2 border-b border-ec-line px-4 py-3">
        <h2 className="text-lg font-semibold">Notities</h2>
        <span className="text-sm text-ec-body">{getoond.length}</span>
        <button type="button" aria-label="Sluiten" onClick={onSluit} className="ml-auto px-1 text-2xl leading-none">
          ×
        </button>
      </div>

      <div className="flex flex-col gap-2 border-b border-ec-line px-4 py-3">
        <Keuze
          label="Bereik"
          waarde={filter.bereik}
          onKies={(bereik) => onFilter({ ...filter, bereik })}
          opties={[
            { waarde: "pagina", tekst: "Deze pagina" },
            { waarde: "site", tekst: "Hele site" },
          ]}
        />
        <Keuze
          label="Schrijver"
          waarde={filter.naam}
          onKies={(n) => onFilter({ ...filter, naam: n })}
          opties={[
            { waarde: "iedereen", tekst: "Iedereen" },
            ...REVIEW_AUTHORS.map((a) => ({ waarde: a, tekst: a })),
          ]}
        />
        <Keuze
          label="Status"
          waarde={filter.status}
          onKies={(status) => onFilter({ ...filter, status })}
          opties={[
            { waarde: "open", tekst: "Open" },
            { waarde: "verwerkt", tekst: "Verwerkt" },
            { waarde: "alles", tekst: "Alles" },
          ]}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {fout === "toegang" ? (
          <p role="alert" className="px-4 py-3 text-sm text-red-700">
            De reviewlink is niet meer geldig. Vraag Olivier om een nieuwe link.
          </p>
        ) : (
          fout && (
            <div role="alert" className="flex items-center gap-3 px-4 py-3 text-sm text-red-700">
              <span>Notities ophalen is niet gelukt.</span>
              <button type="button" onClick={() => void vernieuw()} className={knop}>
                Opnieuw
              </button>
            </div>
          )
        )}
        {getoond.length === 0 ? (
          <p className="px-4 py-6 text-sm text-ec-body">Geen notities met deze filters.</p>
        ) : (
          <ul>
            {getoond.map((note, i) => (
              <Fragment key={note.id}>
                {filter.bereik === "site" && (i === 0 || getoond[i - 1].page !== note.page) && (
                  <li
                    role="presentation"
                    className="sticky top-0 border-b border-ec-line bg-black/5 px-4 py-1.5 text-xs font-semibold"
                  >
                    {note.page}
                  </li>
                )}
                <PaneelItem
                  note={note}
                  nummer={nummer.get(note.id) ?? 0}
                  eigen={note.author === naam}
                  vondst={vondsten.get(note.id) ?? null}
                  opDezePagina={note.page === pagina}
                  onGaNaar={() => onGaNaar(note)}
                  onStatus={() => onStatus(note)}
                  onAanpassen={(punt) => onAanpassen(note, punt)}
                  onWeghalen={() => onWeghalen(note)}
                />
              </Fragment>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-ec-line px-4 py-3">
        <button type="button" onClick={() => void kopieer()} className={knop}>
          Kopieer open notities
        </button>
        <div className="flex items-center gap-3">
          <button type="button" disabled={vernieuwt} onClick={() => void vernieuw()} className={knop}>
            Vernieuw
          </button>
          {bijgewerkt && <span className="text-xs text-ec-body">Bijgewerkt om {uurMinuut(bijgewerkt)}</span>}
        </div>
        <button type="button" onClick={onNaamWisselen} className={knop}>
          Naam wisselen
        </button>
        {verlaten ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">Reviewmodus verlaten? Met de reviewlink kom je weer terug.</span>
            <button
              type="button"
              onClick={() => {
                wisToegang();
                window.location.reload();
              }}
              className={knop}
            >
              Ja, verlaten
            </button>
            <button type="button" onClick={() => setVerlaten(false)} className={knop}>
              Nee
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setVerlaten(true)} className="self-start text-sm text-ec-body underline">
            Reviewmodus verlaten
          </button>
        )}
      </div>
    </aside>
  );
}
