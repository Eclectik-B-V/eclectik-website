// Oude paden die op de nieuwe site zijn samengevoegd of vervallen.
// Op de testhost staan ze als 301 in vercel.json; op de overstapdag worden ze hostvrij voor www.
export type Doorverwijzing = { van: string; naar: string };

export const OVERSTAP_REDIRECTS: readonly Doorverwijzing[] = [
  { van: "/scorecard", naar: "/" },
  { van: "/benchmark", naar: "/prove-it" },
  { van: "/hrtechservices", naar: "/platform-services" },
  { van: "/consulting", naar: "/prove-it" },
  { van: "/proof-of-value", naar: "/prove-it" },
  { van: "/proof-of-change", naar: "/prove-it" },
  { van: "/insights", naar: "/" },
  { van: "/events/amsterdam-2026", naar: "/steer-it" },
  { van: "/e/:pad*", naar: "/" },
  { van: "/s/:pad*", naar: "/" },
];
