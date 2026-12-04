// Een teller die omhoog gaat als de opmaak van de pagina kan zijn veranderd.
// De laag staat buiten #root, dus eigen wijzigingen starten hier niets.
import { useEffect, useState } from "react";

export function useHerberekening(): number {
  const [teller, setTeller] = useState(0);

  useEffect(() => {
    const bump = () => setTeller((t) => t + 1);
    let uitstel: number | undefined;
    const bumpUitgesteld = () => {
      window.clearTimeout(uitstel);
      uitstel = window.setTimeout(bump, 100);
    };

    window.addEventListener("resize", bump);
    window.addEventListener("load", bump);

    const root = document.getElementById("root");
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(bump) : null;
    const mo = new MutationObserver(bumpUitgesteld);
    if (root) {
      ro?.observe(root);
      mo.observe(root, { childList: true, subtree: true, characterData: true });
    }

    let weg = false;
    document.fonts?.ready.then(() => {
      if (!weg) bump();
    });

    return () => {
      weg = true;
      window.clearTimeout(uitstel);
      window.removeEventListener("resize", bump);
      window.removeEventListener("load", bump);
      ro?.disconnect();
      mo.disconnect();
    };
  }, []);

  return teller;
}
