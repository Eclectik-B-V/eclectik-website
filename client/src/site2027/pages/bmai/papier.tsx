// Bouwstenen van het brown-paperuiterlijk van BMAI (Olivier, 9 december 2026): de pagina is
// een vel brown paper uit een werksessie, de accenten zijn post-its. De klassen bmai-kraft,
// bmai-postit, bmai-vel en bmai-tape staan in index.css.

// Het vel zelf, met navy als stiftkleur. Rood haalt op dit bruin te weinig contrast.
export const KRAFT = "bmai-kraft text-ec-navy";

// Stippellijn tussen twee delen van het vel, zoals je die met een stift op brown paper trekt.
export const STIPPEL = "border-t-2 border-dashed border-ec-navy/55";

// De vijf notitiekleuren van de workshopapp, zodat pagina en app dezelfde post-its tonen.
export const POSTIT = {
  geel: "bg-ec-yellow",
  blauw: "bg-ec-sky",
  lila: "bg-[#c9d4ff]",
  zalm: "bg-[#f9b8a8]",
  mint: "bg-[#a8ddd6]",
} as const;

// Zachte schaduw onder een knop of kaart die op het papier ligt.
export const SCHADUW = "shadow-[0_14px_18px_-12px_rgba(60,36,8,0.75)]";

// Een reep schilderstape. De ouder moet "relative" zijn; plaats en draaiing komen uit className.
export function Tape({ className }: { className: string }) {
  return <span aria-hidden="true" className={`bmai-tape ${className}`} />;
}
