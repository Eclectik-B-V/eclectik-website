/**
 * Config en teksten voor de roundtable in Zürich, 28 januari 2027.
 *
 * Eerst gepland op 1 december 2026 bij Microsoft in The Circle, op 18 november
 * 2026 verplaatst naar PwC's Experience Center.
 *
 * De URL is mee verhuisd naar /events/zurich-2027; /events/zurich-2026 stuurt
 * daar permanent naartoe door, zodat links in uitnodigingen blijven werken.
 * De slug hieronder houdt wel "2026": de sectie in de leads-tab van de
 * BD-applicatie filtert erop, en een nieuwe slug zou inschrijvingen daar
 * laten verdwijnen. Omzetten kan alleen samen met de BD-kant.
 *
 * Een roundtable van Eclectik, PwC en Microsoft. Begon als besloten pagina
 * zonder link en met noindex; sinds 18 november 2026 openbaar: in de sitemap,
 * vindbaar voor zoekmachines en gelinkt vanuit de event-knoppen op de site.
 * "Closed session" in de copy hieronder slaat op off the record praten, niet
 * op wie er mag komen.
 *
 * De teksten komen uit de mailwisseling tussen Rebecca Laun (PwC), Ralf
 * Buechsenschuss (Microsoft) en Manish Goel (Eclectik) van 28 en 29 oktober
 * 2026. De openingsalinea's zijn vrijwel letterlijk overgenomen: ze zijn door
 * drie partijen goedgekeurd en eraan schaven levert alleen discussie op.
 *
 * Geen em dashes, daar staat een test op.
 */

export const ZURICH_EVENT_SLUG = "zurich-2026";

/** 28 januari 2027 14:00 CET, in UTC genoteerd voor de countdown. */
export const ZURICH_START_ISO = "2027-01-28T13:00:00Z";

/**
 * Wie een genodigde heeft uitgenodigd. Gesloten verzameling, want de drie
 * organisatoren moeten hun eigen genodigden kunnen terugvinden. Houd in sync
 * met het enum in api/event-registration-zurich.ts.
 */
export const INVITED_BY = ["Eclectik", "PwC", "Microsoft", "Other"] as const;

export interface AgendaItem {
  time: string;
  title: string;
  /** Leeg voor de praktische blokken, die hebben geen toelichting nodig. */
  body?: string;
  by?: string;
}

/**
 * Overgenomen uit de uitnodiging van de vorige editie van deze reeks, op
 * 25 november 2025 op dezelfde locatie: registratie om 14:00, drie blokken van
 * een half uur met een pauze van een half uur ertussen, dan het rondetafel-
 * gesprek en om 17:00 de borrel.
 *
 * Een eerdere versie hier was mijn eigen verdeling, met een opening van een
 * kwartier en een kortere pauze. Die is vervangen: het format van de reeks
 * weegt zwaarder dan mijn gok, en deelnemers die er eerder bij waren
 * herkennen het.
 */
export const AGENDA: AgendaItem[] = [
  { time: "14:00", title: "Registration", body: "At PwC's Experience Center." },
  {
    time: "14:30",
    title: "What's next?",
    body: "How organisations are preparing for the era of agentic work, drawing on Microsoft's New Future of Work research.",
    by: "Microsoft",
  },
  {
    time: "15:00",
    title: "What's real?",
    body: "Evidence beyond AI usage. How data and analytics reveal the real impact of AI transformation, and where change is needed most.",
    by: "Eclectik",
  },
  { time: "15:30", title: "Break" },
  {
    time: "16:00",
    title: "How do people feel?",
    body: "What PwC's global Hopes and Fears survey says about how employees are experiencing AI and the changing world of work.",
    by: "PwC",
  },
  {
    time: "16:30",
    title: "Roundtable discussion",
    body: "The part that is not on anyone's slides. What you are running into, and what you have stopped doing.",
  },
  { time: "17:00", title: "Apéro" },
];

export interface Speaker {
  name: string;
  /** Leeg als we de functietitel nog niet bevestigd hebben. */
  role?: string;
  org: string;
  /** Moderator of Speaker. Zelfde idee als de tags op de Amsterdam-pagina. */
  tag: string;
  /**
   * Leeg zolang er geen foto is aangeleverd. De kaart valt dan terug op de
   * initialen, want een img naar een pad dat niet bestaat levert een kapot
   * icoon op en dat is erger dan geen foto.
   */
  photo?: string;
}

/**
 * Kirsten Barker modereert, Stefanie, Manish en Roxanne spreken. Volgorde:
 * moderator eerst, daarna de sprekers in de volgorde van het programma.
 *
 * Tot 15 december 2026 stond Ralf Buechsenschuss hier als spreker van
 * Microsoft. Hij kan niet; Stefanie Thommen vervangt hem (Olivier). De tekst
 * van het blok van Microsoft in het programma is daarbij niet veranderd.
 *
 * Rebecca Laun stond hier eerst als dagvoorzitter. Dat was onjuist: zij
 * organiseert maar spreekt niet, gecorrigeerd door Marco op 29 oktober 2026.
 *
 * Van Kirsten zijn twee fotos aangeleverd; hier staat de zakelijke headshot,
 * omdat de andere sprekers die ook hebben en een afwijkende kaart meteen
 * opvalt. Die was 466 bij 406, dus vierkant bijgesneden vanuit het midden.
 * Stefanies titel en organisatie komen van haar LinkedIn-kop ("Sr. Specialist
 * Manager AI Workforce @ Microsoft Switzerland") en niet uit een formele
 * bron; haar foto is door Olivier aangeleverd en verkleind naar 400. Manish
 * schreef zijn eigen titel in zijn handtekening met een typefout in
 * "Insights"; die staat hier goed gespeld, al noemt de uitnodiging van de
 * vorige editie hem zonder "AI".
 */
