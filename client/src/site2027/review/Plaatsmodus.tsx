// Plaatsmodus: kader om het element onder de muis, banner, en een klik die de pagina niet bereikt.
import { useEffect, useState } from "react";
import { kiesDoel } from "./plek";

export default function Plaatsmodus({
  kleur,
  onKies,
  onStop,
}: {
  kleur: string;
  onKies: (doel: Element, klik: { clientX: number; clientY: number }) => void;
  onStop: () => void;
}) {
  const [kader, setKader] = useState<DOMRect | null>(null);

  useEffect(() => {
    const bijMuis = (e: MouseEvent) => {
      const doel = e.target instanceof Element ? kiesDoel(e.target) : null;
      setKader(doel ? doel.getBoundingClientRect() : null);
    };
    // Capture: React hangt zijn handlers aan #root, dus dit komt eerder en houdt paginaknoppen en links tegen.
    const bijKlik = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || e.target.closest("[data-review-ui]")) return;
      e.preventDefault();
      e.stopPropagation();
      const doel = kiesDoel(e.target);
      if (doel) onKies(doel, e);
    };
    const bijToets = (e: KeyboardEvent) => {
      if (e.key === "Escape") onStop();
    };
    const wisKader = () => setKader(null);
    document.addEventListener("mousemove", bijMuis);
    document.addEventListener("click", bijKlik, true);
    document.addEventListener("keydown", bijToets);
    window.addEventListener("scroll", wisKader, true);
    return () => {
      document.removeEventListener("mousemove", bijMuis);
      document.removeEventListener("click", bijKlik, true);
      document.removeEventListener("keydown", bijToets);
      window.removeEventListener("scroll", wisKader, true);
    };
  }, [onKies, onStop]);

  return (
    <>
      <style data-review-ui>
        {"html, html * { cursor: crosshair !important; } [data-review-ui], [data-review-ui] * { cursor: auto !important; }"}
      </style>
      <div
        data-review-ui
        className="fixed left-1/2 top-4 z-[1000] flex max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-3 rounded-full bg-ec-navy px-4 py-2 font-brand text-sm text-white shadow-lg"
      >
        <span>Klik op de plek waar je iets wilt opmerken. Esc om te stoppen.</span>
        <button type="button" onClick={onStop} className="rounded-full bg-white px-3 py-1 font-semibold text-ec-navy">
          Stoppen
        </button>
      </div>
      {kader && (
        <div
          data-review-ui
          className="pointer-events-none fixed z-[950]"
          style={{
            left: kader.left,
            top: kader.top,
            width: kader.width,
            height: kader.height,
            border: `2px solid ${kleur}`,
          }}
        />
      )}
    </>
  );
}
