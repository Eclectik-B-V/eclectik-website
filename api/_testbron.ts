// Alles wat per testbron verschilt: het label voor het onderwerp en de host in de testregel.
// Gedeeld door de endpoints die formulieren van de testsite en het BMAI-domein krijgen.
export const TESTBRONNEN = {
  "2027": { label: "[2027 test] ", host: "2027.eclectik.co" },
  letsbmai: { label: "[letsbmai test] ", host: "www.letsbmai.com" },
} as const;

export type Testbron = keyof typeof TESTBRONNEN;
