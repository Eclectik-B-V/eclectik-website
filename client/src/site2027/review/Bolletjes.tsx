// De genummerde bolletjes op de pagina, in documentcoördinaten.
import { useMemo } from "react";
import { AUTHOR_COLORS, type ReviewNote } from "@shared/reviewNotes";
import { filterNotes, nummers, type Filter } from "./lijst";
import { pinPositie, vindElement, type Vondst } from "./plek";

export type Gekozen = { note: ReviewNote; nummer: number; staat: Vondst["staat"]; punt: { x: number; y: number } };

export default function Bolletjes({
  notes,
  filter,
  pagina,
  focusId,
  herberekening,
  onKies,
}: {
  notes: ReviewNote[];
  filter: Filter;
  pagina: string;
  focusId: string | null;
  herberekening: number;
  onKies: (gekozen: Gekozen) => void;
}) {
  const bolletjes = useMemo(() => {
    const root = document.getElementById("root");
    if (!root) return [];
    const nummer = nummers(notes);
    const zichtbaar = filterNotes(notes, { ...filter, bereik: "pagina" }, pagina);
    const focus = notes.find((n) => n.id === focusId && n.page === pagina);
    if (focus && !zichtbaar.some((n) => n.id === focus.id)) zichtbaar.push(focus);
    const scroll = { x: window.scrollX, y: window.scrollY };
    const uit: { note: ReviewNote; nummer: number; staat: Vondst["staat"]; left: number; top: number }[] = [];
    for (const note of zichtbaar) {
      const vondst = vindElement(root, note.anchor);
      const pos = vondst && pinPositie(vondst.el, note.anchor, scroll);
      if (vondst && pos) uit.push({ note, nummer: nummer.get(note.id) ?? 0, staat: vondst.staat, ...pos });
    }
    return uit;
    // herberekening is bewust een afhankelijkheid: de opmaak kan zijn veranderd
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes, filter, pagina, focusId, herberekening]);

  return (
    <div data-review-ui className="pointer-events-none absolute left-0 top-0 z-[900]">
      {bolletjes.map(({ note, nummer, staat, left, top }) => (
        <button
          key={note.id}
          type="button"
          aria-label={`Notitie ${nummer} van ${note.author}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onKies({ note, nummer, staat, punt: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
          }}
          style={{
            left,
            top,
            backgroundColor: AUTHOR_COLORS[note.author],
            boxShadow:
              note.id === focusId
                ? `0 0 0 3px #fff, 0 0 0 5px ${AUTHOR_COLORS[note.author]}`
                : "0 2px 6px rgba(0,0,0,0.3)",
          }}
          className="pointer-events-auto absolute flex h-[26px] w-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white"
        >
          {nummer}
        </button>
      ))}
    </div>
  );
}
