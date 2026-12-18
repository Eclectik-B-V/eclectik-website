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
   * De wens voor relaties. De slotzin is die van de geschreven kaart voor de
   * contractors; het bedankje ervoor is op relaties toegesneden.
   */
  wish: [
    "Thank you so much for your trust, the open conversations and the great collaboration this year.",
    "It has been a delight to work with you, and we really appreciate it.",
    "We wish you and your loved ones a wonderful holiday season & a healthy, prosperous 2027.",
  ],
  signOff: "From all of us at Eclectik",
  /** Voornamen onder de wens. Leeg zolang de lijst niet is aangeleverd. */
  team: [] as string[],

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
