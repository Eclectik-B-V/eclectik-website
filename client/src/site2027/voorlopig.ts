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
  // Naam en functie aangeleverd door Olivier op 30 november 2026 (LinkedIn-kop).
  // Blijft hier staan omdat de methodeteksten op Prove it nog door Manish en
  // Eric gevalideerd worden.
  eric: { naam: "Eric Quintane", functie: "Associate Professor of Organizational Behavior at ESMT Berlin" },
  // Scorecard en benchmark staan op inactief (Olivier, 1 december 2026). De
  // pagina's bestaan nog; zet dit op true om ze op Prove it weer te tonen.
  scorecardActief: false,
  benchmarkActief: false,
} as const;
