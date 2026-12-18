import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { HOLIDAY_COPY, HOLIDAY_VERVOLG, naamUitHash } from "@/data/holidaySeason";
import type { HolidayDeel, HolidayVariant } from "@/data/holidaySeason";
import Snow from "./holiday/Snow";
import WinterWorld, { Sterren } from "./holiday/WinterWorld";
import "./holiday/holiday.css";

/**
 * De feestdagenkaart op /holidayseason.
 *
 * Kaal, zonder header, footer of cookiebanner: wie uit een mail komt, komt
 * voor de kaart. Het verloop:
 *
 *   sealed       een dichte envelop met de naam erop
 *   opening      zegel eraf, klep open, de kaart schuift omhoog
 *   card         de kaart ligt los, klaar om open te klappen
 *   cardOpening  de voorkant klapt weg, de winterwereld zit klein in de kaart
 *   zoom         de wereld groeit tot hij het scherm vult
 *   world        de tekst verschijnt, de wereld is aan te raken
 *
 * In de wereld komt de tekst in delen (zie HOLIDAY_VERLOOP). De aanhef staat er
 * de hele tijd. Eerst het bedankje, dat na een kwartminuut verdwijnt; dan stijgt
 * er vuurwerk op, verschijnt de wens en als laatste de afzender. Met de knop
 * onder het bedankje steekt de bezoeker het vuurwerk zelf eerder aan.
 *
 * De wereld is altijd schermvullend opgebouwd en wordt in de kaart alleen
 * verkleind getoond. De kaart heeft daarom de verhouding van het scherm: liggend
 * op een laptop, staand op een telefoon. Zo is het plaatje in de kaart precies
 * de wereld waar je daarna in staat.
 */
type Stage = "sealed" | "opening" | "card" | "cardOpening" | "zoom" | "world";

/** Hoe lang een overgang duurt voordat de volgende stap begint, in ms. */
const VERVOLG: Partial<Record<Stage, { naar: Stage; na: number }>> = {
  opening: { naar: "card", na: 1750 },
  cardOpening: { naar: "zoom", na: 1050 },
  zoom: { naar: "world", na: 1550 },
};

const RAND = 12;

function maten(w: number, h: number) {
  const s = Math.min(720 / w, 0.62);
  const cw = s * w + RAND * 2;
  const ch = s * h + RAND * 2;
  const ew = cw * 0.92;
  const eh = ch * 0.92;
  const fh = Math.min(eh * 0.58, ew * 0.42);
  // Hoe ver de kaart uit de envelop schuift. Op een staande telefoon minder ver, anders
  // verdwijnt hij boven uit beeld.
  const schuif = Math.min(eh * 0.6, ew * 0.5);
  return { s, cw, ch, ew, eh, fh, schuif };
}

