import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { HOLIDAY_COPY } from "@/data/holidaySeason";
import { aantalInBui, maakVallendeSter, pauzeTotVolgende } from "./vallendeSter";
import type { VallendeSter } from "./vallendeSter";
import Vuurwerk from "./Vuurwerk";
import type { Vuurpijl } from "./vuurpijlen";

/**
 * De winterwereld achter de kaart: nacht, noorderlicht, bergen, een dorp met
 * verlichte ramen, een kerstboom en een sneeuwpop. Alles is in code getekend,
 * er zit geen foto of gekocht beeld in.
 *
 * De tekening bestaat uit lagen die elk hun eigen svg zijn. Elke laag is 1600
 * breed getekend met het midden op 800 en wordt met "slice" vanaf de onderrand
 * gevuld. Een telefoon ziet daardoor het middelste stuk (boom en twee huizen),
 * een breed scherm het hele dorp. Zet dus wat iedereen moet zien rond x = 800,
 * en laat de bovenste 30% van een laag leeg: op heel brede schermen valt die weg.
 *
 * Klikbaar zijn de huizen (licht aan en uit), de kerstboom (andere lampjes),
 * de sneeuwpop en de lucht (vallende ster). Vanzelf bewegen de kerstman, die met
 * zijn slee door de lucht vliegt, en Rudolph, die tussen de bomen rent. Ook de
 * sterren vallen vanzelf: om de paar tellen een, soms twee of drie kort na elkaar.
 * Het vuurwerk stijgt op van achter de bergen zodra de pagina `vuurwerk` aanzet.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;
const css = (o: Record<string, string | number>) => o as CSSProperties;

/** Vaste willekeur, zodat de tekening bij elk bezoek dezelfde is. */
function willekeur(zaad: number) {
  let a = zaad >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function opToets(actie: () => void) {
  return (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    actie();
  };
}

/* ---------- Sterren ---------- */

export const Sterren = memo(function Sterren({
  aantal,
  zaad,
  tot = 70,
}: {
  aantal: number;
  zaad: number;
  tot?: number;
}) {
  const sterren = useMemo(() => {
    const r = willekeur(zaad);
    return Array.from({ length: aantal }, () => ({
      x: r() * 100,
      y: r() * tot,
      s: 1 + r() * 1.7,
      a: 0.35 + r() * 0.6,
      tw: r() < 0.35,
      d: 2.5 + r() * 4,
      o: r() * 5,
    }));
  }, [aantal, zaad, tot]);

  return (
    <div className="hs-stars" aria-hidden="true">
      {sterren.map((s, i) => (
        <i
          key={i}
          className={s.tw ? "hs-star tw" : "hs-star"}
          style={css({
            left: `${r1(s.x)}%`,
            top: `${r1(s.y)}%`,
            width: `${r1(s.s)}px`,
            height: `${r1(s.s)}px`,
            "--a": r1(s.a),
            "--d": `${r1(s.d)}s`,
            "--o": `-${r1(s.o)}s`,
          })}
        />
      ))}
    </div>
  );
});

/* ---------- Bergen ---------- */

type Punt = [number, number];

const BERGEN_VER: Punt[] = [
  [0, 420], [140, 300], [260, 360], [420, 240], [560, 340], [700, 270], [820, 330],
  [960, 215], [1100, 320], [1240, 255], [1380, 345], [1500, 280], [1600, 340],
];
const BERGEN_DICHTBIJ: Punt[] = [
  [0, 470], [180, 360], [330, 430], [520, 330], [690, 420], [860, 350],
  [1010, 430], [1180, 340], [1350, 430], [1480, 370], [1600, 440],
];

const bergPad = (p: Punt[]) => `M0,600 L${p.map(([x, y]) => `${x},${y}`).join(" L")} L1600,600 Z`;

/** Sneeuwkappen op elke top, met de randen precies op de flanken van de berg. */
function sneeuwkappen(p: Punt[], a: number) {
  const kappen: string[] = [];
  for (let i = 1; i < p.length - 1; i++) {
    const [x, y] = p[i];
    const [xl, yl] = p[i - 1];
    const [xr, yr] = p[i + 1];
    if (y >= yl || y >= yr) continue;
    const hl = (yl - y) / (x - xl);
    const hr = (yr - y) / (xr - x);
    const punten: Punt[] = [
      [x, y],
      [x - a, y + a * hl],
      [x - a * 0.55, y + a * 0.55 * hl + a * 0.12],
      [x - a * 0.15, y + a * 0.15 * hl + a * 0.42],
      [x + a * 0.3, y + a * 0.3 * hr + a * 0.14],
      [x + a, y + a * hr],
    ];
    kappen.push(punten.map(([px, py]) => `${r1(px)},${r1(py)}`).join(" "));
  }
  return kappen;
}

const Bergen = memo(function Bergen() {
  return (
    <svg className="hs-layer hs-l-mountains" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="hs-berg-ver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.3" stopColor="#213b6b" />
          <stop offset="0.85" stopColor="#1a3a66" />
        </linearGradient>
        <linearGradient id="hs-berg-dichtbij" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.5" stopColor="#2b4a7b" />
          <stop offset="0.9" stopColor="#3b6394" />
        </linearGradient>
      </defs>
      <path d={bergPad(BERGEN_VER)} fill="url(#hs-berg-ver)" />
      {sneeuwkappen(BERGEN_VER, 38).map((k) => (
        <polygon key={k} points={k} fill="#9fb4d8" opacity="0.75" />
      ))}
      <path d={bergPad(BERGEN_DICHTBIJ)} fill="url(#hs-berg-dichtbij)" />
      {sneeuwkappen(BERGEN_DICHTBIJ, 50).map((k) => (
        <polygon key={k} points={k} fill="#d3dff4" opacity="0.92" />
      ))}
    </svg>
  );
});

/* ---------- Heuvels en bomen ---------- */

const achterHeuvel = (x: number) => 372 + 22 * Math.sin(x / 260 + 1) + 12 * Math.sin(x / 97);
const dorpGrond = (x: number) => 462 + 8 * Math.sin(x / 300) + 4 * Math.sin(x / 140 + 2);
const voorGrond = (x: number) => 528 - 14 * Math.sin(x / 210 + 0.6) - 5 * Math.sin(x / 75);

function heuvelPad(f: (x: number) => number) {
  let d = `M0,600 L0,${r1(f(0))}`;
  for (let x = 20; x <= 1600; x += 20) d += ` L${x},${r1(f(x))}`;
  return `${d} L1600,600 Z`;
}

/** Een hoedje sneeuw op een laag van een den: punt bovenaan, golfrand onderaan. */
function sneeuwKap(x: number, top: number, w: number, y: number) {
  const s = w / 3;
  return (
    `M${r1(x)},${r1(top - 1)} L${r1(x - w)},${r1(y)} ` +
    `q${r1(s)},${r1(w * 0.38)} ${r1(s * 2)},${r1(w * 0.1)} ` +
    `q${r1(s)},${r1(w * 0.3)} ${r1(s * 2)},0 ` +
    `q${r1(s)},${r1(w * 0.3)} ${r1(s * 2)},${r1(-w * 0.1)} Z`
  );
}

function Den({ x, y, h, kleur }: { x: number; y: number; h: number; kleur: string }) {
  const delen: ReactNode[] = [];
  for (let k = 2; k >= 0; k--) {
    const top = y - h + k * h * 0.24;
    const hw = h * (0.14 + k * 0.085);
    const onder = top + h * 0.46;
    delen.push(
      <polygon key={`t${k}`} points={`${r1(x)},${r1(top)} ${r1(x - hw)},${r1(onder)} ${r1(x + hw)},${r1(onder)}`} fill={kleur} />,
      <path key={`s${k}`} d={sneeuwKap(x, top, hw * 0.46, top + (onder - top) * 0.46)} fill="#e6eefb" opacity="0.9" />,
    );
  }
  return (
    <g>
      <rect x={r1(x - h * 0.03)} y={r1(y - h * 0.08)} width={r1(h * 0.06)} height={r1(h * 0.09)} fill="#2b2236" />
      {delen}
    </g>
  );
}

const BOS_KLEUREN = ["#123245", "#16394b", "#0f2b3d", "#1a4352"];

function bos() {
  const r = willekeur(2027);
  const bomen = Array.from({ length: 46 }, (_, i) => {
    const x = i * 36 + r() * 22 - 8;
    return { x, y: achterHeuvel(x) + 6 + r() * 12, h: 52 + r() * 50, kleur: BOS_KLEUREN[Math.floor(r() * 3)] };
  });
  const voor = Array.from({ length: 12 }, () => {
    const x = r() * 1600;
    return { x, y: achterHeuvel(x) + 44 + r() * 22, h: 82 + r() * 34, kleur: BOS_KLEUREN[3] };
  });
  return [...bomen, ...voor].sort((a, b) => a.y - b.y);
}

/* ---------- Huizen ---------- */

type Huis = {
  id: string;
  x: number;
  w: number;
  h: number;
  dak: "punt" | "trap";
  dakH: number;
  kleur: string;
  /** Ramen: afstand tot het midden, en hoe hoog de bovenkant boven de grond zit. */
  ramen: Punt[];
  deur?: number;
  schoorsteen?: number;
  aan: boolean;
};

const HUIZEN: Huis[] = [
  { id: "f", x: 205, w: 84, h: 52, dak: "punt", dakH: 36, kleur: "#33405f", ramen: [[-20, 40], [20, 40]], schoorsteen: 20, aan: true },
  { id: "i", x: 335, w: 92, h: 60, dak: "punt", dakH: 42, kleur: "#3b3552", ramen: [[-24, 44], [24, 44]], deur: 0, aan: false },
  { id: "a", x: 462, w: 104, h: 66, dak: "punt", dakH: 44, kleur: "#4a3347", ramen: [[-30, 48], [30, 48]], deur: 0, schoorsteen: 26, aan: true },
  { id: "b", x: 584, w: 74, h: 116, dak: "trap", dakH: 56, kleur: "#2f3d5e", ramen: [[-18, 102], [18, 102], [-18, 66], [18, 66], [18, 32]], deur: -16, aan: true },
  { id: "c", x: 672, w: 94, h: 62, dak: "punt", dakH: 46, kleur: "#3a2f4d", ramen: [[-27, 46], [27, 46]], deur: 0, schoorsteen: -24, aan: true },
  { id: "d", x: 938, w: 100, h: 70, dak: "punt", dakH: 52, kleur: "#31475a", ramen: [[-28, 52], [28, 52]], deur: 0, schoorsteen: 28, aan: true },
  { id: "e", x: 1182, w: 108, h: 62, dak: "punt", dakH: 44, kleur: "#44334a", ramen: [[-32, 46], [0, 46], [32, 46]], schoorsteen: -30, aan: false },
  { id: "g", x: 1322, w: 80, h: 56, dak: "punt", dakH: 40, kleur: "#2e4257", ramen: [[-19, 42], [19, 42]], deur: 0, aan: true },
  { id: "h", x: 1462, w: 88, h: 60, dak: "punt", dakH: 42, kleur: "#3b3552", ramen: [[-22, 44], [22, 44]], schoorsteen: 22, aan: true },
];

const KERK = { id: "kerk", x: 1052 };
const BEGIN_AAN: Record<string, boolean> = {
  ...Object.fromEntries(HUIZEN.map((h) => [h.id, h.aan])),
  [KERK.id]: true,
};

function Raam({ x, y, w = 15, h = 21, nr }: { x: number; y: number; w?: number; h?: number; nr: number }) {
  return (
    <g className="hs-raam" style={css({ "--o": `-${(nr * 0.9) % 4.2}s` })}>
      <rect className="gloed" x={r1(x - w / 2 - 4)} y={r1(y - 4)} width={w + 8} height={h + 8} rx="3" />
      <rect className="glas" x={r1(x - w / 2)} y={r1(y)} width={w} height={h} rx="1.5" />
      <path d={`M${r1(x)},${r1(y)} v${h} M${r1(x - w / 2)},${r1(y + h * 0.45)} h${w}`} stroke="#2a2033" strokeWidth="1.6" />
      <rect x={r1(x - w / 2 - 2.5)} y={r1(y + h - 0.5)} width={w + 5} height="3.4" rx="1.7" fill="#f2f6ff" />
    </g>
  );
}

function Rook({ x, y }: { x: number; y: number }) {
  return (
    <g className="hs-rook">
      {[0, 2, 4].map((o) => (
        <circle key={o} cx={r1(x)} cy={r1(y)} r="5" style={css({ "--o": `-${o}s` })} />
      ))}
    </g>
  );
}

function Deur({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={r1(x - 8)} y={r1(y - 30)} width="16" height="30" rx="2" fill="#231c30" />
      <circle cx={r1(x)} cy={r1(y - 20)} r="4.6" fill="none" stroke="#2f7d5b" strokeWidth="2.4" />
      <circle cx={r1(x)} cy={r1(y - 15.6)} r="1.5" fill="#d52f08" />
      <circle cx={r1(x + 4.6)} cy={r1(y - 11)} r="1.2" fill="#ffd27a" />
    </g>
  );
}

function trapGevel(x: number, y: number, w: number, h: number) {
  const stapB = (w / 2 - 8) / 4;
  const stapH = 11;
  const links: Punt[] = [[x - w / 2, y], [x - w / 2, y - h]];
  const sneeuw: { x: number; y: number; w: number }[] = [];
  for (let i = 0; i < 4; i++) {
    const sx = x - w / 2 + stapB * i;
    const sy = y - h - stapH * (i + 1);
    links.push([sx, sy], [sx + stapB, sy]);
    sneeuw.push({ x: sx - 1, y: sy - 3.5, w: stapB + 2 });
  }
  const topY = y - h - stapH * 4 - 12;
  links.push([x - 8, topY]);
  const rechts = links.map(([px, py]): Punt => [2 * x - px, py]).reverse();
  return {
    punten: [...links, ...rechts].map(([px, py]) => `${r1(px)},${r1(py)}`).join(" "),
    sneeuw: [
      ...sneeuw,
      ...sneeuw.map((s) => ({ x: 2 * x - s.x - s.w, y: s.y, w: s.w })),
      { x: x - 9.5, y: topY - 3.5, w: 19 },
    ],
  };
}

function HuisVorm({ huis, y }: { huis: Huis; y: number }) {
  const { x, w, h, dakH, kleur } = huis;
  const schoorsteen =
    huis.schoorsteen === undefined
      ? null
      : (() => {
          const cx = x + huis.schoorsteen;
          const dakY = y - h - dakH * (1 - Math.abs(huis.schoorsteen) / (w / 2));
          return { cx, top: dakY - 18 };
        })();

  let gevel: ReactNode;
  if (huis.dak === "trap") {
    const trap = trapGevel(x, y, w, h);
    gevel = (
      <>
        <polygon points={trap.punten} fill={kleur} />
        {trap.sneeuw.map((s, i) => (
          <rect key={i} x={r1(s.x)} y={r1(s.y)} width={r1(s.w)} height="4.6" rx="2.3" fill="#f3f7ff" />
        ))}
      </>
    );
  } else {
    const dak = `${r1(x - w / 2 - 9)},${r1(y - h + 6)} ${r1(x)},${r1(y - h - dakH - 3)} ${r1(x + w / 2 + 9)},${r1(y - h + 6)}`;
    const dakSneeuw = `${r1(x - w / 2 - 9)},${r1(y - h + 1)} ${r1(x)},${r1(y - h - dakH - 8)} ${r1(x + w / 2 + 9)},${r1(y - h + 1)}`;
    gevel = (
      <>
        <polygon
          points={`${r1(x - w / 2)},${r1(y)} ${r1(x - w / 2)},${r1(y - h)} ${r1(x)},${r1(y - h - dakH)} ${r1(x + w / 2)},${r1(y - h)} ${r1(x + w / 2)},${r1(y)}`}
          fill={kleur}
        />
        <polyline points={dak} fill="none" stroke="#231c30" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={dakSneeuw} fill="none" stroke="#f3f7ff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <g className="hs-raam">
          <circle className="gloed" cx={r1(x)} cy={r1(y - h - dakH * 0.36)} r="9" />
          <circle className="glas" cx={r1(x)} cy={r1(y - h - dakH * 0.36)} r="5.6" />
        </g>
      </>
    );
  }

  return (
    <>
      <ellipse className="hs-schijn" cx={r1(x)} cy={r1(y + 12)} rx={r1(w * 0.62)} ry="11" />
      {schoorsteen && (
        <>
          <rect x={r1(schoorsteen.cx - 6)} y={r1(schoorsteen.top)} width="12" height="26" fill="#2a2236" />
          <rect x={r1(schoorsteen.cx - 8)} y={r1(schoorsteen.top - 4)} width="16" height="5.6" rx="2.8" fill="#f3f7ff" />
          <Rook x={schoorsteen.cx} y={schoorsteen.top - 10} />
        </>
      )}
      {gevel}
      {huis.ramen.map(([dx, dy], i) => (
        <Raam key={i} x={x + dx} y={y - dy} nr={i + huis.x} />
      ))}
      {huis.deur !== undefined && <Deur x={x + huis.deur} y={y} />}
      <ellipse cx={r1(x)} cy={r1(y + 2)} rx={r1(w * 0.6)} ry="6.5" fill="#eef3fc" />
    </>
  );
}

function KerkVorm({ x, y }: { x: number; y: number }) {
  const tx = x - 37;
  return (
    <>
      <ellipse className="hs-schijn" cx={r1(x - 6)} cy={r1(y + 12)} rx="62" ry="11" />
      {/* Toren met spits */}
      <rect x={r1(tx - 15)} y={r1(y - 118)} width="30" height="118" fill="#35324c" />
      <polygon points={`${r1(tx - 18)},${r1(y - 116)} ${r1(tx)},${r1(y - 180)} ${r1(tx + 18)},${r1(y - 116)}`} fill="#231c30" />
      <polyline
        points={`${r1(tx - 18)},${r1(y - 118)} ${r1(tx)},${r1(y - 181)} ${r1(tx + 18)},${r1(y - 118)}`}
        fill="none"
        stroke="#f3f7ff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d={`M${r1(tx)},${r1(y - 196)} v14 M${r1(tx - 4.5)},${r1(y - 190)} h9`} stroke="#ffd866" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={r1(tx)} cy={r1(y - 96)} r="8" fill="#fff1c4" />
      <path d={`M${r1(tx)},${r1(y - 96)} v-5 M${r1(tx)},${r1(y - 96)} h3.6`} stroke="#231c30" strokeWidth="1.4" strokeLinecap="round" />
      <g className="hs-raam">
        <rect className="gloed" x={r1(tx - 9)} y={r1(y - 72)} width="18" height="32" rx="9" />
        <rect className="glas" x={r1(tx - 5.5)} y={r1(y - 68)} width="11" height="24" rx="5.5" />
      </g>
      {/* Schip */}
      <polygon
        points={`${r1(x - 22)},${r1(y)} ${r1(x - 22)},${r1(y - 58)} ${r1(x + 16)},${r1(y - 98)} ${r1(x + 54)},${r1(y - 58)} ${r1(x + 54)},${r1(y)}`}
        fill="#3d3a55"
      />
      <polyline
        points={`${r1(x - 24)},${r1(y - 53)} ${r1(x + 16)},${r1(y - 106)} ${r1(x + 63)},${r1(y - 53)}`}
        fill="none"
        stroke="#f3f7ff"
        strokeWidth="9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[-4, 36].map((dx) => (
        <g className="hs-raam" key={dx}>
          <rect className="gloed" x={r1(x + dx - 10)} y={r1(y - 52)} width="20" height="34" rx="10" />
          <rect className="glas" x={r1(x + dx - 6)} y={r1(y - 48)} width="12" height="26" rx="6" />
        </g>
      ))}
      <rect x={r1(x + 8)} y={r1(y - 26)} width="16" height="26" rx="8" fill="#231c30" />
      <rect x={r1(x + 8)} y={r1(y - 14)} width="16" height="14" fill="#231c30" />
      <ellipse cx={r1(x - 4)} cy={r1(y + 2)} rx="66" ry="6.5" fill="#eef3fc" />
    </>
  );
}

