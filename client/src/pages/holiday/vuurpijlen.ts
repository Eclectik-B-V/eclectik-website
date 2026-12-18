/**
 * Het vuurwerk in de winterwereld. Hier staat alleen het draaiboek: welke pijl
 * wanneer opstijgt, waar hij ontploft en hoe groot. Vuurwerk.tsx tekent het.
 *
 * Het draaiboek begint met de tekst mee (zie HOLIDAY_VERLOOP) en gaat daarna door:
 *
 *   opening   drie pijlen in het midden, op de plek waar het bedankje net weg is
 *   midden    vijf pijlen terwijl de wens verschijnt, naast of onder de tekst
 *   afzender  drie pijlen kort na elkaar op het moment dat de afzender verschijnt
 *   namen     elke tel één pijl, om en om links en rechts; in het midden van elke knal
 *             verschijnt de naam van een teamlid
 *   slot      zes van de grootste pijlen vlak na elkaar
 *
 * Alles bij elkaar duurt het ruim twintig tellen.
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
  /** De naam die bij de knal in het midden verschijnt, en hoe groot de letters zijn, in pixels. */
  naam?: string;
  letter?: number;
};

type Toeval = () => number;

const GOUD = "#ffd866";
/** Goud, ijsblauw, warm rood, zeegroen en warm wit: de kleuren van de kaart. */
const KLEUREN = [GOUD, "#8fd8ea", "#ff7a5c", "#5fd0c4", "#fff6dc"];

/** De halve breedte van de tekstkolom plus wat lucht: daarbuiten valt een pijl naast de wens. */
const NAAST_DE_WENS = 380;
/** De halve breedte van de tekstkolom zelf. */
const HALVE_TEKST = 340;

/** Hoeveel groter of kleiner een pijl is dan de basismaat. Het slot is altijd het grootst. */
const GROOT_SLOT = 1.35;
const GROOTSTE_VOOR_HET_SLOT = 1.1;

/** De eerste naam vertrekt kort nadat de afzender er staat; daarna elke tel de volgende. */
const EERSTE_NAAM = 6500;
const TUSSEN_NAMEN = 1000;
/** Zonder namen vult het vuurwerk dezelfde tijd met gewone pijlen. */
const MINSTE_PIJLEN = 10;
/** De ruimte die een naam aan weerskanten vrijhoudt, in pixels. */
const NAAM_RAND = 14;

/**
 * Hoe breed een naam ongeveer wordt in het handschrift van de kaart (Caveat, vet). Ruim
 * geschat: gemeten is een letter gemiddeld hooguit 0,45 keer de lettergrootte breed.
 */
const LETTER_BREED = 0.46;
export const naamBreedte = (naam: string, letter: number) => naam.length * letter * LETTER_BREED;

