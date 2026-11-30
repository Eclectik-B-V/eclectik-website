// Voorlopige inhoud van de testsite. Pagina's lezen dit hier uit, nooit los in de tekst.
export const VOORLOPIG = {
  // Logo's van Microsoft en PwC: wachten op goedkeuring van de partners.
  toonPartnerlogos: true,
  // Naamgeving van de partners in de tekst, hangt aan dezelfde goedkeuring.
  partnerNamen: "Microsoft and PwC",
  // Partnermelding in de Zurich-band, hangt aan dezelfde goedkeuring; volgorde wijkt af van partnerNamen, zoals in de export.
  partnerNamenZurich: "PwC and Microsoft",
  // Claim uit het ontwerp, nog niet door Olivier definitief bevestigd.
  nietVerkopenClaim: "We do not sell what we measure.",
  // Klopt volgens Olivier, staat hier zodat de tekst op een plek te wijzigen is.
  isoClaim: "ISO 27001 certified.",
  // De plek van Platform Services in de navigatie is nog niet besloten.
  toonPlatformServices: true,
  // Plaatshouder uit de export: achternaam en functie zijn nog niet aangeleverd.
  eric: { naam: "Eric [SURNAME]", functie: "[TITLE]" },
} as const;
