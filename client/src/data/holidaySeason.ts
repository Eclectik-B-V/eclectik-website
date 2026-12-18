/**
 * Config en teksten voor de feestdagenkaart op /holidayseason.
 *
 * Relaties krijgen een mail met een link naar deze pagina. De voornaam staat
 * achter het hekje in de link (/holidayseason#Anna) en komt dus nooit bij de
 * server of in een logboek terecht. Zonder naam toont de kaart een algemene
 * aanhef.
 *
 * Alles wat een bezoeker leest staat hier en niet in de pagina zelf, net als
 * in eventConfirm.ts. Geen em dashes, daar staat een test op.
 */

export const HOLIDAY_PATH = "/holidayseason";

/**
 * De kaart heeft twee varianten, elk met een eigen adres. Alleen het bedankje verschilt:
 *
 * - customers, op /holidayseason: voor klanten, met wie we dit jaar hebben samengewerkt.
 * - relations, op /holidayseason/greetings: voor relaties met wie dat (nog) niet zo is.
 *
 * Het woord in het tweede adres is bewust neutraal: de ontvanger ziet de link, en hoeft er
 * niet aan af te lezen in welke groep hij valt. Het eerste adres is het adres dat al rondging,
 * dus dat blijft de variant voor klanten.
 */
export type HolidayVariant = "customers" | "relations";

export const HOLIDAY_RELATIONS_PATH = `${HOLIDAY_PATH}/greetings`;

/** De routes van de kaart, voor de router van www en die van de testsite. */
export const HOLIDAY_ROUTES: readonly { path: string; variant: HolidayVariant }[] = [
  { path: HOLIDAY_PATH, variant: "customers" },
  { path: HOLIDAY_RELATIONS_PATH, variant: "relations" },
];

/**
 * Of dit pad bij de kaart hoort.
 *
 * Gebruikt in App.tsx om de cookiebanner en de LinkedIn Insight Tag weg te
 * houden. Google Analytics zit in client/index.html en draait voordat deze
 * bundle bestaat, dus daar staat dezelfde voorwaarde nog een keer met de hand
 * geschreven. Wijzig je hier het pad, wijzig het daar ook.
 */
export function isHolidayPath(pathname: string): boolean {
  return pathname === HOLIDAY_PATH || pathname.startsWith(`${HOLIDAY_PATH}/`);
}

const MAX_NAAM = 40;

// Via new RegExp en niet als literal: de u-vlag (nodig voor \p{L}, letters in elk schrift)
// mag van de TypeScript-instelling van dit project niet in een literal staan.
const GEEN_NAAMTEKEN = new RegExp("[^\\p{L}\\p{M}\\s'’.-]", "gu");
const LETTER = new RegExp("\\p{L}", "u");
const BEGIN_NAAMDEEL = new RegExp("(^|[\\s'’-])(\\p{L})", "gu");

/**
 * Haalt de voornaam uit het deel achter het hekje.
 *
 * De naam komt uit een link die iemand kan aanpassen, dus alleen letters,
 * spaties en de leestekens van een naam blijven over. Wie alles in kleine
 * letters of in hoofdletters aanlevert (een samenvoegveld doet dat soms)
 * krijgt een hoofdletter per naamdeel; gemengde schrijfwijzen blijven staan.
 */