export function vuurwerkPlan(
  breedte: number,
  hoogte: number,
  toeval: Toeval = Math.random,
  namen: readonly string[] = [],
): Vuurpijl[] {
  const tussen = (a: number, b: number) => a + toeval() * (b - a);
  const klem = (waarde: number, laagste: number, hoogste: number) => Math.min(Math.max(waarde, laagste), hoogste);
  // Op een telefoon is het vuurwerk kleiner, anders vult één pijl het hele scherm.
  const basis = klem(68 + (Math.min(breedte, hoogte) - 320) * 0.25, 68, 230);
  // Breed: er is lucht links en rechts van de wens. Laag: een liggende telefoon.
  const breed = breedte >= 1024;
  const laag = hoogte < 480;
  const tint = Math.floor(toeval() * KLEUREN.length) % KLEUREN.length;
  let nummer = 0;

  // De speling is klein genoeg om het slot altijd groter te houden dan wat ervoor kwam.
  const maat = (groot: number) => basis * groot * tussen(0.92, 1.08);

  const pijl = (
    start: number,
    x: number,
    y: number,
    straal: number,
    soort: Vuurpijl["soort"],
    naam?: { naam: string; letter: number },
  ): Vuurpijl => {
    // Een grote knal zakt wat, zodat de bovenkant niet buiten beeld valt.
    const top = Math.min(straal * 0.75, hoogte * 0.34);
    const k = (tint + nummer * 2) % KLEUREN.length;
    nummer += 1;
    return {
      start,
      stijg: tussen(1000, 1300),
      vanX: klem(x + tussen(-0.06, 0.06) * breedte, 0, breedte),
      vanY: hoogte * 0.7,
      x,
      y: Math.max(y, top),
      straal,
      vonken: Math.round(klem(straal * 0.7, 40, 160)),
      kleur: soort === "wilg" ? GOUD : KLEUREN[k],
      kleur2: KLEUREN[(k + 2) % KLEUREN.length],
      soort,
      ...naam,
    };
  };

  // Breed scherm: de afstand tot de zijrand van een knal naast de tekst. Hoe breder het
  // scherm, hoe verder de knal van de tekst af mag, en niet zo dicht bij de rand dat de
  // helft buiten beeld valt.
  const zijkant = () => {
    const vanHetMidden = Math.max(NAAST_DE_WENS, Math.min(breedte * 0.3, HALVE_TEKST + basis * 0.6));
    const binnen = breedte / 2 - vanHetMidden;
    const buiten = Math.min(Math.max(breedte * 0.05, basis * 0.55), binnen - 10);
    return tussen(buiten, binnen);
  };

  // Een plek buiten de tekst: op een breed scherm links of rechts ervan, op een staand
  // scherm eronder. Op een liggende telefoon is er geen lucht over en mag het overal.
  const buitenDeTekst = (links: boolean): [number, number] => {
    if (breed) return [links ? zijkant() : breedte - zijkant(), hoogte * tussen(0.16, 0.44)];
    const x = breedte * (links ? tussen(0.2, 0.44) : tussen(0.56, 0.8));
    return [x, hoogte * (laag ? tussen(0.2, 0.42) : tussen(0.42, 0.5))];
  };

  // Waar een naam past. Op een breed scherm naast de tekst, op een smal scherm in de strook
  // lucht tussen de tekst en de bergen, links of rechts van het midden. De letters zijn zo
  // groot als de knal toelaat, en nooit zo groot dat de naam buiten zijn strook valt.
  const naamPlek = (links: boolean, naam: string, straal: number) => {
    const strook = breed ? breedte / 2 - HALVE_TEKST : breedte / 2;
    const past = (strook - 2 * NAAM_RAND) / (naam.length * LETTER_BREED);
    // Op een telefoon is de knal klein; de naam blijft daar minstens 30 pixels, als hij past.
    const letter = klem(Math.min(Math.max(straal * 0.3, 30), past), 20, 72);
    const half = naamBreedte(naam, letter) / 2;
    const gok = breed ? zijkant() : breedte * tussen(0.2, 0.44);
    const vanDeRand = klem(gok, half + NAAM_RAND, strook - NAAM_RAND - half);
    let y = hoogte * tussen(0.2, 0.42);
    if (!breed) y = hoogte * (laag ? tussen(0.36, 0.4) : tussen(0.41, 0.45));
    return { x: links ? vanDeRand : breedte - vanDeRand, y, letter };
  };

  const plan: Vuurpijl[] = [];

  // Opening: in het midden, onder de aanhef.
  const opening: [number, number, number, Vuurpijl["soort"]][] = [
    [100, 0.5, 1.1, "bol"],
    [450, 0.3, 1, "ring"],
    [800, 0.7, 1, "bol"],
  ];
  for (const [start, plek, groot, soort] of opening) {
    plan.push(pijl(start, breedte * (plek + tussen(-0.03, 0.03)), hoogte * tussen(0.28, 0.4), maat(groot), soort));
  }

  // Midden: terwijl de wens verschijnt, om en om links en rechts.
  [2000, 2700, 3400, 4100, 4800].forEach((start, i) => {
    const [x, y] = buitenDeTekst(i % 2 === 0);
    plan.push(pijl(start, x, y, maat(1), i % 2 === 0 ? "ring" : "bol"));
  });

  // Afzender: drie pijlen kort na elkaar als de afzender verschijnt.
  const afzender: [number, boolean, Vuurpijl["soort"]][] = [
    [5200, true, "wilg"],
    [5450, false, "bol"],
    [5700, true, "wilg"],
  ];
  for (const [start, links, soort] of afzender) {
    const [x, y] = buitenDeTekst(links);
    plan.push(pijl(start, x, y, maat(GROOTSTE_VOOR_HET_SLOT), soort));
  }

  // Namen: de tekst staat er, het vuurwerk gaat door. Elke tel één pijl, om en om links en
  // rechts, en in het midden van de knal de naam van een teamlid. Een naam staat er twee
  // tellen, dus aan dezelfde kant is de vorige weg voor de volgende komt.
  const aantal = Math.max(namen.length, MINSTE_PIJLEN);
  for (let i = 0; i < aantal; i += 1) {
    const start = EERSTE_NAAM + i * TUSSEN_NAMEN;
    const links = i % 2 === 0;
    const straal = maat(GROOTSTE_VOOR_HET_SLOT);
    const soort = i % 2 === 0 ? "bol" : "ring";
    const naam = namen[i];
    if (naam) {
      const plek = naamPlek(links, naam, straal);
      plan.push(pijl(start, plek.x, plek.y, straal, soort, { naam, letter: plek.letter }));
    } else {
      const [x, y] = buitenDeTekst(links);
      plan.push(pijl(start, x, y, straal, soort));
    }
  }

  // Slot: na een korte adempauze zes van de grootste pijlen vlak na elkaar.
  const slotStart = EERSTE_NAAM + aantal * TUSSEN_NAMEN + 400;
  const slot: [boolean, Vuurpijl["soort"]][] = [
    [true, "wilg"],
    [false, "bol"],
    [true, "ring"],
    [false, "wilg"],
    [true, "bol"],
    [false, "wilg"],
  ];
  slot.forEach(([links, soort], i) => {
    const [x, y] = buitenDeTekst(links);
    plan.push(pijl(slotStart + i * 200, x, y, maat(GROOT_SLOT), soort));
  });

  return plan;
}
