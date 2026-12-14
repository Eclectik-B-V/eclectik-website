// Schakelaar tussen de huidige site en de testsite (ontwerp B).
// Alleen op deze hosts (of met VITE_SITE=2027 in de dev-server, nooit in een productiebuild) toont de app
// de nieuwe site. Overal elders, dus ook www.eclectik.co, blijft alles zoals het was.
// De lijst staat bewust ook met de hand in client/index.html (analytics en robots-meta).
export const SITE2027_HOSTS = ["2027.eclectik.co", "www.2027.eclectik.co"] as const;

export function isSite2027Host(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return (SITE2027_HOSTS as readonly string[]).includes(host);
}

// Bewust geen queryparameter: met ?site=2027 zouden de nog niet goedgekeurde
// partnerlogo's op het geindexeerde domein te zien zijn.
export function isSite2027(): boolean {
  // VITE_SITE telt alleen in de dev-server: een losse env-var op Vercel mag www niet omzetten.
  if (import.meta.env.DEV && import.meta.env.VITE_SITE === "2027") return true;
  return typeof window !== "undefined" && isSite2027Host(window.location.hostname);
}

// Schakelaar voor de overstap: zet op de overstapdag op true, dan toont www de nieuwe site.
// Tracking en noindex lezen de host (isSite2027), niet deze schakelaar.
export const NIEUWE_SITE_OP_WWW = false;

export function isNieuweSiteVoor(hostname: string, opWww: boolean): boolean {
  return opWww || isSite2027Host(hostname);
}

// Bepaalt de router (en later de shell). Dezelfde dev-regel als isSite2027().
export function isNieuweSite(): boolean {
  if (import.meta.env.DEV && import.meta.env.VITE_SITE === "2027") return true;
  return typeof window !== "undefined" && isNieuweSiteVoor(window.location.hostname, NIEUWE_SITE_OP_WWW);
}

// BMAI heeft een eigen domein. Op deze hosts toont de app de BMAI-site in plaats van Eclectik.
// De lijst staat bewust ook met de hand in client/index.html (analytics en robots-meta).
export const BMAI_HOSTS = ["www.letsbmai.com", "letsbmai.com"] as const;

// Canonieke origin van de BMAI-site: de www-variant.
export const BMAI_ORIGIN = "https://www.letsbmai.com";

// Houdt de BMAI-site uit de zoekresultaten (noindex) zolang hij nog niet openbaar is.
// Zet op false op de dag dat www.letsbmai.com live gaat.
export const BMAI_VERBORGEN: boolean = true;

// Bepaalt of de Eclectik-site naar www.letsbmai.com doorlinkt in plaats van naar de BMAI-pagina op de eigen site.
// Staat aan sinds het domein live is. De doorverwijzingen van /bmai staan daarvoor in vercel.json, alleen op de testhosts.
export const BMAI_OP_EIGEN_DOMEIN: boolean = true;

export function isBmaiHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return (BMAI_HOSTS as readonly string[]).includes(host);
}

// Zelfde dev-regel als isSite2027(): VITE_SITE telt alleen in de dev-server.
export function isBmaiSite(): boolean {
  if (import.meta.env.DEV && import.meta.env.VITE_SITE === "bmai") return true;
  return typeof window !== "undefined" && isBmaiHost(window.location.hostname);
}

// Waar de BMAI-site naar Eclectik linkt: de testsite tot www de nieuwe site toont.
export function eclectikOriginVoorBmai(opWww: boolean): string {
  return opWww ? "https://www.eclectik.co" : "https://2027.eclectik.co";
}
