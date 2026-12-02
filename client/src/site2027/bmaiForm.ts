// Pure delen van het canvasformulier op /bmai: validatie en de body voor het endpoint.

export type PosterVelden = {
  name: string;
  email: string;
  company: string;
  workshop: boolean;
  consentMarketing: boolean;
};

export type PosterBody = PosterVelden & { site?: "2027" };

// Naam, e-mail en bedrijf zijn verplicht; alleen spaties telt als leeg. De vinkjes zijn optioneel.
export function valideerPosterVelden(v: PosterVelden): boolean {
  return [v.name, v.email, v.company].every((tekst) => tekst.trim().length > 0);
}

// Body voor POST /api/bmai-poster: tekstvelden weggeknipt, vinkjes als booleans.
// Alleen op de testhost gaat site "2027" mee (dan slaat het endpoint de inzending over in het CRM);
// op www ontbreekt het veld, zodat de download in het CRM komt.
export function bouwPosterBody(v: PosterVelden, opTesthost: boolean): PosterBody {
  const body: PosterBody = {
    name: v.name.trim(),
    email: v.email.trim(),
    company: v.company.trim(),
    workshop: v.workshop === true,
    consentMarketing: v.consentMarketing === true,
  };
  if (opTesthost) body.site = "2027";
  return body;
}
