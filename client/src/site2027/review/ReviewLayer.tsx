// De reviewlaag op de testsite: balk, naam kiezen, plaatsen, bolletjes en notitiekaart.
import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { AUTHOR_COLORS, normalizePage, type ReviewAnchor, type ReviewAuthor, type ReviewNote } from "@shared/reviewNotes";
import { leesCode } from "./toegang";
import { bewaarNaam, leesNaam } from "./naam";
import { maakClient } from "./client";
import { STANDAARD_FILTER, nummers, type Filter } from "./lijst";
import { maakAnker } from "./plek";
import { useNotities } from "./useNotities";
import { useHerberekening } from "./useHerberekening";
import NaamKiezer from "./NaamKiezer";
import Plaatsmodus from "./Plaatsmodus";
import NotitiePopup from "./NotitiePopup";
import NotitieKaart from "./NotitieKaart";
import Bolletjes, { type Gekozen } from "./Bolletjes";

type Punt = { x: number; y: number };
type Popup =
  | { soort: "nieuw"; anker: ReviewAnchor; pagina: string; punt: Punt }
  | { soort: "aanpassen"; id: string; punt: Punt };
type Kaart = { id: string; staat: Gekozen["staat"]; punt: Punt };

export default function ReviewLayer() {
  const client = useMemo(() => maakClient(leesCode()!), []);
  const { notes, maak, wijzig, verwijder } = useNotities(client);
  const herberekening = useHerberekening();
  const pagina = normalizePage(useLocation()[0]);

  const [naam, setNaam] = useState<ReviewAuthor | null>(leesNaam);
  const [kiezerOpen, setKiezerOpen] = useState(false);
  const [plaatsen, setPlaatsen] = useState(false);
  const [popup, setPopup] = useState<Popup | null>(null);
  const [kaart, setKaart] = useState<Kaart | null>(null);
  // Task 5 (zijpaneel) zet filter en focusId.
  const [filter] = useState<Filter>(STANDAARD_FILTER);
  const [focusId] = useState<string | null>(null);

  const stopPlaatsen = useCallback(() => setPlaatsen(false), []);
  const sluitKaart = useCallback(() => setKaart(null), []);
  // Het anker en de pagina liggen vast op het moment van klikken.
  const kiesDoelVoorNotitie = useCallback(
    (doel: Element, klik: { clientX: number; clientY: number }) => {
      setPlaatsen(false);
      setPopup({
        soort: "nieuw",
        anker: maakAnker(doel, klik, window.innerWidth),
        pagina,
        punt: { x: klik.clientX, y: klik.clientY },
      });
    },
    [pagina],
  );

  // Bij een andere pagina horen popup en kaart niet meer bij wat er staat.
  useEffect(() => {
    setPopup(null);
    setKaart(null);
  }, [pagina]);

  const kiesNaam = (gekozen: ReviewAuthor) => {
    bewaarNaam(gekozen);
    setNaam(gekozen);
    setKiezerOpen(false);
  };

  const kaartNote = kaart ? notes.find((n) => n.id === kaart.id) : undefined;
  const aanpasNote: ReviewNote | undefined = popup?.soort === "aanpassen" ? notes.find((n) => n.id === popup.id) : undefined;
  const nummer = useMemo(() => nummers(notes), [notes]);

  return createPortal(
    <>
      <Bolletjes
        notes={notes}
        filter={filter}
        pagina={pagina}
        focusId={focusId}
        herberekening={herberekening}
        onKies={(g) => {
          setPopup(null);
          setKaart({ id: g.note.id, staat: g.staat, punt: g.punt });
        }}
      />

      <div
        data-review-ui
        className="fixed bottom-4 right-4 z-[1000] flex items-center gap-2 rounded-full bg-white p-1.5 font-brand text-ec-navy shadow-xl"
      >
        <button
          type="button"
          onClick={() => setKiezerOpen(true)}
          className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium hover:bg-black/5"
        >
          {naam && <span className="h-3 w-3 rounded-full" style={{ backgroundColor: AUTHOR_COLORS[naam] }} />}
          {naam ?? "Kies naam"}
        </button>
        <button
          type="button"
          disabled={!naam}
          onClick={() => {
            setKaart(null);
            setPopup(null);
            setPlaatsen(true);
          }}
          className="rounded-full bg-ec-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          Notitie plaatsen
        </button>
      </div>

      {(naam === null || kiezerOpen) && (
        <NaamKiezer huidig={naam} onKies={kiesNaam} onAnnuleer={() => setKiezerOpen(false)} />
      )}

      {plaatsen && naam && (
        <Plaatsmodus kleur={AUTHOR_COLORS[naam]} onKies={kiesDoelVoorNotitie} onStop={stopPlaatsen} />
      )}

      {popup?.soort === "nieuw" && naam && (
        <NotitiePopup
          naam={naam}
          tag={popup.anker.tag}
          snippet={popup.anker.snippet}
          punt={popup.punt}
          onBewaar={async (text) => {
            await maak({ page: popup.pagina, author: naam, text, anchor: popup.anker });
            setPopup(null);
          }}
          onSluit={() => setPopup(null)}
        />
      )}

      {popup?.soort === "aanpassen" && naam && aanpasNote && (
        <NotitiePopup
          naam={naam}
          tag={aanpasNote.anchor.tag}
          snippet={aanpasNote.anchor.snippet}
          beginTekst={aanpasNote.text}
          punt={popup.punt}
          onBewaar={async (text) => {
            await wijzig({ id: aanpasNote.id, author: naam, text });
            setPopup(null);
          }}
          onSluit={() => setPopup(null)}
        />
      )}

      {kaart && kaartNote && naam && (
        <NotitieKaart
          note={kaartNote}
          nummer={nummer.get(kaartNote.id) ?? 0}
          naam={naam}
          gewijzigd={kaart.staat === "gewijzigd"}
          punt={kaart.punt}
          onStatus={async () => {
            await wijzig({
              id: kaartNote.id,
              author: naam,
              status: kaartNote.status === "open" ? "verwerkt" : "open",
            });
            setKaart(null);
          }}
          onAanpassen={() => {
            setPopup({ soort: "aanpassen", id: kaartNote.id, punt: kaart.punt });
            setKaart(null);
          }}
          onWeghalen={async () => {
            await verwijder({ id: kaartNote.id, author: naam });
            setKaart(null);
          }}
          onSluit={sluitKaart}
        />
      )}
    </>,
    document.body,
  );
}
