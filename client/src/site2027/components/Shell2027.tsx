import { useEffect, type ReactNode } from "react";
import type { PageKey } from "../navigation";
import Footer2027 from "./Footer2027";
import Header2027 from "./Header2027";

// Schil van elke pagina van de testsite: header over de hero, main en footer.
export default function Shell2027({ page, children }: { page: PageKey; children: ReactNode }) {
  // Een link als "/bmai#poster" vanaf een andere pagina: wouter verandert alleen
  // het pad en ScrollToTop in App zet de pagina bovenaan. Daarom scrollen we
  // daarna zelf naar het anker; de timeout laat ScrollToTop eerst lopen. Geen
  // requestAnimationFrame: die wacht in een tab op de achtergrond. De schil wordt
  // per pagina opnieuw gemonteerd, dus dit draait bij elke paginawissel.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative font-brand text-ec-navy">
      {/* Extra lettertypen alleen voor de testsite, React 19 hoist deze link naar de head */}
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Figtree:wght@900&family=Caveat:wght@600;700&display=swap"
      />
      <Header2027 page={page} />
      <main>{children}</main>
      <Footer2027 page={page} />
    </div>
  );
}
