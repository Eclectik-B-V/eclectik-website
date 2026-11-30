// Pure delen van het canvasformulier op /bmai: validatie en de body voor het endpoint.

export type PosterVelden = {
  name: string;
  email: string;
  company: string;
  workshop: boolean;
  consentMarketing: boolean;
};

export type PosterBody = PosterVelden & { site: "2027" };

// Naam, e-mail en bedrijf zijn verplicht; alleen spaties telt als leeg. De vinkjes zijn optioneel.
export function valideerPosterVelden(v: PosterVelden): boolean {
  return [v.name, v.email, v.company].every((tekst) => tekst.trim().length > 0);
}

// Body voor POST /api/bmai-poster: tekstvelden weggeknipt, vinkjes als booleans, site altijd "2027".
export function bouwPosterBody(v: PosterVelden): PosterBody {
  return {
    name: v.name.trim(),
    email: v.email.trim(),
    company: v.company.trim(),
    workshop: v.workshop === true,
    consentMarketing: v.consentMarketing === true,
    site: "2027",
  };
}
