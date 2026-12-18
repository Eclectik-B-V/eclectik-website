import { useEffect, useRef } from "react";
import { vuurwerkPlan } from "./vuurpijlen";
import type { Vuurpijl } from "./vuurpijlen";

type Vonk = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  leeftijd: number;
  duur: number;
  kleur: string;
  dik: number;
  /** Hoe snel de vonk afremt en hoe hard hij zakt. */
  rem: number;
  zak: number;
  fase: number;
};

type Flits = { x: number; y: number; straal: number; leeftijd: number; rgb: string };

const FLITS_DUUR = 0.4;
/** Hoe lang de streep achter een vonk is, in seconden van zijn eigen snelheid. */
const STREEP = 0.045;

/** Eén vaste lege lijst, zodat het vuurwerk niet opnieuw begint als er geen namen zijn. */
const GEEN_NAMEN: readonly string[] = [];

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
};

/**
 * Het vuurwerk: pijlen die van achter de bergen opstijgen en in de lucht ontploffen.
 *
 * Eén canvas over de hele winterwereld, achter de bergen. Zodra `aan` waar wordt
 * loopt het draaiboek uit vuurpijlen.ts één keer af; daarna is het canvas weer
 * leeg en staat de lus stil. Elk beeld wordt opnieuw getekend, zodat er geen
 * waas van oude vonken in de lucht blijft hangen.
 *
 * Draagt een pijl een naam, dan blijft het midden van de knal vrij en meldt het vuurwerk
 * de knal met `opNaam`: de winterwereld zet de naam er dan in.
 *
 * Wie in het systeem om minder beweging vraagt krijgt geen vuurwerk.
 */
