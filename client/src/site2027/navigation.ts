import { LINKS } from "./links";
import { SITE2027_PAGES } from "./routes";

// Navigatie, knoppen en footervariant per pagina van de testsite, als data.
// Hrefs komen uit LINKS of zijn een #anker op dezelfde pagina.

// "standaard" is de schil van de gedeelde pagina's (Contact, Privacy, About, enzovoort).
export type PageKey = keyof typeof SITE2027_PAGES | "standaard";

export type PillTone = "yellow" | "cyan" | "teal" | "navy" | "orange";

export type NavItem =
  | { kind: "link"; label: string; href: string; current?: "yellow" | "cyan"; strong?: boolean; totZurich?: true }
  // Link naar de pagina Platform Services met een eigen knop voor het uitklapmenu met de
  // platformdiensten, alleen getoond als VOORLOPIG.toonPlatformServices.
  | { kind: "platform"; label: string; href: string; totZurich?: true }
  // Uitklapmenu zonder eigen pagina: de kop is alleen een knop (Company).
  | { kind: "menu"; label: string; links: ReadonlyArray<{ label: string; href: string }>; totZurich?: true };

// `totZurich`: verdwijnt na 28 januari 2027, zie zurich.ts.
export type NavButton = { label: string; href: string; tone: PillTone; totZurich?: true };

export type FooterConfig =
  | { kind: "full" }
  | {
      kind: "short";
      // Links in de footer: koptekst of de ISO-regel, nooit allebei.
      heading?: string;
      iso?: boolean;
      tracks: TrackKey[];
    };

export type PageNavigation = {
  // "dark" is witte tekst over een donkere hero, "cream" is navy tekst op het brown paper van BMAI.
  // "light" staat in de documentflow op wit, voor de gedeelde pagina's zonder hero.
  tone: "dark" | "cream" | "light";
  // Voor de footer: kleur van de achtergrond.
  footerBg: "navy" | "ink";
  // Rond het logo: bij BMAI het gele BMAI-stickertje.
  badge?: string;
  // Dunne lijn onder de navigatie (Prove it).
  line?: boolean;
  items: NavItem[];
  buttons: NavButton[];
  footer: FooterConfig;
};

export type TrackKey = "measureIt" | "steerIt" | "proveIt";

// De drie tracks met het nummer en de kleur van het pilletje.
export const TRACKS: Record<TrackKey, { no: string; label: string; href: string; tone: PillTone }> = {
  measureIt: { no: "01", label: "Measure it", href: LINKS.measureIt, tone: "yellow" },
  steerIt: { no: "02", label: "Steer it", href: LINKS.steerIt, tone: "teal" },
  proveIt: { no: "03", label: "Prove it", href: LINKS.proveIt, tone: "cyan" },
};

const platform: NavItem = { kind: "platform", label: "Platform Services", href: LINKS.platformServices };
const link = (label: string, href: string, extra: Partial<Extract<NavItem, { kind: "link" }>> = {}): NavItem => ({
  kind: "link",
  label,
  href,
  ...extra,
});

// Uitklapmenu Company in de header en de footerkolom Company: dezelfde lijst.
export const COMPANY_LINKS = [
  { label: "About us", href: LINKS.about },
  { label: "Customers", href: LINKS.customers },
  { label: "Sectors", href: LINKS.sectors },
  { label: "Careers", href: LINKS.careers },
  { label: "Contact", href: LINKS.contact },
] as const;

// Items en knoppen van de homepage, ook gebruikt door de gedeelde pagina's.
export const HOOFDNAVIGATIE: NavItem[] = [
  link("Measure it", LINKS.measureIt),
  link("Steer it", LINKS.steerIt),
  link("Prove it", LINKS.proveIt),
  // Op verzoek van Olivier (30 november 2026): BMAI als directe link en Insights uit de balk.
  link("BMAI", LINKS.bmai),
  platform,
  // Op verzoek van Olivier (3 december 2026): Company als uitklapmenu met de links uit de
  // footerkolom Company, Contact daarin en ook als eigen item ernaast.
  { kind: "menu", label: "Company", links: COMPANY_LINKS },
  link("Contact", LINKS.contact),
];

