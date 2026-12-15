import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BMAI_BETALEN_LIVE } from "@shared/bmaiLadder";
import { trackCTAClick } from "@/lib/tracking";
import { TESTREGEL, vraagCheckoutUrl } from "../../bmaiCheckout";

// De knop van stap 4: haalt een Stripe Checkout-url op en gaat er dan naartoe.
export function BoekKnop({ className, tekstKleur }: { className: string; tekstKleur: string }) {
  const [bezig, setBezig] = useState(false);

  // Terug van Stripe met de terugknop kan de browser de pagina uit de back/forward-cache halen,
  // met bezig nog op true. Dan moet de knop weer werken.
  useEffect(() => {
    const naTerugkeer = (event: PageTransitionEvent) => {
      if (event.persisted) setBezig(false);
    };
    window.addEventListener("pageshow", naTerugkeer);
    return () => window.removeEventListener("pageshow", naTerugkeer);
  }, []);

  async function boek() {
    trackCTAClick("Book your seat", "bmai");
    setBezig(true);
    try {
      const url = await vraagCheckoutUrl();
      window.location.assign(url);
    } catch (fout) {
      console.error("[bmai-checkout]", fout);
      setBezig(false);
      toast.error("Booking is not available right now. Please email us at info@eclectik.co.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={boek}
        disabled={bezig}
        className={`${className} cursor-pointer border-0 disabled:cursor-wait disabled:opacity-60`}
      >
        Book your seat
      </button>
      {!BMAI_BETALEN_LIVE && <p className={`mb-0 mt-2 text-xs ${tekstKleur}`}>{TESTREGEL}</p>}
    </div>
  );
}
