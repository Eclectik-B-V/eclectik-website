import { BMAI_ORIGIN } from "./host";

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

// Doorverwijzingen van de Eclectik-site naar het eigen BMAI-domein. Ze staan als tijdelijke
// redirects (302) in vercel.json, per testhost, omdat BMAI_OP_EIGEN_DOMEIN aan staat.
export const BMAI_DOMEIN_REDIRECTS: readonly Doorverwijzing[] = [
  { van: "/bmai", naar: `${BMAI_ORIGIN}/` },
  { van: "/bmai/workshop-guide", naar: `${BMAI_ORIGIN}/workshop-guide` },
];
