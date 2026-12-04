// De kaart bij een bolletje: de notitie lezen, verwerken, aanpassen of weghalen.
import { useEffect, useRef, useState } from "react";
import { AUTHOR_COLORS, type ReviewAuthor, type ReviewNote } from "@shared/reviewNotes";
import { datumTekst } from "./lijst";
import Zwevend from "./Zwevend";

export default function NotitieKaart({
  note,
  nummer,
  naam,
  gewijzigd,
  punt,
  onStatus,
  onAanpassen,
  onWeghalen,
  onSluit,
}: {
  note: ReviewNote;
  nummer: number;
  naam: ReviewAuthor;
  gewijzigd: boolean;
  punt: { x: number; y: number };
  onStatus: () => Promise<void>;
  onAanpassen: () => void;
  onWeghalen: () => Promise<void>;
  onSluit: () => void;
}) {
  const [bevestig, setBevestig] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState(false);
  const weg = useRef(false);
  const eigen = note.author === naam;
  const verwerkt = note.status === "verwerkt";

  useEffect(() => {
    const bijToets = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSluit();
    };
    // Een klik ernaast sluit; klikken binnen de laag (bolletjes, balk) regelen die zelf.
    const bijKlik = (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("[data-review-ui]")) return;
      onSluit();
    };
    document.addEventListener("keydown", bijToets);
    document.addEventListener("pointerdown", bijKlik);
    return () => {
      weg.current = true;
      document.removeEventListener("keydown", bijToets);
      document.removeEventListener("pointerdown", bijKlik);
    };
  }, [onSluit]);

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

  const knop = "rounded-lg border border-ec-line px-3 py-1.5 text-sm font-medium hover:bg-black/5 disabled:opacity-50";

  return (
    <Zwevend punt={punt} label={`Notitie ${nummer} van ${note.author}`}>
      <div>
        <div className="mb-3 flex items-center gap-2 text-sm">
          <span className="font-semibold">#{nummer}</span>
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: AUTHOR_COLORS[note.author] }} />
          <span className="font-medium">{note.author}</span>
          <span className="text-ec-body">{datumTekst(note.createdAt)}</span>
          <button type="button" aria-label="Sluiten" onClick={onSluit} className="ml-auto px-1 text-lg leading-none">
            ×
          </button>
        </div>
        <blockquote className="mb-3 line-clamp-3 border-l-2 border-ec-line pl-3 text-sm italic text-ec-body">
          {note.anchor.snippet || `<${note.anchor.tag}>`}
        </blockquote>
        <p className="whitespace-pre-wrap text-sm">{note.text}</p>
        {gewijzigd && (
          <p className="mt-3 text-sm text-ec-body">De tekst op deze plek is sindsdien aangepast.</p>
        )}
        {fout && (
          <p role="alert" className="mt-3 text-sm text-red-700">
            Er ging iets mis. Probeer het opnieuw.
          </p>
        )}
        {bevestig ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm">Weghalen? Dit kan niet terug.</span>
            <button type="button" disabled={bezig} onClick={() => void voerUit(onWeghalen)} className={knop}>
              Ja, weghalen
            </button>
            <button type="button" disabled={bezig} onClick={() => setBevestig(false)} className={knop}>
              Nee
            </button>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={bezig} onClick={() => void voerUit(onStatus)} className={knop}>
              {verwerkt ? "Weer openzetten" : "Verwerkt"}
            </button>
            {eigen && (
              <>
                <button type="button" disabled={bezig} onClick={onAanpassen} className={knop}>
                  Aanpassen
                </button>
                <button type="button" disabled={bezig} onClick={() => setBevestig(true)} className={knop}>
                  Weghalen
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </Zwevend>
  );
}