export function naamUitHash(hash: string): string | null {
  const ruw = hash.replace(/^#/, "");
  if (!ruw) return null;

  let tekst: string;
  try {
    tekst = decodeURIComponent(ruw.replace(/\+/g, " "));
  } catch {
    return null;
  }

  const schoon = tekst
    .replace(/_/g, " ")
    .replace(GEEN_NAAMTEKEN, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAAM)
    .trim();
  if (!LETTER.test(schoon)) return null;

  const eenKast = schoon === schoon.toLowerCase() || schoon === schoon.toUpperCase();
  if (!eenKast) return schoon;
  return schoon
    .toLowerCase()
    .replace(BEGIN_NAAMDEEL, (_, voor: string, letter: string) => voor + letter.toUpperCase());
}

export const HOLIDAY_COPY = {
  documentTitle: "Season’s greetings from Eclectik",

  /** Op de envelop. */
  envelopeFor: (name: string | null) => (name ? `For ${name}` : "For you"),
  openEnvelope: "Open the envelope",

  /** Op de voorkant van de kaart. */
  cardTitle: "Season’s greetings",
  cardFrom: "From all of us at Eclectik",
  openCard: "Open the card",

  /** In de winterwereld. */
  greeting: (name: string | null) => (name ? `Dear ${name},` : "Season’s greetings,"),
  /**
   * De tekst in twee delen. Eerst staat het bedankje er, dat per variant verschilt:
   * klanten bedanken we voor de samenwerking, relaties voor het vertrouwen en de
   * gesprekken. Na het vuurwerk komt de wens, voor iedereen gelijk: de slotzin van de
   * geschreven kaart voor de contractors. Zie HOLIDAY_VERLOOP voor de tijden.
   */
  thanks: {
    customers: [
      "Thank you so much for your trust, the open conversations and the great collaboration this year.",
      "It has been a delight to work with you.",
    ],
    relations: [
      "Thank you so much for your trust and for the conversations we had this year.",
      "We really appreciate having you in our network.",
    ],
  } satisfies Record<HolidayVariant, readonly string[]>,
  wish: "We wish you and your loved ones a wonderful holiday season & a healthy, prosperous 2027.",
  /** De knop onder het bedankje: wie niet wil wachten steekt het vuurwerk zelf aan. */
  lightFireworks: "Light the fireworks",
  signOff: "From all of us at Eclectik",
  /**
   * De voornamen van het team, in de volgorde waarin ze zijn opgegeven. Ze ontploffen een
   * voor een in het vuurwerk, na de afzender. Wie geen vuurwerk krijgt (minder beweging)
   * ziet ze als regel onder de afzender; voorleessoftware leest die regel altijd voor.
   */
  team: ["Marco", "Yarmilla", "Olivier", "Kirsty", "Ezra", "Paul", "Manish", "Eric", "Stephanie", "Heidi"],

  /** De uitroep die achter de slee van de kerstman aan vliegt. */
  santa: "Ho ho hooo!",

  playHint: "Tap the sky, the tree or a window.",
  replay: "Open again",
  homeLabel: "Eclectik, to the website",

  /** Voor schermlezers: wat een klik in de wereld doet. */
  aria: {
    house: "Turn the lights of this house on or off",
    tree: "Change the lights in the tree",
    snowman: "Say hello to the snowman",
    sky: "Winter night with falling snow. Tap the sky for a shooting star.",
  },
} as const;

/**
 * Het verloop van de tekst in de winterwereld. De aanhef staat er de hele tijd.
 *
 *   dank      het bedankje staat er, met de knop om het vuurwerk aan te steken
 *   vuurwerk  het bedankje is weg, de vuurpijlen stijgen op en ontploffen
 *   wens      de wens staat er, het vuurwerk gaat door
 *   slot      de afzender staat eronder; het vuurwerk gaat daarna nog ruim tien tellen door
 */
export type HolidayDeel = "dank" | "vuurwerk" | "wens" | "slot";

/** Hoe lang elk deel duurt, in milliseconden. */
export const HOLIDAY_VERLOOP = {
  /** De tijd die het bedankje nodig heeft om te verschijnen. */
  inloop: 1000,
  /** Zo lang blijft het bedankje daarna staan. */
  dank: 15000,
  /** Zo lang na het begin van het vuurwerk verschijnt de wens. */
  wens: 2800,
  /** Zo lang na de wens verschijnt de afzender. */
  afzender: 3400,
} as const;

/**
 * Welk deel op welk deel volgt, en na hoeveel tijd. Het slot blijft staan.
 *
 * Elk deel telt vanaf zijn eigen begin. Steekt de bezoeker het vuurwerk zelf
 * eerder aan, dan vervalt alleen de rest van de wachttijd van het bedankje.
 */
export const HOLIDAY_VERVOLG: Record<HolidayDeel, { naar: HolidayDeel; na: number } | null> = {
  dank: { naar: "vuurwerk", na: HOLIDAY_VERLOOP.inloop + HOLIDAY_VERLOOP.dank },
  vuurwerk: { naar: "wens", na: HOLIDAY_VERLOOP.wens },
  wens: { naar: "slot", na: HOLIDAY_VERLOOP.afzender },
  slot: null,
};
