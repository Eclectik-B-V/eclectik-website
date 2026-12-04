// Laadt en beheert de notities. Mutaties werken de lijst bij met het antwoord van de opslag.
import { useCallback, useEffect, useRef, useState } from "react";
import type { NewNote, ReviewAuthor, ReviewNote, ReviewStatus } from "@shared/reviewNotes";
import { ReviewError, type ReviewClient, type ReviewFout } from "./client";

const VERSHEID_MS = 30_000;

export function useNotities(client: ReviewClient) {
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const [geladen, setGeladen] = useState(false);
  const [fout, setFout] = useState<ReviewFout | null>(null);
  const [bijgewerkt, setBijgewerkt] = useState<Date | null>(null);
  const bijgewerktRef = useRef<Date | null>(null);
  // Een laat antwoord van list() mag een nieuwere mutatie niet overschrijven.
  const volgnummer = useRef(0);

  const vernieuw = useCallback(async () => {
    const nr = ++volgnummer.current;
    try {
      const lijst = await client.list();
      if (nr !== volgnummer.current) return;
      const nu = new Date();
      bijgewerktRef.current = nu;
      setNotes(lijst);
      setBijgewerkt(nu);
      setFout(null);
    } catch (e) {
      if (nr !== volgnummer.current) return;
      setFout(e instanceof ReviewError ? e.soort : "storing");
    } finally {
      if (nr === volgnummer.current) setGeladen(true);
    }
  }, [client]);

  useEffect(() => {
    void vernieuw();
    const bijTerugkeer = () => {
      if (document.visibilityState === "hidden") return;
      const laatst = bijgewerktRef.current;
      if (!laatst || Date.now() - laatst.getTime() > VERSHEID_MS) void vernieuw();
    };
    document.addEventListener("visibilitychange", bijTerugkeer);
    window.addEventListener("focus", bijTerugkeer);
    return () => {
      document.removeEventListener("visibilitychange", bijTerugkeer);
      window.removeEventListener("focus", bijTerugkeer);
    };
  }, [vernieuw]);

  const maak = useCallback(
    async (note: NewNote) => {
      const nieuw = await client.create(note);
      volgnummer.current += 1;
      setNotes((huidig) => [...huidig, nieuw]);
      return nieuw;
    },
    [client],
  );

  const wijzig = useCallback(
    async (input: { id: string; author: ReviewAuthor; text?: string; status?: ReviewStatus }) => {
      const bijgewerktNote = await client.update(input);
      volgnummer.current += 1;
      setNotes((huidig) => huidig.map((n) => (n.id === bijgewerktNote.id ? bijgewerktNote : n)));
      return bijgewerktNote;
    },
    [client],
  );

  const verwijder = useCallback(
    async (input: { id: string; author: ReviewAuthor }) => {
      await client.remove(input);
      volgnummer.current += 1;
      setNotes((huidig) => huidig.filter((n) => n.id !== input.id));
    },
    [client],
  );

  return { notes, geladen, fout, bijgewerkt, vernieuw, maak, wijzig, verwijder };
}
