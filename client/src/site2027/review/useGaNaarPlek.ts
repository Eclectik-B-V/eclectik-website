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

type Fase = "zoeken" | "scrollen" | "open";

export function useGaNaarPlek({ notes, pagina, herberekening, kaartId, navigeer, onKaart }: Opties) {
  // Elk verzoek krijgt een nieuw nummer, zodat een herhaling de effecten opnieuw start.
  const [verzoek, setVerzoek] = useState<{ id: string; n: number } | null>(null);
  const fase = useRef<Fase>("zoeken");
  const opruim = useRef<(() => void) | null>(null);
  const focusId = verzoek?.id ?? null;

  const gaNaar = useCallback(
    (note: ReviewNote) => {
      fase.current = "zoeken";
      setVerzoek((vorig) => ({ id: note.id, n: (vorig?.n ?? 0) + 1 }));
      if (note.page !== pagina) navigeer(note.page);
    },
    [pagina, navigeer],
  );

  // Geen vondst binnen twee seconden: melden en de focus loslaten.
  useEffect(() => {
    if (!verzoek) return;
    const t = window.setTimeout(() => {
      if (fase.current !== "zoeken") return;
      toast("De plek van deze notitie is niet meer te vinden.");
      setVerzoek(null);
    }, ZOEKTIJD_MS);
    return () => window.clearTimeout(t);
  }, [verzoek]);

  // Zodra het bolletje een positie heeft: scrollen en de kaart openen.
  useEffect(() => {
    if (!verzoek || fase.current !== "zoeken") return;
    const note = notes.find((n) => n.id === verzoek.id);
    const root = document.getElementById("root");
    if (!note || note.page !== pagina || !root) return;
    const vondst = vindElement(root, note.anchor);
    if (!vondst || !pinPositie(vondst.el, note.anchor, { x: window.scrollX, y: window.scrollY })) return;

    fase.current = "scrollen";
    vondst.el.scrollIntoView({ block: "center", behavior: "smooth" });
    let klaar = false;
    const open = () => {
      if (klaar) return;
      klaar = true;
      // Na het scrollen staat het element ergens anders: opnieuw meten.
      const pos = pinPositie(vondst.el, note.anchor, { x: window.scrollX, y: window.scrollY });
      if (!pos) {
        setVerzoek(null);
        return;
      }
      fase.current = "open";
      onKaart(note.id, vondst.staat, { x: pos.left - window.scrollX, y: pos.top - window.scrollY });
    };
    const t = window.setTimeout(open, SCROLL_MS);
    window.addEventListener("scrollend", open, { once: true });
    opruim.current = () => {
      klaar = true;
      window.clearTimeout(t);
      window.removeEventListener("scrollend", open);
    };
  }, [verzoek, notes, pagina, herberekening, onKaart]);

  // Lopende scrollwacht stopt bij een nieuw verzoek of andere pagina. Midden in het
  // scrollen van pagina wisselen laat geen kaart achter, dus ook geen focus.
  useEffect(
    () => () => {
      if (!opruim.current) return;
      opruim.current();
      opruim.current = null;
      if (fase.current === "scrollen") setVerzoek(null);
    },
    [verzoek, pagina],
  );

  // De focus eindigt als de kaart is gesloten of een ander bolletje is gekozen.
  useEffect(() => {
    if (fase.current === "open" && verzoek && kaartId !== verzoek.id) {
      fase.current = "zoeken";
      setVerzoek(null);
    }
  }, [kaartId, verzoek]);

  return { focusId, gaNaar };
}