function Zegel() {
  return (
    <svg viewBox="-16 -16 32 32" aria-hidden="true">
      <g stroke="#ffb49a" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.9">
        {[0, 60, 120].map((hoek) => (
          <g key={hoek} transform={`rotate(${hoek})`}>
            <path d="M0,-11 V11 M0,-7 l-3,-3 M0,-7 l3,-3 M0,7 l-3,3 M0,7 l3,3" />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Een vuurpijl met een vonkje aan de lont, voor de knop onder het bedankje. */
function Pijl() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3.2 16.8 8.6 11.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <g transform="translate(11.6 8.4) rotate(45)" fill="currentColor">
        <rect x="-2.6" y="-5.4" width="5.2" height="8.6" rx="1.2" />
        <path d="M-2.6,-6 L0,-10 L2.6,-6 Z" />
      </g>
      <path
        className="hs-vonkje"
        d="M3.2 16.8l-1.7 1.7M3.2 16.8H.8M3.2 16.8v2.4"
        stroke="#fff6dc"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/** Het plaatje op de voorkant van de kaart: een rond venster op de nacht. */
function Venster() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <clipPath id="hs-venster">
          <circle cx="60" cy="60" r="56" />
        </clipPath>
      </defs>
      <g clipPath="url(#hs-venster)">
        <rect width="120" height="120" fill="#12244a" />
        <circle cx="86" cy="30" r="11" fill="#fdf6da" />
        {[
          [22, 24, 1.3], [40, 14, 1], [56, 30, 1.2], [30, 46, 1], [100, 54, 1.1], [70, 16, 0.9], [14, 58, 1.1], [48, 52, 0.9],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.85" />
        ))}
        <path d="M0,88 C26,74 44,80 62,84 C84,89 100,78 120,84 V120 H0 Z" fill="#c9d7ee" />
        <path d="M0,98 C30,88 60,96 84,94 C100,93 110,96 120,94 V120 H0 Z" fill="#eef3fc" />
        <polygon points="40,52 28,74 52,74" fill="#1d5547" />
        <polygon points="40,62 24,88 56,88" fill="#236451" />
        <polygon points="40,74 20,102 60,102" fill="#1d5547" />
        <polygon points="40,45 41.8,49.4 46.5,49.8 42.9,52.8 44,57.4 40,54.9 36,57.4 37.1,52.8 33.5,49.8 38.2,49.4" fill="#ffd866" />
        <rect x="74" y="80" width="18" height="16" fill="#3a2f4d" />
        <polygon points="71,81 83,70 95,81" fill="#f3f7ff" />
        <rect x="80" y="85" width="6" height="7" fill="#ffd27a" />
      </g>
      <circle cx="60" cy="60" r="56" fill="none" stroke="#d3b25a" strokeWidth="1.5" />
    </svg>
  );
}

export default function HolidaySeason({ variant = "customers" }: { variant?: HolidayVariant }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const kopRef = useRef<HTMLHeadingElement>(null);
  const [stage, setStage] = useState<Stage>("sealed");
  const [naam, setNaam] = useState<string | null>(() =>
    typeof window === "undefined" ? null : naamUitHash(window.location.hash),
  );
  const [maat, setMaat] = useState({ w: 1280, h: 800 });
  const [hintWeg, setHintWeg] = useState(false);
  const [deel, setDeel] = useState<HolidayDeel>("dank");

  useEffect(() => {
    const lees = () => setNaam(naamUitHash(window.location.hash));
    window.addEventListener("hashchange", lees);
    return () => window.removeEventListener("hashchange", lees);
  }, []);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const meet = () => setMaat({ w: el.clientWidth || 1280, h: el.clientHeight || 800 });
    meet();
    const ro = new ResizeObserver(meet);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // De pagina erachter krijgt de kleur van de nacht, zodat er op een telefoon geen witte
  // rand verschijnt als iemand de pagina voorbij de rand trekt.
  useEffect(() => {
    const html = document.documentElement;
    const vorige = { achtergrond: html.style.background, rek: html.style.overscrollBehavior };
    html.style.background = "#070d1f";
    html.style.overscrollBehavior = "none";
    return () => {
      html.style.background = vorige.achtergrond;
      html.style.overscrollBehavior = vorige.rek;
    };
  }, []);

  // De overgangen volgen elkaar vanzelf op; alleen de envelop en de kaart wachten op een klik.
  useEffect(() => {
    const vervolg = VERVOLG[stage];
    if (!vervolg) return;
    const stil = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => setStage(vervolg.naar), stil ? 0 : vervolg.na);
    return () => window.clearTimeout(id);
  }, [stage]);

  // In de wereld: de aanhef krijgt de focus zodat een schermlezer de wens voorleest,
  // en de aanwijzing verdwijnt na een tijdje of bij de eerste klik.
  useEffect(() => {
    if (stage !== "world") return;
    kopRef.current?.focus({ preventScroll: true });
    const id = window.setTimeout(() => setHintWeg(true), 11000);
    return () => window.clearTimeout(id);
  }, [stage]);

  // In de wereld plant elk deel van de tekst het volgende in. Steekt de bezoeker het vuurwerk
  // zelf eerder aan, dan lopen de wens en de afzender vanaf dat moment gewoon door. Wie om
  // minder beweging vraagt krijgt geen vuurwerk en geen wisseling: de opmaak zet dan alles
  // in één keer neer.
  useEffect(() => {
    if (stage !== "world") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vervolg = HOLIDAY_VERVOLG[deel];
    if (!vervolg) return;
    const id = window.setTimeout(() => setDeel(vervolg.naar), vervolg.na);
    return () => window.clearTimeout(id);
  }, [stage, deel]);

  const m = maten(maat.w, maat.h);
  const vars = {
    "--hs-s": m.s.toFixed(4),
    "--hs-cw": `${m.cw.toFixed(1)}px`,
    "--hs-ch": `${m.ch.toFixed(1)}px`,
    "--hs-ew": `${m.ew.toFixed(1)}px`,
    "--hs-eh": `${m.eh.toFixed(1)}px`,
    "--hs-fh": `${m.fh.toFixed(1)}px`,
    "--hs-schuif": `${m.schuif.toFixed(1)}px`,
  } as CSSProperties;

  // De voorkant van de envelop: één vlak met een V-uitsnede waar de klep in valt.
  const punt = m.fh - 9;
  const vouw = Math.max(m.eh - Math.min(m.eh * 0.5, m.ew * 0.45), m.fh + 6);
  const opnieuw = () => {
    setHintWeg(false);
    setDeel("dank");
    setStage("sealed");
  };

  return (
    <div
      ref={rootRef}
      className="hs-root"
      data-stage={stage}
      style={vars}
      onPointerDown={stage === "world" ? () => setHintWeg(true) : undefined}
    >
      <title>{HOLIDAY_COPY.documentTitle}</title>
      {/* De X-Robots-Tag in vercel.json is de echte grendel, deze meta is de reserve. */}
      <meta name="robots" content="noindex, nofollow, noarchive" />
      <meta name="theme-color" content="#070d1f" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap" precedence="default" />

      <a className="hs-logo" href="/" aria-label={HOLIDAY_COPY.homeLabel}>
        <img src="/images/eclectik-logo-white-photo.svg" alt="" />
      </a>

      <div className="hs-night" aria-hidden="true">
        <Sterren aantal={70} zaad={3} tot={100} />
      </div>

      <div className="hs-worldwrap" aria-hidden={stage !== "world"}>
        <WinterWorld actief={stage === "world"} vuurwerk={deel !== "dank"} />
      </div>

      {/* Envelop: achterkant, klep, kaart ertussen, voorkant en zegel. */}
      <div className="hs-envpos hs-envpart hs-zweef hs-env-back" aria-hidden="true" />
      <div className="hs-envpos hs-envpart hs-zweef hs-flap" aria-hidden="true">
        <span className="hs-flap-voor" />
        <span className="hs-flap-achter" />
      </div>

      <div className="hs-cover hs-zweef">
        <button
          type="button"
          className="hs-cover-face hs-cover-front"
          disabled={stage !== "card"}
          aria-hidden={stage !== "card"}
          onClick={() => setStage("cardOpening")}
        >
          <Venster />
          <span className="hs-cover-title">{HOLIDAY_COPY.cardTitle}</span>
          <span className="hs-cover-from">{HOLIDAY_COPY.cardFrom}</span>
        </button>
        <div className="hs-cover-face hs-cover-back" aria-hidden="true" />
      </div>

      <button
        type="button"
        className="hs-envpos hs-envpart hs-zweef hs-env-front"
        disabled={stage !== "sealed"}
        aria-hidden={stage !== "sealed"}
        aria-label={`${HOLIDAY_COPY.envelopeFor(naam)}. ${HOLIDAY_COPY.openEnvelope}`}
        onClick={() => setStage("opening")}
      >
        <svg viewBox={`0 0 ${m.ew.toFixed(1)} ${m.eh.toFixed(1)}`} preserveAspectRatio="none" aria-hidden="true">
          <polygon
            points={`0,0 ${(m.ew / 2).toFixed(1)},${punt.toFixed(1)} ${m.ew.toFixed(1)},0 ${m.ew.toFixed(1)},${m.eh.toFixed(1)} 0,${m.eh.toFixed(1)}`}
            fill="#f3ecdb"
          />
          <polygon
            points={`0,${m.eh.toFixed(1)} ${(m.ew / 2).toFixed(1)},${vouw.toFixed(1)} ${m.ew.toFixed(1)},${m.eh.toFixed(1)}`}
            fill="#f8f2e4"
            stroke="#dcd2ba"
            strokeWidth="1.2"
          />
          <polyline
            points={`0,0 ${(m.ew / 2).toFixed(1)},${punt.toFixed(1)} ${m.ew.toFixed(1)},0`}
            fill="none"
            stroke="#cfc4a8"
            strokeWidth="1.2"
          />
        </svg>
        <span className="hs-env-name">{HOLIDAY_COPY.envelopeFor(naam)}</span>
      </button>
      <div className="hs-envpos hs-envpart hs-zweef hs-sealwrap" aria-hidden="true">
        <span className="hs-seal">
          <Zegel />
        </span>
      </div>

      <p className="hs-hint hs-hint-env" aria-hidden="true">
        <span>{HOLIDAY_COPY.openEnvelope}</span>
      </p>
      <p className="hs-hint hs-hint-card" aria-hidden="true">
        <span>{HOLIDAY_COPY.openCard}</span>
      </p>

      <Snow />

      {/* Alle tekst staat steeds in de pagina, zodat een schermlezer hem in één keer voorleest.
          Wat er te zien is hangt af van data-deel. */}
      <main className="hs-text" data-deel={deel} aria-hidden={stage !== "world"}>
        <h1 className="hs-greeting" ref={kopRef} tabIndex={-1}>
          {HOLIDAY_COPY.greeting(naam)}
        </h1>
        <div className="hs-beurt">
          <p className="hs-wish hs-dank">{HOLIDAY_COPY.thanks[variant].join(" ")}</p>
          <p className="hs-wish hs-wens">{HOLIDAY_COPY.wish}</p>
          <button
            type="button"
            className="hs-aansteken"
            disabled={stage !== "world" || deel !== "dank"}
            onClick={() => setDeel("vuurwerk")}
          >
            <Pijl />
            {HOLIDAY_COPY.lightFireworks}
          </button>
        </div>
        <p className="hs-sign">{HOLIDAY_COPY.signOff}</p>
        {HOLIDAY_COPY.team.length > 0 && <p className="hs-team">{HOLIDAY_COPY.team.join(" · ")}</p>}
      </main>

      <p className={stage === "world" && !hintWeg ? "hs-playhint hs-toon" : "hs-playhint"} aria-hidden="true">
        {HOLIDAY_COPY.playHint}
      </p>

      <div className="hs-ui">
        <button type="button" className="hs-replay" onClick={opnieuw}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 8a5.5 5.5 0 1 0 1.7-4" />
            <path d="M2.2 2.2v3.2h3.2" />
          </svg>
          {HOLIDAY_COPY.replay}
        </button>
      </div>
    </div>
  );
}