export default function Vuurwerk({
  aan,
  namen = GEEN_NAMEN,
  opNaam,
}: {
  aan: boolean;
  namen?: readonly string[];
  opNaam?: (pijl: Vuurpijl) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!aan || !canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";

    const wacht: Vuurpijl[] = vuurwerkPlan(w, h, Math.random, namen);
    let lucht: (Vuurpijl & { fase: number })[] = [];
    let vonken: Vonk[] = [];
    let flitsen: Flits[] = [];
    let tijd = 0;
    let vorige = performance.now();
    let raf = 0;

    const knal = (p: Vuurpijl) => {
      flitsen.push({ x: p.x, y: p.y, straal: p.straal * 1.6, leeftijd: 0, rgb: rgb(p.kleur) });
      const wilg = p.soort === "wilg";
      // Met een naam erin blijft het midden van de knal leeg, zodat de naam leesbaar is.
      const open = Boolean(p.naam);
      const rem = wilg ? 1.5 : 2.2;
      // Een grote knal krijgt iets dikkere vonken, anders oogt hij ijl.
      const schaal = Math.min(Math.max(p.straal / 180, 1), 1.35);
      // Met deze beginsnelheid komt een vonk door het afremmen ongeveer op de straal uit.
      const vaart = p.straal * rem;
      for (let i = 0; i < p.vonken; i += 1) {
        const hoek = Math.random() * Math.PI * 2;
        const kern = p.soort === "ring" && !open && i % 10 >= 7;
        let deel: number;
        if (p.soort === "ring") deel = kern ? 0.15 + Math.random() * 0.3 : 0.92 + Math.random() * 0.08;
        else if (wilg) deel = 0.45 + Math.random() * 0.55;
        else deel = open ? 0.6 + 0.4 * Math.sqrt(Math.random()) : 0.25 + 0.75 * Math.sqrt(Math.random());
        const wit = !wilg && !kern && Math.random() < 0.12;
        vonken.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(hoek) * vaart * deel,
          vy: Math.sin(hoek) * vaart * deel,
          leeftijd: 0,
          duur: wilg ? 1.9 + Math.random() * 0.7 : 1.15 + Math.random() * 0.55,
          kleur: wit ? "#ffffff" : kern ? p.kleur2 : p.kleur,
          dik: (wilg ? 1.4 : 1.5 + Math.random() * 0.8) * schaal,
          rem,
          // Hoe groter de knal, hoe harder de vonken zakken: zo houdt hij zijn vorm.
          zak: wilg ? Math.max(110, p.straal * 0.5) : Math.max(55, p.straal * 0.25),
          fase: Math.random() * Math.PI * 2,
        });
      }
      if (p.naam) opNaam?.(p);
    };

    // Waar een pijl op zijn weg naar boven is: snel weg, traag aan de top, met een lichte slinger.
    const plek = (p: Vuurpijl & { fase: number }, t: number) => {
      const k = 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 2.4;
      return {
        x: p.vanX + (p.x - p.vanX) * k + Math.sin(t * 9 + p.fase) * 2 * (1 - k),
        y: p.vanY + (p.y - p.vanY) * k,
      };
    };

    const streep = (x0: number, y0: number, x1: number, y1: number, kleur: string, dik: number, sterkte: number) => {
      ctx.strokeStyle = kleur;
      // Eerst een brede, zwakke gloed, dan de heldere kern.
      ctx.globalAlpha = sterkte * 0.18;
      ctx.lineWidth = dik * 3.2;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.globalAlpha = sterkte;
      ctx.lineWidth = dik;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };

    const stap = (nu: number) => {
      const verstreken = nu - vorige;
      vorige = nu;
      // Het draaiboek loopt op de echte klok, zodat het vuurwerk ook op een traag apparaat
      // gelijk blijft lopen met de tekst. Alleen na een lange stilte (het tabblad stond op de
      // achtergrond) telt de tussentijd niet mee: dan gaat het verder waar het was.
      tijd += verstreken > 250 ? 16 : verstreken;
      // De vonken bewegen met kleine stappen, anders schieten ze na een hapering door.
      const dt = Math.min(0.05, verstreken / 1000);
      ctx.clearRect(0, 0, w, h);

      while (wacht.length > 0 && wacht[0].start <= tijd) {
        lucht.push({ ...(wacht.shift() as Vuurpijl), fase: Math.random() * Math.PI * 2 });
      }

      lucht = lucht.filter((p) => {
        const t = (tijd - p.start) / p.stijg;
        if (t >= 1) {
          knal(p);
          return false;
        }
        const kop = plek(p, t);
        const staart = plek(p, t - 0.07);
        streep(staart.x, staart.y, kop.x, kop.y, "#fff1c9", 2.2, 0.95);
        // Een paar gensters die achter de pijl aan naar beneden dwarrelen.
        if (Math.random() < 0.6) {
          vonken.push({
            x: kop.x,
            y: kop.y,
            vx: (Math.random() - 0.5) * 24,
            vy: 30 + Math.random() * 40,
            leeftijd: 0,
            duur: 0.3 + Math.random() * 0.25,
            kleur: "#ffe9a8",
            dik: 1,
            rem: 1,
            zak: 60,
            fase: 0,
          });
        }
        return true;
      });

      flitsen = flitsen.filter((f) => {
        f.leeftijd += dt;
        const t = f.leeftijd / FLITS_DUUR;
        if (t >= 1) return false;
        const kracht = (1 - t) ** 2;
        const gloed = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.straal);
        gloed.addColorStop(0, `rgba(${f.rgb},${(0.5 * kracht).toFixed(3)})`);
        gloed.addColorStop(1, `rgba(${f.rgb},0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = gloed;
        ctx.fillRect(f.x - f.straal, f.y - f.straal, f.straal * 2, f.straal * 2);
        return true;
      });

      vonken = vonken.filter((v) => {
        v.leeftijd += dt;
        const t = v.leeftijd / v.duur;
        if (t >= 1) return false;
        const afname = Math.exp(-v.rem * dt);
        v.vx *= afname;
        v.vy = v.vy * afname + v.zak * dt;
        v.x += v.vx * dt;
        v.y += v.vy * dt;
        let sterkte = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
        // Tegen het einde gaan de vonken flonkeren.
        if (t > 0.5) sterkte *= 0.55 + 0.45 * Math.sin(v.leeftijd * 38 + v.fase);
        streep(v.x - v.vx * STREEP, v.y - v.vy * STREEP, v.x, v.y, v.kleur, v.dik, Math.max(0, sterkte));
        return true;
      });

      const klaar = wacht.length === 0 && lucht.length === 0 && vonken.length === 0 && flitsen.length === 0;
      if (klaar) {
        ctx.clearRect(0, 0, w, h);
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(stap);
    };

    raf = requestAnimationFrame(stap);
    return () => {
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, w, h);
    };
  }, [aan, namen, opNaam]);

  return <canvas ref={ref} className="hs-vuurwerk" aria-hidden="true" />;
}
