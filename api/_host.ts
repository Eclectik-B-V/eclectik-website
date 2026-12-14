// De publieke host van een verzoek: de proxy-kop als die er is, anders Host.
// Eerste waarde, kleine letters, zonder poort en zonder punt erachter.
// Zelfde regel als requestHost in review-start.ts.
type Koppen = Record<string, string | string[] | undefined>;

function eerste(waarde: string | string[] | undefined): string {
  return (Array.isArray(waarde) ? waarde[0] : waarde) ?? "";
}

export function publiekeHost(headers: Koppen): string {
  const ruw = eerste(headers["x-forwarded-host"]) || eerste(headers.host);
  return ruw.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
}
