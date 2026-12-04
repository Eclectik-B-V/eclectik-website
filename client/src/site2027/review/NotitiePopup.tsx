// Popup om een notitie te schrijven of aan te passen.
import { useEffect, useRef, useState } from "react";
import { AUTHOR_COLORS, MAX_TEXT, type ReviewAuthor } from "@shared/reviewNotes";
import { ReviewError } from "./client";
import Zwevend from "./Zwevend";

export default function NotitiePopup({
  naam,
  tag,
  snippet,
  beginTekst = "",
  punt,
  onBewaar,
  onSluit,
}: {
  naam: ReviewAuthor;
  tag: string;
  snippet: string;
  beginTekst?: string;
  punt: { x: number; y: number };
  onBewaar: (tekst: string) => Promise<void>;
  onSluit: () => void;
}) {
  const [tekst, setTekst] = useState(beginTekst);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState<string | null>(null);
  const veld = useRef<HTMLTextAreaElement>(null);
  const weg = useRef(false);

  // Zwevend is voor het meten onzichtbaar via opacity (niet visibility), dus focus werkt direct.
  useEffect(() => {
    veld.current?.focus();
    return () => {
      weg.current = true;
    };
  }, []);

  // Esc op documentniveau, zodat het ook werkt als de focus op een knop staat.
  useEffect(() => {
    const bijToets = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSluit();
    };
    document.addEventListener("keydown", bijToets);
    return () => document.removeEventListener("keydown", bijToets);
  }, [onSluit]);

  const kanBewaren = tekst.trim() !== "" && !bezig;

  async function bewaar() {
    if (!kanBewaren) return;
    setBezig(true);
    setFout(null);
    try {
      await onBewaar(tekst);
    } catch (e) {
      if (weg.current) return;
      setFout(
        e instanceof ReviewError && e.soort === "toegang"
          ? "De reviewlink is niet meer geldig. Vraag Olivier om een nieuwe link."
          : "Bewaren is niet gelukt. Probeer het opnieuw.",
      );
      setBezig(false);
    }
  }

  return (
    <Zwevend punt={punt} label={`Notitie van ${naam}`}>
      <div className="mb-2 flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: AUTHOR_COLORS[naam] }} />
        <h2 className="text-base font-semibold">Notitie van {naam}</h2>
      </div>
      <p className="mb-3 line-clamp-2 text-sm text-ec-body">
        {snippet ? `Bij: "${snippet}"` : `Bij: <${tag}>`}
      </p>
      <textarea
        ref={veld}
        rows={4}
        maxLength={MAX_TEXT}
        value={tekst}
        onChange={(e) => setTekst(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            void bewaar();
          }
        }}
        className="w-full resize-none rounded-lg border border-ec-line p-2 text-sm text-ec-navy"
      />
      {fout && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {fout}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" onClick={onSluit} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-black/5">
          Annuleer
        </button>
        <button
          type="button"
          disabled={!kanBewaren}
          onClick={() => void bewaar()}
          className="rounded-lg bg-ec-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {bezig ? "Bewaren..." : "Bewaar"}
        </button>
      </div>
    </Zwevend>
  );
}
