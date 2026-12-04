// Een notitie in de lijst van het paneel.
import { useEffect, useRef, useState } from "react";
import { AUTHOR_COLORS, type ReviewNote } from "@shared/reviewNotes";
import { datumTekst } from "./lijst";
import type { Vondst } from "./plek";

const knop = "rounded-lg border border-ec-line px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:opacity-50";

export default function PaneelItem({
  note,
  nummer,
  eigen,
  vondst,
  opDezePagina,
  onGaNaar,
  onStatus,
  onAanpassen,
  onWeghalen,
}: {
  note: ReviewNote;
  nummer: number;
  eigen: boolean;
  vondst: Vondst | null;
  opDezePagina: boolean;
  onGaNaar: () => void;
  onStatus: () => Promise<void>;
  onAanpassen: (punt: { x: number; y: number }) => void;
  onWeghalen: () => Promise<void>;
}) {
  const [bevestig, setBevestig] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState(false);
  const weg = useRef(false);

  useEffect(() => {
    weg.current = false;
    return () => {
      weg.current = true;
    };
  }, []);

  async function voerUit(actie: () => Promise<void>) {
    setBezig(true);
    setFout(false);
    try {
      await actie();
    } catch {
      if (!weg.current) {
        setFout(true);
        setBevestig(false);
      }
    } finally {
      if (!weg.current) setBezig(false);
    }
  }

  return (
    <li className="border-b border-ec-line px-4 py-3">
      <div className="mb-2 flex items-center gap-2 text-sm">
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: AUTHOR_COLORS[note.author] }}
        >
          {nummer}
        </span>
        <span className="font-medium">{note.author}</span>
        <span className="text-ec-body">{datumTekst(note.createdAt)}</span>
      </div>
      <blockquote className="mb-2 truncate border-l-2 border-ec-line pl-3 text-sm italic text-ec-body">
        {note.anchor.snippet || `<${note.anchor.tag}>`}
      </blockquote>
      <p className="whitespace-pre-wrap text-sm">{note.text}</p>
      {opDezePagina && !vondst && <p className="mt-2 text-xs text-ec-body">plek niet gevonden</p>}
      {opDezePagina && vondst?.staat === "gewijzigd" && (
        <p className="mt-2 text-xs text-ec-body">tekst sindsdien aangepast</p>
      )}
      {fout && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          Er ging iets mis. Probeer het opnieuw.
        </p>
      )}
      {bevestig ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm">Weghalen? Dit kan niet terug.</span>
          <button type="button" disabled={bezig} onClick={() => void voerUit(onWeghalen)} className={knop}>
            Ja, weghalen
          </button>
          <button type="button" disabled={bezig} onClick={() => setBevestig(false)} className={knop}>
            Nee
          </button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={onGaNaar} className={knop}>
            Ga naar plek
          </button>
          <button type="button" disabled={bezig} onClick={() => void voerUit(onStatus)} className={knop}>
            {note.status === "verwerkt" ? "Weer openzetten" : "Verwerkt"}
          </button>
          {eigen && (
            <>
              <button
                type="button"
                disabled={bezig}
                onClick={(e) => onAanpassen({ x: e.clientX, y: e.clientY })}
                className={knop}
              >
                Aanpassen
              </button>
              <button type="button" disabled={bezig} onClick={() => setBevestig(true)} className={knop}>
                Weghalen
              </button>
            </>
          )}
        </div>
      )}
    </li>
  );
}
