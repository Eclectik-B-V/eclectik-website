/**
 * Vallende sterren in de winterwereld. Hier staat alleen het rekenwerk: waar een
 * ster valt, onder welke hoek, hoe ver en hoe lang. WinterWorld tekent ze en
 * bepaalt wanneer de volgende komt.
 */

export type VallendeSter = {
  /** Het punt waar de ster doorheen valt, in pixels vanaf linksboven. */
  x: number;
  y: number;
  /** Draaiing in graden: onder de 90 valt hij naar rechts, daarboven naar links. */
  hoek: number;
  /** Lengte van de baan en van de staart, in pixels. */
  weg: number;
  lengte: number;
  /** Dikte van de staart in pixels; de kop is twee keer zo dik. */
  dik: number;
  /** Duur van de val in milliseconden. */
  duur: number;
};

type Toeval = () => number;

/** Vanaf deze breedte staat de wens als een kolom in het midden, met lucht ernaast. */
const BREED_SCHERM = 900;

export function maakVallendeSter(
  breedte: number,
  hoogte: number,
  toeval: Toeval = Math.random,
  plek?: { x: number; y: number },
): VallendeSter {
  const naarLinks = toeval() < 0.35;
  const helling = 18 + toeval() * 20;
  // Op een telefoon is de baan korter, anders is de ster het scherm al uit voor je hem ziet.
  const basis = Math.min(Math.max(breedte * 0.3, 200), 460);
  const weg = basis * (0.8 + toeval() * 0.5);
  const lengte = weg * (0.3 + toeval() * 0.2);
  const dik = 1.5 + toeval() * 1.5;
  const duur = 800 + toeval() * 700;
  const vorm = { hoek: naarLinks ? 180 - helling : helling, weg, lengte, dik, duur };
  if (plek) return { x: plek.x, y: plek.y, ...vorm };

  // Op een breed scherm vallen de meeste sterren links of rechts van de wens,
  // zodat ze niet steeds achter de tekst langs gaan.
  const r = toeval();
  const opzij = breedte >= BREED_SCHERM && toeval() < 0.6;
  const deel = opzij ? (r < 0.5 ? 0.04 + r * 2 * 0.22 : 0.74 + (r - 0.5) * 2 * 0.22) : 0.06 + r * 0.88;
  return { x: breedte * deel, y: hoogte * (0.05 + toeval() * 0.31), ...vorm };
}

/** Tijd tot de volgende ster of bui, in milliseconden. */
export function pauzeTotVolgende(toeval: Toeval = Math.random): number {
  return 3000 + toeval() * 4000;
}

/** Meestal valt er één ster, soms twee of drie kort na elkaar. */
export function aantalInBui(toeval: Toeval = Math.random): number {
  const r = toeval();
  if (r < 0.72) return 1;
  return r < 0.92 ? 2 : 3;
}