export const HOOFDKNOPPEN: NavButton[] = [
  { label: "Jan 28 Zurich event", href: LINKS.zurichEvent, tone: "cyan", totZurich: true },
  // De scorecard staat op inactief; Olivier koos op 1 december 2026 voor deze knop.
  { label: "Download BMAI", href: LINKS.bmaiPoster, tone: "yellow" },
];

export const NAVIGATION: Record<PageKey, PageNavigation> = {
  home: {
    tone: "dark",
    footerBg: "navy",
    items: HOOFDNAVIGATIE,
    buttons: HOOFDKNOPPEN,
    footer: { kind: "full" },
  },
  measureIt: {
    tone: "dark",
    footerBg: "navy",
    items: [
      link("Measure it", LINKS.measureIt, { current: "yellow" }),
      link("Steer it", LINKS.steerIt),
      link("Prove it", LINKS.proveIt),
      link("BMAI", LINKS.bmai),
      platform,
    ],
    buttons: [{ label: "Download BMAI", href: LINKS.bmaiPoster, tone: "yellow" }],
    footer: { kind: "short", iso: true, tracks: ["steerIt", "proveIt"] },
  },
  bmai: {
    tone: "cream",
    footerBg: "navy",
    badge: "BMAI",
    items: [
      link("Measure it", LINKS.measureIt, { strong: true }),
      link("The canvas", "#model"),
      link("How to start", "#start"),
      link("Who it is for", "#seats"),
      platform,
    ],
    buttons: [{ label: "Get the canvas", href: "#poster", tone: "navy" }],
    footer: { kind: "short", heading: "Canvas on the wall? Next up:", tracks: ["measureIt", "steerIt", "proveIt"] },
  },
  steerIt: {
    tone: "dark",
    footerBg: "ink",
    items: [link("The gap", "#gap"), link("How it works", "#loop"), link("Who it is for", "#who")],
    buttons: [{ label: "Take the Action Gap Scan", href: LINKS.actionGapScan, tone: "orange" }],
    footer: { kind: "short", heading: "Steering? See the other two:", tracks: ["measureIt", "proveIt"] },
  },
  proveIt: {
    tone: "dark",
    footerBg: "navy",
    line: true,
    items: [
      link("Measure it", LINKS.measureIt),
      link("Steer it", LINKS.steerIt),
      link("Prove it", LINKS.proveIt, { current: "cyan" }),
      link("Method", "#method"),
      link("Zurich roundtable", "#zurich", { totZurich: true }),
    ],
    buttons: [{ label: "Download BMAI", href: LINKS.bmaiPoster, tone: "yellow" }],
    footer: { kind: "short", iso: true, tracks: ["measureIt", "steerIt"] },
  },
  standaard: {
    tone: "light",
    footerBg: "navy",
    items: HOOFDNAVIGATIE,
    buttons: HOOFDKNOPPEN,
    footer: { kind: "full" },
  },
};

// Footer van de homepage: kolommen met links. De kop van de kolom Platform Services linkt naar LINKS.platformServices.
export const FOOTER_COLUMNS = {
  tracks: [
    { label: "Measure it", href: LINKS.measureIt },
    { label: "Steer it", href: LINKS.steerIt },
    { label: "Prove it", href: LINKS.proveIt },
  ],
  platform: [
    { label: "Microsoft Viva Glint", href: LINKS.glintSupport },
    { label: "Workvivo Seer", href: LINKS.seerSupport },
  ],
  company: COMPANY_LINKS,
} as const;

// Uitklapmenu Platform Services (header).
export const PLATFORM_LINKS = FOOTER_COLUMNS.platform;
