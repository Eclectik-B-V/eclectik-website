/**
 * Het vuurwerk in de winterwereld. Hier staat alleen het draaiboek: welke pijl
 * wanneer opstijgt, waar hij ontploft en hoe groot. Vuurwerk.tsx tekent het.
 *
 * Het draaiboek volgt de tekst (zie HOLIDAY_VERLOOP):
 *
 *   opening  drie pijlen in het midden, op de plek waar het bedankje net weg is
 *   midden   vijf pijlen terwijl de wens verschijnt, naast of onder de tekst
 *   slot     drie grote pijlen op het moment dat de afzender verschijnt
 */

export type Vuurpijl = {
  /** Wanneer de pijl vertrekt, in ms na het begin van het vuurwerk. */
  start: number;
  /** Hoe lang hij stijgt voor hij ontploft, in ms. */
  stijg: number;
  /** Waar hij vertrekt (achter de bergen) en waar hij ontploft, in pixels. */
  vanX: number;
  vanY: number;
  x: number;
  y: number;
  /** Hoe ver de vonken komen, in pixels, en hoeveel het er zijn. */
  straal: number;
  vonken: number;
  kleur: string;
  kleur2: string;
  /** bol: gevulde bol. ring: een ring met een kern in de tweede kleur. wilg: gouden slierten die neerhangen. */
  soort: "bol" | "ring" | "wilg";
};

type Toeval = () => number;

const GOUD = "#ffd866";
/** Goud, ijsblauw, warm rood, zeegroen en warm wit: de kleuren van de kaart. */
const KLEUREN = [GOUD, "#8fd8ea", "#ff7a5c", "#5fd0c4", "#fff6dc"];

/** De halve breedte van de tekstkolom plus wat lucht: daarbuiten valt een pijl naast de wens. */
const NAAST_DE_WENS = 380;

export function vuurwerkPlan(breedte: number, hoogte: number, toeval: Toeval = Math.random): Vuurpijl[] {
  const tussen = (a: number, b: number) => a + toeval() * (b - a);
  // Op een telefoon is het vuurwerk kleiner, anders vult één pijl het hele scherm.
  const basis = Math.min(Math.max(54 + (Math.min(breedte, hoogte) - 320) * 0.2, 54), 185);
  // Breed: er is lucht links en rechts van de wens. Laag: een liggende telefoon.
  const breed = breedte >= 1024;
  const laag = hoogte < 480;
  const tint = Math.floor(toeval() * KLEUREN.length) % KLEUREN.length;
  let nummer = 0;

  const pijl = (start: number, x: number, y: number, groot: number, soort: Vuurpijl["soort"]): Vuurpijl => {
    const straal = basis * groot * tussen(0.85, 1.1);
    const k = (tint + nummer * 2) % KLEUREN.length;
    nummer += 1;
    return {
      start,
      stijg: tussen(1000, 1300),
      vanX: Math.min(Math.max(x + tussen(-0.06, 0.06) * breedte, 0), breedte),
      vanY: hoogte * 0.7,
      x,
      y,
      straal,
      vonken: Math.round(Math.min(Math.max(straal * 0.75, 40), 130)),
      kleur: soort === "wilg" ? GOUD : KLEUREN[k],
      kleur2: KLEUREN[(k + 2) % KLEUREN.length],
      soort,
    };
  };

  // Een plek buiten de tekst: op een breed scherm links of rechts ervan, op een staand
  // scherm eronder. Op een liggende telefoon is er geen lucht over en mag het overal.
  const buitenDeTekst = (links: boolean): [number, number] => {
    if (breed) {
      const x = links
        ? tussen(breedte * 0.05, breedte / 2 - NAAST_DE_WENS)
        : tussen(breedte / 2 + NAAST_DE_WENS, breedte * 0.95);
      return [x, hoogte * tussen(0.16, 0.44)];
    }
    const x = breedte * (links ? tussen(0.14, 0.46) : tussen(0.54, 0.86));
    return [x, hoogte * (laag ? tussen(0.2, 0.42) : tussen(0.42, 0.5))];
  };

  const plan: Vuurpijl[] = [];

  // Opening: in het midden, onder de aanhef.
  const opening: [number, number, number, Vuurpijl["soort"]][] = [
    [100, 0.5, 1.2, "bol"],
    [450, 0.3, 1, "ring"],
    [800, 0.7, 1, "bol"],
  ];
  for (const [start, plek, groot, soort] of opening) {
    plan.push(pijl(start, breedte * (plek + tussen(-0.03, 0.03)), hoogte * tussen(0.28, 0.4), groot, soort));
  }

  // Midden: terwijl de wens verschijnt, om en om links en rechts.
  [2000, 2700, 3400, 4100, 4800].forEach((start, i) => {
    const [x, y] = buitenDeTekst(i % 2 === 0);
    plan.push(pijl(start, x, y, 1, i % 2 === 0 ? "ring" : "bol"));
  });

  // Slot: drie grote pijlen als de afzender verschijnt.
  const slot: [number, boolean, Vuurpijl["soort"]][] = [
    [5200, true, "wilg"],
    [5450, false, "bol"],
    [5700, true, "wilg"],
  ];
  for (const [start, links, soort] of slot) {
    const [x, y] = buitenDeTekst(links);
    plan.push(pijl(start, x, y, 1.25, soort));
  }

  return plan;
}
