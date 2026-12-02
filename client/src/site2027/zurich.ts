// Na de roundtable in Zürich op 28 januari 2027 mag niets op de site er nog naar
// verwijzen, zonder dat iemand hoeft te deployen. Alles wat naar Zürich wijst, wordt
// bij het renderen tegen deze datum gecontroleerd.

const EINDE_ZURICH = new Date("2027-01-29T00:00:00+01:00");

export function zurichVoorbij(nu: Date): boolean {
  return nu.getTime() >= EINDE_ZURICH.getTime();
}

// Laat items met `totZurich` vallen zodra Zürich voorbij is.
export function zichtbaar<T extends { totZurich?: true }>(lijst: readonly T[], nu: Date): T[] {
  return zurichVoorbij(nu) ? lijst.filter((i) => !i.totZurich) : [...lijst];
}
