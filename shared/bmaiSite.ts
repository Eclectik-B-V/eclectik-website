// BMAI heeft een eigen domein. Op deze hosts toont de app de BMAI-site in plaats van Eclectik.
// De lijst staat bewust ook met de hand in client/index.html (analytics en robots-meta).
// Dit bestand wordt ook door api/ gelezen: geen imports uit client/, geen import.meta.env of window.
export const BMAI_HOSTS = ["www.letsbmai.com", "letsbmai.com"] as const;

// Canonieke origin van de BMAI-site: de www-variant.
export const BMAI_ORIGIN = "https://www.letsbmai.com";

export function isBmaiHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return (BMAI_HOSTS as readonly string[]).includes(host);
}
