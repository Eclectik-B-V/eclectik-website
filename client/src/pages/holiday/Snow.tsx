import { useEffect, useRef } from "react";

type Vlok = { x: number; y: number; d: number; fase: number; tempo: number };

/**
 * Vallende sneeuw op een canvas over de hele pagina.
 *
 * Eén canvas voor de envelop en voor de winterwereld, zodat de sneeuw gewoon
 * doorvalt terwijl de kaart opengaat. De vlokken hebben een diepte: wat dichtbij
 * is, is groter, helderder en valt sneller. De muis duwt de wind een beetje.
 *
 * Wie in het systeem om minder beweging vraagt krijgt één stil beeld.
 */
export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const stil = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let vlokken: Vlok[] = [];
    let raf = 0;
    let vorige = performance.now();
    let wind = 0;
    let windDoel = 0;

    const nieuweVlok = (overal: boolean): Vlok => ({
      x: Math.random() * w,
      y: overal ? Math.random() * h : -8,
      d: Math.random(),
      fase: Math.random() * Math.PI * 2,
      tempo: 0.4 + Math.random() * 0.9,
    });

    const maat = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Een nieuwe canvasmaat wist de tekeninstellingen, dus de kleur moet hier opnieuw.
      ctx.fillStyle = "#fff";
      const aantal = Math.round(Math.min(230, Math.max(70, (w * h) / 7500)));
      vlokken = Array.from({ length: aantal }, () => nieuweVlok(true));
      if (stil) teken(0);
    };

    const teken = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      wind += (windDoel - wind) * Math.min(1, dt * 1.5);
      const t = performance.now() / 1000;
      for (const v of vlokken) {
        v.y += (20 + v.d * 52) * dt;
        v.x += (Math.sin(t * v.tempo + v.fase) * (6 + v.d * 12) + wind * (0.4 + v.d)) * dt;
        if (v.y > h + 8) Object.assign(v, nieuweVlok(false));
        if (v.x < -10) v.x = w + 10;
        else if (v.x > w + 10) v.x = -10;
        ctx.globalAlpha = 0.3 + v.d * 0.6;
        ctx.beginPath();
        ctx.arc(v.x, v.y, 0.8 + v.d * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const stap = (nu: number) => {
      const dt = Math.min(0.05, (nu - vorige) / 1000);
      vorige = nu;
      teken(dt);
      raf = requestAnimationFrame(stap);
    };

    const start = () => {
      if (stil || raf) return;
      vorige = performance.now();
      raf = requestAnimationFrame(stap);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const zichtbaar = () => (document.hidden ? stop() : start());
    const beweeg = (e: PointerEvent) => {
      windDoel = (e.clientX / Math.max(1, w) - 0.5) * 60;
    };

    const ro = new ResizeObserver(maat);
    ro.observe(canvas);
    maat();
    start();
    document.addEventListener("visibilitychange", zichtbaar);
    window.addEventListener("pointermove", beweeg, { passive: true });

    return () => {
      stop();
      ro.disconnect();
      document.removeEventListener("visibilitychange", zichtbaar);
      window.removeEventListener("pointermove", beweeg);
    };
  }, []);

  return <canvas ref={ref} className="hs-snow" aria-hidden="true" />;
}
