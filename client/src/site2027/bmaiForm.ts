// Pure delen van het canvasformulier op /bmai: validatie en de body voor het endpoint.

export type PosterVelden = {
  name: string;
  email: string;
  company: string;
  workshop: boolean;
  consentMarketing: boolean;
};

export type BmaiDocument = "poster" | "guide";

// Waar een testinzending vandaan komt: de testhost of het (nog verborgen) BMAI-domein.
export type Testbron = "2027" | "letsbmai";

export type PosterBody = PosterVelden & { site?: Testbron; document?: "guide" };

// Welke testbron hoort bij de plek waar het formulier staat? De testhost geeft "2027".
// Het BMAI-domein geeft "letsbmai" zolang het verborgen is; daarna geen testbron meer,
// zodat de download in het CRM komt. Overal elders (www): geen testbron.
export function posterTestbron(waar: {
  opSite2027: boolean;
  opBmai: boolean;
  bmaiVerborgen: boolean;
}): Testbron | undefined {
  if (waar.opSite2027) return "2027";
  if (waar.opBmai && waar.bmaiVerborgen) return "letsbmai";
  return undefined;
}

// Naam, e-mail en bedrijf zijn verplicht; alleen spaties telt als leeg. De vinkjes zijn optioneel.
export function valideerPosterVelden(v: PosterVelden): boolean {
  return [v.name, v.email, v.company].every((tekst) => tekst.trim().length > 0);
}

// Body voor POST /api/bmai-poster: tekstvelden weggeknipt, vinkjes als booleans.
// Alleen bij een testbron gaat site mee ("2027" op de testhost, "letsbmai" op het verborgen
// BMAI-domein); dan slaat het endpoint de inzending over in het CRM en stuurt alleen een mail.
// Zonder testbron (www) ontbreekt het veld, zodat de download in het CRM komt.
// Alleen voor de gids gaat document "guide" mee; zonder veld geeft het endpoint de poster.
export function bouwPosterBody(v: PosterVelden, testbron: Testbron | undefined, document: BmaiDocument = "poster"): PosterBody {
  const body: PosterBody = {
    name: v.name.trim(),
    email: v.email.trim(),
    company: v.company.trim(),
    workshop: v.workshop === true,
    consentMarketing: v.consentMarketing === true,
  };
  if (testbron) body.site = testbron;
  if (document === "guide") body.document = "guide";
  return body;
}
