// "Ga naar plek": naar de pagina van de notitie, het element in beeld en dan de kaart open.
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReviewNote } from "@shared/reviewNotes";
import { toast } from "sonner";
import { pinPositie, vindElement, type Vondst } from "./plek";

const ZOEKTIJD_MS = 2000;
// Zonder scrollend-gebeurtenis wachten we zo lang op de zachte scroll.
const SCROLL_MS = 700;

type Opties = {
  notes: ReviewNote[];
  pagina: string;
  herberekening: number;
  kaartId: string | null;
  navigeer: (pad: string) => void;
  onKaart: (id: string, staat: Vondst["staat"], punt: { x: number; y: number }) => void;
};

export function useGaNaarPlek({ notes, pagina, herberekening, kaartId, navigeer, onKaart }: Opties) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const gevonden = useRef(false);
  const geopend = useRef(false);
  const opruim = useRef<(() => void) | null>(null);

  const gaNaar = useCallback(
    (note: ReviewNote) => {
      gevonden.current = false;
      geopend.current = false;
      setFocusId(note.id);
      if (note.page !== pagina) navigeer(note.page);
    },
    [pagina, navigeer],
  );

  // Geen vondst binnen twee seconden: melden en de focus loslaten.
  useEffect(() => {
    if (!focusId) return;
    const t = window.setTimeout(() => {
      if (gevonden.current) return;
      toast("De plek van deze notitie is niet meer te vinden.");
      setFocusId(null);
    }, ZOEKTIJD_MS);
    return () => window.clearTimeout(t);
  }, [focusId]);

  // Zodra het bolletje een positie heeft: scrollen en de kaart openen.
  useEffect(() => {
    if (!focusId || gevonden.current) return;
    const note = notes.find((n) => n.id === focusId);
    const root = document.getElementById("root");
    if (!note || note.page !== pagina || !root) return;
    const vondst = vindElement(root, note.anchor);
    if (!vondst || !pinPositie(vondst.el, note.anchor, { x: window.scrollX, y: window.scrollY })) return;

    gevonden.current = true;
    vondst.el.scrollIntoView({ block: "center", behavior: "smooth" });
    let klaar = false;
    const open = () => {
      if (klaar) return;
      klaar = true;
      // Na het scrollen staat het element ergens anders: opnieuw meten.
      const pos = pinPositie(vondst.el, note.anchor, { x: window.scrollX, y: window.scrollY });
      if (!pos) return;
      geopend.current = true;
      onKaart(note.id, vondst.staat, { x: pos.left - window.scrollX, y: pos.top - window.scrollY });
    };
    const t = window.setTimeout(open, SCROLL_MS);
    window.addEventListener("scrollend", open, { once: true });
    opruim.current = () => {
      klaar = true;
      window.clearTimeout(t);
      window.removeEventListener("scrollend", open);
    };
  }, [focusId, notes, pagina, herberekening, onKaart]);

  // Wacht- en scrolltimers horen bij één focus, niet bij elke herberekening.
  useEffect(
    () => () => {
      opruim.current?.();
      opruim.current = null;
    },
    [focusId],
  );

  // De focus eindigt als de kaart is gesloten of een ander bolletje is gekozen.
  useEffect(() => {
    if (geopend.current && focusId && kaartId !== focusId) {
      geopend.current = false;
      setFocusId(null);
    }
  }, [kaartId, focusId]);

  return { focusId, gaNaar };
}
