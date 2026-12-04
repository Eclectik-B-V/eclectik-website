// Dialoog om de reviewnaam te kiezen. Zonder naam kan hij niet worden gesloten.
import { useEffect, useRef } from "react";
import { AUTHOR_COLORS, REVIEW_AUTHORS, type ReviewAuthor } from "@shared/reviewNotes";

export default function NaamKiezer({
  huidig,
  onKies,
  onAnnuleer,
}: {
  huidig: ReviewAuthor | null;
  onKies: (naam: ReviewAuthor) => void;
  onAnnuleer: () => void;
}) {
  const eerste = useRef<HTMLButtonElement>(null);
  const magWeg = huidig !== null;

  useEffect(() => {
    eerste.current?.focus();
  }, []);

  useEffect(() => {
    if (!magWeg) return;
    const bijToets = (e: KeyboardEvent) => {
      if (e.key === "Escape") onAnnuleer();
    };
    document.addEventListener("keydown", bijToets);
    return () => document.removeEventListener("keydown", bijToets);
  }, [magWeg, onAnnuleer]);

  return (
    <div data-review-ui className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="review-naam-kop"
        className="w-full max-w-xs rounded-xl bg-white p-5 font-brand text-ec-navy shadow-2xl"
      >
        <h2 id="review-naam-kop" className="mb-4 text-lg font-semibold">
          Wie ben je?
        </h2>
        <div className="flex flex-col gap-2">
          {REVIEW_AUTHORS.map((naam, i) => (
            <button
              key={naam}
              ref={i === 0 ? eerste : undefined}
              type="button"
              onClick={() => onKies(naam)}
              className="flex items-center gap-3 rounded-lg border border-ec-line px-4 py-2.5 text-left font-medium hover:bg-black/5"
            >
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: AUTHOR_COLORS[naam] }} />
              {naam}
            </button>
          ))}
        </div>
        {magWeg && (
          <button type="button" onClick={onAnnuleer} className="mt-4 text-sm text-ec-body underline">
            Annuleer
          </button>
        )}
      </div>
    </div>
  );
}