export const SPEAKERS: Speaker[] = [
  {
    name: "Kirsten Barker",
    // Koppelteken en geen komma, anders wordt het "Director, Leadership,
    // eXperience, Coaching" en valt niet meer te zien waar de functie ophoudt
    // en het vakgebied begint. De hoofdletter in eXperience staat zo in de
    // naam van die PwC-praktijk en is dus geen typefout.
    role: "Director - Leadership, eXperience, Coaching",
    org: "PwC Switzerland",
    tag: "Moderator",
    photo: "/images/events/zurich-2026/kirsten-barker.jpg",
  },
  {
    name: "Stefanie Thommen",
    role: "Sr. Specialist Manager AI Workforce",
    org: "Microsoft Switzerland",
    tag: "Speaker",
    photo: "/images/events/zurich-2026/stefanie-thommen.jpg",
  },
  {
    name: "Manish Goel",
    role: "Senior Advisor, AI Insights & Impact",
    org: "Eclectik",
    tag: "Speaker",
    photo: "/images/events/zurich-2026/manish-goel.jpg",
  },
  {
    name: "Roxanne Lorimer",
    role: "Senior OD and HR Executive",
    org: "PwC Switzerland",
    tag: "Speaker",
    photo: "/images/events/zurich-2026/roxanne-lorimer.jpg",
  },
];

export const TAKEAWAYS = [
  "How Microsoft sees organisations preparing for agentic work, from research rather than from a product roadmap.",
  "A way to tell real impact from reported usage, and to find the groups where AI lands as a burden rather than a help.",
  "What employees across markets say about AI, from PwC's global Hopes and Fears survey.",
  "What your peers are actually running into. Nothing leaves the room, so the examples are the real ones.",
  "A small group of people in the same position who you can call afterwards.",
];

/**
 * De onderzoekslinks uit de uitnodiging, met de echte bestemmingen.
 *
 * In de mail stonden ze omgeschreven door mailbeveiliging, via
 * linkprotect.cudasvc.com en urldefense.com. Die urls verlopen en zien er
 * onbetrouwbaar uit, dus ze mogen hier niet staan.
 */
export const READING = [
  {
    publisher: "Microsoft",
    title: "The New Future of Work Reader",
    href: "https://microsoft.github.io/nfw-reader/",
  },
  {
    publisher: "PwC",
    title: "Global Workforce Hopes and Fears Survey 2026",
    href: "https://www.pwc.ch/en/insights/transformation/global-workforce-hopes-and-fears-survey-2026-switzerland.html",
  },
  {
    publisher: "Wharton",
    title: "2026 AI Adoption Report",
    href: "https://knowledge.wharton.upenn.edu/special-report/2026-ai-adoption-report/",
  },
];

export const ZURICH_COPY = {
  title: "AI and agents are reshaping the workplace",
  deck: "What's next, what's real, and how do people actually feel?",

  dateLine: "Thursday, 28 January 2027",
  timeLine: "14:00 arrival, programme 14:30 to 17:00, apéro afterwards",
  organisers: "A roundtable by Eclectik, PwC and Microsoft",
  venue: "PwC's Experience Center, Birchstrasse 160, 8050 Zürich",
  seats: "Free to attend, in person, limited to around 15 seats.",

  intro: [
    "The question is no longer whether AI and agents will reshape your organisation. It's how fast, and who will lead the way.",
    "Beneath the headlines, many organisations are still asking: is AI creating real value? How is work actually changing? And are our people keeping pace?",
    "AI transformation is as much about people as it is about technology, which puts HR leaders in a unique position to shape what comes next.",
  ],

  closedTitle: "A space for honest conversation",
  closed: [
    "This is a closed session. Nothing is published and nothing is attributed, so we can talk openly about what is working, what is not, and the questions HR leaders are still trying to answer.",
    "You will be in a small group of senior peers who are facing the same decisions. After the programme the conversation continues over an informal apéro.",
  ],

  agendaTitle: "The afternoon",
  takeawaysTitle: "What you'll leave with",
  speakersTitle: "Speakers",
  readingTitle: "Something to read while you wait",
  readingBody:
    "The research the afternoon draws on. Worth a look before you come.",

  formTitle: "Confirm your place",
  formBody:
    "We check role before we confirm a seat, so you will hear from us by email.",
  submit: "Confirm your place",
  sending: "Sending",
  done: "Thank you, we have your registration. You will hear from us by email once your seat is confirmed.",
} as const;
