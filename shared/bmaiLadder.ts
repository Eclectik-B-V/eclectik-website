// Bron voor de BMAI-ladder: stappen, prijzen en de workshopgrenzen.
// Client en api/ lezen dit bestand: geen imports uit client/, geen import.meta.env of window.

// Betalen staat in testmodus. Zet pas op true als de live Stripe-sleutels bewust zijn ingesteld.
export const BMAI_BETALEN_LIVE: boolean = false;

export type BmaiStapId = "canvas" | "guide" | "tool" | "workshop" | "facilitated";

export const BMAI_LADDER: readonly { nr: number; id: BmaiStapId; prijsEur: number }[] = [
  { nr: 1, id: "canvas", prijsEur: 0 },
  { nr: 2, id: "guide", prijsEur: 0 },
  { nr: 3, id: "tool", prijsEur: 395 },
  { nr: 4, id: "workshop", prijsEur: 495 },
  { nr: 5, id: "facilitated", prijsEur: 7995 },
];

export function prijsLabel(prijsEur: number): string {
  if (prijsEur === 0) return "Free";
  return `€${prijsEur.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}

export function pilTekst(id: BmaiStapId): string {
  const stap = BMAI_LADDER.find((s) => s.id === id);
  if (!stap) throw new Error(`Onbekende BMAI-stap: ${id}`);
  return `${String(stap.nr).padStart(2, "0")} · ${prijsLabel(stap.prijsEur)}`;
}

export const WORKSHOP_PLEKKEN = { min: 1, max: 10 } as const;
export const WORKSHOP_PRODUCT = "bmai-sessionleader-workshop";
export const WORKSHOP_BEDANKT_PAD = "/workshop/thanks";
export const WORKSHOP_ANNULEER_PAD = "/#start";