/* ---------- Kerstboom ---------- */

const WARM = "#ffe2a3";
const BONT = ["#ffd27a", "#ff6a4d", "#7fd6ea", "#b8f1c5", "#ffb3d1"];

function sterPunten(cx: number, cy: number, buiten: number, binnen: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const hoek = -Math.PI / 2 + (i * Math.PI) / 5;
    const straal = i % 2 ? binnen : buiten;
    return `${r1(cx + straal * Math.cos(hoek))},${r1(cy + straal * Math.sin(hoek))}`;
  }).join(" ");
}

const VONK = "M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z";

function Kerstboom({ x, y, h, stand, vonk }: { x: number; y: number; h: number; stand: number; vonk: number }) {
  const LAGEN = 4;
  const laag = (k: number) => {
    const top = y - h + k * h * 0.2;
    return { top, hw: h * (0.13 + k * 0.075), onder: top + h * 0.4 };
  };

  const takken: ReactNode[] = [];
  for (let k = LAGEN - 1; k >= 0; k--) {
    const { top, hw, onder } = laag(k);
    takken.push(
      <polygon
        key={`t${k}`}
        points={`${r1(x)},${r1(top)} ${r1(x - hw)},${r1(onder)} ${r1(x + hw)},${r1(onder)}`}
        fill={k % 2 ? "#1d5547" : "#236451"}
      />,
      <path key={`s${k}`} d={sneeuwKap(x, top, hw * 0.34, top + (onder - top) * 0.34)} fill="#eef4fd" opacity="0.93" />,
    );
  }

  const lampen: ReactNode[] = [];
  let nr = 0;
  for (let k = 0; k < LAGEN; k++) {
    const { top, hw, onder } = laag(k);
    const yg = top + (onder - top) * 0.8;
    const wg = hw * 0.8 * 0.88;
    const aantal = 3 + k * 2;
    for (let j = 0; j < aantal; j++) {
      const u = (j + 0.5) / aantal;
      const bx = r1(x - wg + 2 * wg * u);
      const by = r1(yg - 6 + 9 * (1 - (2 * u - 1) ** 2));
      const kleur = stand === 0 ? WARM : BONT[nr % BONT.length];
      lampen.push(
        <g key={nr} className="hs-lamp" style={css({ "--o": `-${r1((nr * 0.37) % 2.6)}s` })}>
          <circle cx={bx} cy={by} r="7.5" fill={kleur} opacity="0.28" />
          <circle cx={bx} cy={by} r="3.1" fill={kleur} />
        </g>,
      );
      nr++;
    }
  }

  const topY = y - h - 9;
  return (
    <g className={stand === 2 ? "hs-feest" : undefined}>
      <ellipse cx={x} cy={r1(y + 6)} rx={r1(h * 0.42)} ry="9" fill="#eef3fc" />
      <rect x={x - 7} y={r1(y - 6)} width="14" height="14" fill="#3b2a2a" />
      {takken}
      {lampen}
      <circle className="hs-piek" cx={x} cy={r1(topY)} r="44" fill="url(#hs-gloed)" />
      <polygon points={sterPunten(x, topY, 17, 7.3)} fill="#ffd866" />
      {/* Cadeaus */}
      <rect x={x - 66} y={r1(y - 16)} width="30" height="22" rx="2" fill="#d52f08" />
      <rect x={x - 53.5} y={r1(y - 16)} width="5" height="22" fill="#ffc000" />
      <rect x={x - 66} y={r1(y - 7.5)} width="30" height="4" fill="#ffc000" />
      <rect x={x + 30} y={r1(y - 12)} width="24" height="18" rx="2" fill="#65c1d6" />
      <rect x={x + 40} y={r1(y - 12)} width="4" height="18" fill="#f6f9ff" />
      <rect x={x + 54} y={r1(y - 22)} width="19" height="28" rx="2" fill="#ffc000" />
      <rect x={x + 61.5} y={r1(y - 22)} width="4" height="28" fill="#d52f08" />
      {vonk > 0 && (
        <g key={vonk}>
          {Array.from({ length: 16 }, (_, i) => {
            const hoek = (i / 16) * Math.PI * 2 + (vonk % 3) * 0.2;
            const ver = 70 + ((i * 37) % 60);
            return (
              <g key={i} transform={`translate(${r1(x + Math.cos(hoek) * 18)},${r1(y - h * 0.55 + Math.sin(hoek) * 30)})`}>
                <path
                  className="hs-vonk"
                  d={VONK}
                  fill={BONT[i % BONT.length]}
                  style={css({ "--dx": `${r1(Math.cos(hoek) * ver)}px`, "--dy": `${r1(Math.sin(hoek) * ver)}px` })}
                />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
}

/* ---------- Voorgrond ---------- */

function Sneeuwpop({ x, y }: { x: number; y: number }) {
  const hoofd = y - 103;
  return (
    <>
      <ellipse cx={x + 4} cy={y + 2} rx="40" ry="7" fill="#b9c8e6" opacity="0.55" />
      <path d={`M${x - 20},${y - 74} l-27,-19 M${x - 38},${y - 87} l-9,3 M${x - 36},${y - 86} l-3,-10`} stroke="#5b4336" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d={`M${x + 20},${y - 74} l29,-23 M${x + 39},${y - 89} l10,1 M${x + 37},${y - 88} l2,-10`} stroke="#5b4336" strokeWidth="3" strokeLinecap="round" fill="none" />
      <circle cx={x} cy={y - 28} r="30" fill="url(#hs-bal)" />
      <circle cx={x} cy={y - 70} r="22" fill="url(#hs-bal)" />
      <circle cx={x} cy={hoofd} r="16" fill="url(#hs-bal)" />
      <circle cx={x} cy={y - 76} r="2.2" fill="#231c30" />
      <circle cx={x} cy={y - 64} r="2.2" fill="#231c30" />
      {/* Sjaal in het geel van het logo */}
      <ellipse cx={x} cy={y - 88} rx="17.5" ry="5.8" fill="#ffc000" />
      <polygon points={`${x + 6},${y - 88} ${x + 16},${y - 88} ${x + 20},${y - 60} ${x + 11},${y - 58}`} fill="#ffc000" />
      <path d={`M${x + 12},${y - 68} l8.4,-1.6 M${x + 12.6},${y - 63} l7.6,-1.4`} stroke="#d9a200" strokeWidth="1.6" />
      {/* Gezicht */}
      <circle cx={x - 5.5} cy={hoofd - 3.5} r="2" fill="#231c30" />
      <circle cx={x + 5.5} cy={hoofd - 3.5} r="2" fill="#231c30" />
      <polygon points={`${x + 1},${hoofd} ${x + 17},${hoofd + 3.4} ${x + 1},${hoofd + 5.4}`} fill="#ff8a3c" />
      <path d={`M${x - 6},${hoofd + 7} q6,5 12,0`} stroke="#231c30" strokeWidth="1.6" strokeLinecap="round" fill="none" strokeDasharray="0.5 3.4" />
      {/* Hoed */}
      <g transform={`rotate(-9 ${x} ${hoofd - 12})`}>
        <ellipse cx={x} cy={hoofd - 12.5} rx="18" ry="3.8" fill="#19273d" />
        <rect x={x - 11} y={hoofd - 34} width="22" height="22" rx="2" fill="#19273d" />
        <rect x={x - 11} y={hoofd - 19} width="22" height="5" fill="#d52f08" />
        <rect x={x - 12} y={hoofd - 37} width="24" height="4.6" rx="2.3" fill="#f3f7ff" />
      </g>
    </>
  );
}

function Wegwijzer({ x, y }: { x: number; y: number }) {
  return (
    <g aria-hidden="true">
      <rect x={x - 3.5} y={y - 74} width="7" height="78" fill="#5b4336" />
      <polygon points={`${x - 8},${y - 68} ${x + 54},${y - 68} ${x + 69},${y - 55} ${x + 54},${y - 42} ${x - 8},${y - 42}`} fill="#6e4f3d" />
      <rect x={x - 10} y={y - 72} width="66" height="6" rx="3" fill="#f3f7ff" />
      <rect x={x - 6} y={y - 79} width="12" height="6" rx="3" fill="#f3f7ff" />
      <text x={x + 25} y={y - 47.5} textAnchor="middle" fontFamily="Caveat, cursive" fontWeight="700" fontSize="21" fill="#fff6dc">
        2027
      </text>
      <ellipse cx={x} cy={y + 3} rx="16" ry="4.5" fill="#f4f8ff" />
    </g>
  );
}

/* ---------- Rendieren, de slee en Rudolph ---------- */

const VACHT = "#8a5a3c";
const VACHT_LICHT = "#a8744e";
const VACHT_DONKER = "#5d3a24";

/** Eén poot, getekend vanaf de heup recht naar beneden; de galop draait hem om de heup. */
function Poot({ x, voor, ver, fase }: { x: number; voor: boolean; ver: boolean; fase: number }) {
  return (
    <g transform={`translate(${x} 5)`}>
      <g className={voor ? "hs-poot hs-poot-voor" : "hs-poot hs-poot-achter"} style={css({ animationDelay: `${fase}s` })}>
        <path d="M0 0 V17" stroke={ver ? VACHT_DONKER : "#7a4c30"} strokeWidth="4.2" strokeLinecap="round" />
        <path d="M0 15.5 V17.6" stroke="#2b1d16" strokeWidth="4.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Een rendier in galop, naar rechts. Het nulpunt is het midden van het lijf. */
function Rendier({ x, y, neus = false, fase = 0 }: { x: number; y: number; neus?: boolean; fase?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Poot x={-17} voor={false} ver fase={fase - 0.07} />
      <Poot x={17} voor ver fase={fase - 0.07} />
      <ellipse cx="-23.5" cy="-4" rx="4.2" ry="3.2" fill="#f3e6d6" />
      <ellipse cx="0" cy="0" rx="23" ry="10.5" fill={VACHT} />
      <ellipse cx="-2" cy="4.8" rx="15" ry="4.4" fill={VACHT_LICHT} />
      <path d="M11 -7 L25 -26 L34 -20 L21 4 Z" fill={VACHT} />
      <ellipse cx="25" cy="-32" rx="2.6" ry="4.8" transform="rotate(-32 25 -32)" fill={VACHT_DONKER} />
      <ellipse cx="33" cy="-25" rx="9.6" ry="6.2" transform="rotate(14 33 -25)" fill={VACHT} />
      <path
        d="M29 -30 C27 -38 29 -44 34 -48 M29.4 -37 L23 -42 M31 -43.5 L37.5 -43.5"
        stroke="#e0c49a"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="35.4" cy="-27.2" r="1.15" fill="#1b130f" />
      {neus && <circle className="hs-rode-neus" cx="42.6" cy="-22.4" r="8" fill="#ff4b2b" />}
      <circle cx="42.6" cy="-22.4" r="2.9" fill={neus ? "#ff4b2b" : "#2b1d16"} />
      <path d="M13 -10 L22 2.5" stroke="#d52f08" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="21.6" cy="4" r="2.3" fill="#ffc000" />
      <Poot x={-13} voor={false} ver={false} fase={fase} />
      <Poot x={13} voor ver={false} fase={fase} />
    </g>
  );
}

/**
 * De kerstman met slee en drie rendieren. Hij vliegt van links naar rechts onder de wens
 * langs, tussen de bergen en het dorp door, met zijn uitroep achter de slee aan. De vlucht
 * zelf staat in holiday.css. Het rendier met de rode neus zit er niet bij: dat rent beneden
 * tussen de bomen.
 */
const Kerstman = memo(function Kerstman() {
  return (
    <div className="hs-santa" aria-hidden="true">
      <div className="hs-santa-golf">
        <p className="hs-hoho">
          {HOLIDAY_COPY.santa.split(" ").map((woord, i) => (
            <span key={i} style={css({ "--i": i })}>
              {woord}
            </span>
          ))}
        </p>
        <svg className="hs-slee" viewBox="0 0 440 132">
          {/* Zak met cadeaus, achterin */}
          <path d="M36 48 L42 41 L48 48 Z" fill="#2f7d5b" />
          <ellipse cx="42" cy="66" rx="17" ry="20" fill="#2f7d5b" />
          <path d="M34 49 H50" stroke="#ffc000" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="55" y="66" width="13" height="13" rx="1.5" fill="#65c1d6" />
          <rect x="60" y="66" width="3" height="13" fill="#f6f9ff" />

          {/* De kerstman: zwaaiende arm, lijf, hoofd en muts */}
          <g className="hs-zwaai">
            <path d="M78 66 L67 51" stroke="#c9300f" strokeWidth="7" strokeLinecap="round" />
            <circle cx="65.6" cy="48.6" r="3.8" fill="#1f6b4a" />
          </g>
          <path d="M70 90 C68 68 74 57 86 57 C98 57 104 68 102 90 Z" fill="#e63b1c" />
          <rect x="70.4" y="78" width="31.4" height="5" fill="#2b1d16" />
          <rect x="83" y="77.4" width="6.2" height="6.2" rx="1" fill="#ffc000" />
          <circle cx="88" cy="46" r="9" fill="#f2c7a5" />
          <circle cx="85.4" cy="43.6" r="1" fill="#2b1d16" />
          <circle cx="91.6" cy="43.6" r="1" fill="#2b1d16" />
          <path d="M79 45 C78 58 84 65 88 65 C92 65 98 58 97 45 C94 50.5 82 50.5 79 45 Z" fill="#ffffff" />
          <circle cx="88.6" cy="47.4" r="1.7" fill="#e8a58a" />
          <path d="M80 39 C81 25 95 24 96.5 38 Z" fill="#e63b1c" />
          <path d="M83 30 C76 23 67 25 62 32 C70 30 77 32 85 37 Z" fill="#e63b1c" />
          <circle cx="61" cy="32.6" r="3.7" fill="#ffffff" />
          <path d="M79.4 40 Q88 35.4 96.8 40" stroke="#ffffff" strokeWidth="4.6" strokeLinecap="round" fill="none" />

          {/* De slee */}
          <path d="M44 118 V104 M96 118 V104" stroke="#ffc000" strokeWidth="2.6" />
          <path
            d="M12 108 C10 113 13 118 20 118 L112 118 C126 118 132 110 130 100"
            stroke="#ffc000"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M26 104 C14 92 12 66 24 54 C30 72 38 84 54 86 L104 86 C114 86 122 80 128 70 C130 88 122 104 108 104 Z"
            fill="#c6260a"
          />
          <path
            d="M24 54 C30 72 38 84 54 86 L104 86 C114 86 122 80 128 70"
            stroke="#ffc000"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Leidsels, de arm die ze vasthoudt en het span */}
          <path d="M114 62 Q160 80 214 81 L294 69 L374 57" stroke="#f3deb0" strokeWidth="1.3" fill="none" opacity="0.85" />
          <path d="M128 86 L176 85" stroke="#f3deb0" strokeWidth="1.3" opacity="0.85" />
          <path d="M96 67 L112 62.6" stroke="#e63b1c" strokeWidth="7" strokeLinecap="round" />
          <circle cx="114.4" cy="62" r="3.8" fill="#1f6b4a" />
          <Rendier x={196} y={84} fase={-0.12} />
          <Rendier x={276} y={72} fase={-0.3} />
          <Rendier x={356} y={60} fase={0} />
        </svg>
      </div>
    </div>
  );
});

/** Rudolph rent halverwege de achterste rij bomen: de ene helft staat achter hem, de andere voor hem. */
const rudolfGrond = (x: number) => achterHeuvel(x) + 12;
const RUDOLF_TEMPO = 105; // tekeneenheden per seconde
const RUDOLF_RUST = { x: 742, links: false };

/**
 * Rudolph met de rode neus. Hij rent over de heuvel achter het dorp heen en weer en volgt
 * daarbij de glooiing van de grond. Hoe ver hij rent hangt af van het stuk van de tekening
 * dat op dit scherm te zien is: op een telefoon is dat alleen het midden.
 */
function Rudolf({ actief }: { actief: boolean }) {
  const ref = useRef<SVGGElement>(null);

  useEffect(() => {
    const el = ref.current;
    const svg = el?.ownerSVGElement;
    if (!actief || !el || !svg || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Wie minder beweging wil, ziet hem stilstaan tussen de bomen.
      el.style.transform = `translate(${RUDOLF_RUST.x}px, ${r1(rudolfGrond(RUDOLF_RUST.x))}px)`;
      return () => {
        el.style.transform = "";
      };
    }

    let loop: Animation | null = null;
    const start = (wacht: number) => {
      loop?.cancel();
      const vak = svg.getBoundingClientRect();
      const schaal = Math.max(vak.width / 1600, vak.height / 600) || 1;
      const zicht = window.innerWidth / schaal;
      const van = Math.max(-90, 800 - zicht / 2 - 90);
      const tot = Math.min(1690, 800 + zicht / 2 + 90);
      const ren = ((tot - van) / RUDOLF_TEMPO) * 1000;
      const pauzeRechts = 6000;
      const pauzeLinks = 9000;
      const totaal = ren * 2 + pauzeRechts + pauzeLinks;
      const stappen = Math.max(8, Math.round((tot - van) / 40));
      const frames: Keyframe[] = [];
      for (let i = 0; i <= stappen; i++) {
        const x = van + ((tot - van) * i) / stappen;
        frames.push({ offset: ((ren / totaal) * i) / stappen, transform: `translate(${r1(x)}px, ${r1(rudolfGrond(x))}px)` });
      }
      const terug = (ren + pauzeRechts) / totaal;
      for (let i = 0; i <= stappen; i++) {
        const x = tot - ((tot - van) * i) / stappen;
        frames.push({
          offset: terug + ((ren / totaal) * i) / stappen,
          transform: `translate(${r1(x)}px, ${r1(rudolfGrond(x))}px) scale(-1, 1)`,
        });
      }
      frames.push({ offset: 1, transform: `translate(${r1(van)}px, ${r1(rudolfGrond(van))}px) scale(-1, 1)` });
      loop = el.animate(frames, { duration: totaal, delay: wacht, iterations: Infinity, fill: "backwards" });
    };

    start(5000);
    // Alleen opnieuw beginnen als de breedte verandert (een gedraaide telefoon, een versleept
    // venster). Een adresbalk die in- of uitschuift verandert alleen de hoogte.
    let breedte = window.innerWidth;
    let timer = 0;
    const opnieuw = () => {
      if (window.innerWidth === breedte) return;
      breedte = window.innerWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => start(600), 250);
    };
    window.addEventListener("resize", opnieuw);
    return () => {
      window.removeEventListener("resize", opnieuw);
      window.clearTimeout(timer);
      loop?.cancel();
    };
  }, [actief]);

  return (
    <g ref={ref} className="hs-rudolf" aria-hidden="true">
      <g className="hs-rudolf-lijf">
        <g transform="scale(0.8)">
          <Rendier x={0} y={-24} neus />
        </g>
      </g>
    </g>
  );
}

/* ---------- De wereld ---------- */

type Ster = VallendeSter & { id: number };
/** Een naam uit het vuurwerk: waar hij staat, hoe groot, en in welke kleur hij gloeit. */
type Naam = { id: number; naam: string; x: number; y: number; letter: number; kleur: string };

export default function WinterWorld({ actief, vuurwerk = false }: { actief: boolean; vuurwerk?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [aan, setAan] = useState(BEGIN_AAN);
  const [boom, setBoom] = useState({ stand: 0, vonk: 0 });
  const [wiebel, setWiebel] = useState(0);
  const [sterren, setSterren] = useState<Ster[]>([]);
  const [namen, setNamen] = useState<Naam[]>([]);
  const teller = useRef(0);
  const bomen = useMemo(bos, []);
  // Rudolph rent tussen de bomen door: wie hoger op de heuvel staat komt achter hem, de rest ervoor.
  const bomenAchter = useMemo(() => bomen.filter((b) => b.y < rudolfGrond(b.x)), [bomen]);
  const bomenVoor = useMemo(() => bomen.filter((b) => b.y >= rudolfGrond(b.x)), [bomen]);
  const tab = actief ? 0 : -1;

  // Een pijl met een naam is ontploft: de naam verschijnt in het midden van de knal.
  const toonNaam = useCallback((pijl: Vuurpijl) => {
    const { naam, letter } = pijl;
    if (!naam || !letter) return;
    teller.current += 1;
    const id = teller.current;
    setNamen((lijst) => [...lijst, { id, naam, x: pijl.x, y: pijl.y, letter, kleur: pijl.kleur }]);
  }, []);

  // Stopt het vuurwerk (de kaart gaat opnieuw open), dan gaan de namen mee weg.
  useEffect(() => {
    if (!(actief && vuurwerk)) setNamen([]);
  }, [actief, vuurwerk]);

  // Met een plek valt de ster door dat punt (een klik in de lucht), zonder plek ergens in de lucht.
  const schiet = useCallback((plek?: { x: number; y: number }) => {
    teller.current += 1;
    const id = teller.current;
    const ster = maakVallendeSter(window.innerWidth, window.innerHeight, Math.random, plek);
    setSterren((s) => [...s.slice(-7), { id, ...ster }]);
  }, []);

  // De lagen schuiven een klein beetje mee met de muis: wat dichtbij is het meest.
  useEffect(() => {
    const el = ref.current;
    if (!actief || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let doelX = 0;
    let doelY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    const stap = () => {
      x += (doelX - x) * 0.06;
      y += (doelY - y) * 0.06;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(doelX - x) + Math.abs(doelY - y) > 0.001 ? requestAnimationFrame(stap) : 0;
    };
    const beweeg = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      doelX = (e.clientX / window.innerWidth) * 2 - 1;
      doelY = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(stap);
    };
    window.addEventListener("pointermove", beweeg, { passive: true });
    return () => {
      window.removeEventListener("pointermove", beweeg);
      cancelAnimationFrame(raf);
    };
  }, [actief]);

  // Om de paar tellen valt er vanzelf een ster, soms een bui van twee of drie.
  useEffect(() => {
    if (!actief) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let volgende = 0;
    let bui: number[] = [];
    const ronde = () => {
      if (!document.hidden) {
        const aantal = aantalInBui();
        bui = [];
        for (let i = 0; i < aantal; i += 1) {
          bui.push(window.setTimeout(() => schiet(), i * (220 + Math.random() * 260)));
        }
      }
      volgende = window.setTimeout(ronde, pauzeTotVolgende());
    };
    volgende = window.setTimeout(ronde, 1800);
    return () => {
      window.clearTimeout(volgende);
      bui.forEach((t) => window.clearTimeout(t));
    };
  }, [actief, schiet]);

  const schakel = (id: string) => {
    if (actief) setAan((s) => ({ ...s, [id]: !s[id] }));
  };
  const klikBoom = () => {
    if (actief) setBoom((b) => ({ stand: (b.stand + 1) % 3, vonk: b.vonk + 1 }));
  };
  const klikPop = () => {
    if (actief) setWiebel((n) => n + 1);
  };

  const kerkY = dorpGrond(KERK.x) + 3;
  const boomY = dorpGrond(800) + 44;

  return (
    <div className="hs-world" ref={ref}>
      <button
        type="button"
        className="hs-sky"
        tabIndex={-1}
        aria-label={HOLIDAY_COPY.aria.sky}
        onClick={(e) => actief && schiet({ x: e.clientX, y: e.clientY })}
      />
      <Sterren aantal={130} zaad={7} tot={62} />
      <div className="hs-aurora" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <div className="hs-moon" aria-hidden="true" />
      {sterren.map((s) => (
        <span
          key={s.id}
          className="hs-shoot"
          aria-hidden="true"
          style={css({
            left: s.x,
            top: s.y,
            "--hoek": `${r1(s.hoek)}deg`,
            "--weg": `${Math.round(s.weg)}px`,
            "--lengte": `${Math.round(s.lengte)}px`,
            "--dik": `${r1(s.dik)}px`,
            "--duur": `${Math.round(s.duur)}ms`,
          })}
          onAnimationEnd={(e) => {
            // De staart heeft een eigen animatie; alleen het einde van de val telt.
            if (e.animationName !== "hs-shoot") return;
            setSterren((lijst) => lijst.filter((v) => v.id !== s.id));
          }}
        />
      ))}
      <Vuurwerk aan={actief && vuurwerk} namen={HOLIDAY_COPY.team} opNaam={toonNaam} />

      <Bergen />
      <div className="hs-nevel" aria-hidden="true" />
      {/* De namen staan voor de bergen, zodat een lage naam niet achter een bergtop verdwijnt. */}
      <div className="hs-namen" aria-hidden="true">
        {namen.map((n) => (
          <span
            key={n.id}
            className="hs-naam"
            style={{ left: n.x, top: n.y, fontSize: n.letter, "--kleur": n.kleur } as CSSProperties}
            onAnimationEnd={(e) => {
              if (e.animationName !== "hs-naam") return;
              setNamen((lijst) => lijst.filter((v) => v.id !== n.id));
            }}
          >
            {n.naam}
          </span>
        ))}
      </div>
      <Kerstman />

      <svg className="hs-layer hs-l-village" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="hs-heuvel-ver" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.55" stopColor="#b3c4e2" />
            <stop offset="1" stopColor="#8296c0" />
          </linearGradient>
          <radialGradient id="hs-gloed">
            <stop offset="0" stopColor="#ffe58a" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#ffe58a" stopOpacity="0.4" />
            <stop offset="1" stopColor="#ffe58a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hs-heuvel-dorp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.72" stopColor="#dde7f8" />
            <stop offset="1" stopColor="#a9bbdc" />
          </linearGradient>
        </defs>
        <path d={heuvelPad(achterHeuvel)} fill="url(#hs-heuvel-ver)" />
        <g aria-hidden="true">
          {bomenAchter.map((b, i) => (
            <Den key={i} x={r1(b.x)} y={r1(b.y)} h={r1(b.h)} kleur={b.kleur} />
          ))}
        </g>
        <Rudolf actief={actief} />
        <g aria-hidden="true">
          {bomenVoor.map((b, i) => (
            <Den key={i} x={r1(b.x)} y={r1(b.y)} h={r1(b.h)} kleur={b.kleur} />
          ))}
        </g>
        <path d={heuvelPad(dorpGrond)} fill="url(#hs-heuvel-dorp)" />

        {HUIZEN.map((huis) => (
          <g
            key={huis.id}
            className={aan[huis.id] ? "hs-klik hs-aan" : "hs-klik"}
            role="button"
            tabIndex={tab}
            aria-label={HOLIDAY_COPY.aria.house}
            aria-pressed={aan[huis.id]}
            onClick={() => schakel(huis.id)}
            onKeyDown={opToets(() => schakel(huis.id))}
          >
            <HuisVorm huis={huis} y={r1(dorpGrond(huis.x) + 3)} />
          </g>
        ))}
        <g
          className={aan[KERK.id] ? "hs-klik hs-aan" : "hs-klik"}
          role="button"
          tabIndex={tab}
          aria-label={HOLIDAY_COPY.aria.house}
          aria-pressed={aan[KERK.id]}
          onClick={() => schakel(KERK.id)}
          onKeyDown={opToets(() => schakel(KERK.id))}
        >
          <KerkVorm x={KERK.x} y={r1(kerkY)} />
        </g>

        <g
          className="hs-klik"
          role="button"
          tabIndex={tab}
          aria-label={HOLIDAY_COPY.aria.tree}
          onClick={klikBoom}
          onKeyDown={opToets(klikBoom)}
        >
          <Kerstboom x={800} y={r1(boomY)} h={246} stand={boom.stand} vonk={boom.vonk} />
        </g>
      </svg>

      <svg className="hs-layer hs-l-front" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="hs-sneeuw-voor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.8" stopColor="#f4f8ff" />
            <stop offset="1" stopColor="#c9d7ee" />
          </linearGradient>
          <radialGradient id="hs-bal" cx="0.36" cy="0.3" r="0.85">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.68" stopColor="#e6edfa" />
            <stop offset="1" stopColor="#b6c6e4" />
          </radialGradient>
        </defs>
        <g aria-hidden="true">
          <Den x={52} y={548} h={360} kleur="#0f2a3a" />
          <Den x={188} y={540} h={236} kleur="#123245" />
          <Den x={1426} y={538} h={252} kleur="#123245" />
          <Den x={1556} y={550} h={372} kleur="#0f2a3a" />
        </g>
        <path d={heuvelPad(voorGrond)} fill="url(#hs-sneeuw-voor)" />
        <Wegwijzer x={688} y={r1(voorGrond(688) + 6)} />
        <g
          key={wiebel}
          className={wiebel ? "hs-klik hs-pop hs-wiebel" : "hs-klik hs-pop"}
          role="button"
          tabIndex={tab}
          aria-label={HOLIDAY_COPY.aria.snowman}
          onClick={klikPop}
          onKeyDown={opToets(klikPop)}
        >
          <Sneeuwpop x={908} y={r1(voorGrond(908) + 8)} />
        </g>
      </svg>
    </div>
  );
}
