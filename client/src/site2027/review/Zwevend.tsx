// Zwevend vak bij een punt (popup en kaart). Onder 640 px breed een blad onderaan.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { binnenVenster } from "./plaatsing";

const BREEDTE = 340;

function useSmalScherm(): boolean {
  const [smal, setSmal] = useState(() => window.innerWidth < 640);
  useLayoutEffect(() => {
    const bijResize = () => setSmal(window.innerWidth < 640);
    window.addEventListener("resize", bijResize);
    return () => window.removeEventListener("resize", bijResize);
  }, []);
  return smal;
}

export default function Zwevend({
  punt,
  label,
  children,
}: {
  punt: { x: number; y: number };
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const smal = useSmalScherm();
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    if (smal || !ref.current) return;
    const hoogte = ref.current.offsetHeight;
    setPos(
      binnenVenster(
        { x: punt.x + 14, y: punt.y + 14 },
        { breedte: BREEDTE, hoogte },
        { breedte: window.innerWidth, hoogte: window.innerHeight },
      ),
    );
  }, [punt.x, punt.y, smal, children]);

  const stijl = smal
    ? undefined
    : { left: pos?.left ?? 0, top: pos?.top ?? 0, width: BREEDTE, visibility: pos ? ("visible" as const) : ("hidden" as const) };

  return (
    <div
      ref={ref}
      data-review-ui
      role="dialog"
      aria-label={label}
      style={stijl}
      className={
        "fixed z-[1050] max-h-[calc(100vh-24px)] overflow-y-auto bg-white font-brand text-ec-navy shadow-2xl " +
        (smal ? "inset-x-0 bottom-0 rounded-t-2xl p-4" : "rounded-xl border border-ec-line p-4")
      }
    >
      {children}
    </div>
  );
}
