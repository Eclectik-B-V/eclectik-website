// Houdt een zwevend vak binnen het venster, met marge aan alle kanten.
export function binnenVenster(
  punt: { x: number; y: number },
  box: { breedte: number; hoogte: number },
  venster: { breedte: number; hoogte: number },
  marge = 12,
): { left: number; top: number } {
  const klem = (waarde: number, grootte: number, ruimte: number) =>
    Math.max(marge, Math.min(waarde, ruimte - grootte - marge));
  return {
    left: klem(punt.x, box.breedte, venster.breedte),
    top: klem(punt.y, box.hoogte, venster.hoogte),
  };
}
