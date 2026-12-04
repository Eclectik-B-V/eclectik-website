// Toegang tot de reviewlaag van de testsite. Dit is het enige bestand van de laag dat de
// hoofdbundel statisch importeert, dus: geen runtime-imports, en storing van de opslag
// (privevenster, geblokkeerde cookies) mag de site nooit laten crashen.

export const CODE_KEY = "ec-review-code";

export function codeUitHash(hash: string): string | null {
  const m = /^#review=([A-Za-z0-9_-]{1,100})$/.exec(hash);
  return m ? m[1] : null;
}

export function leesCode(): string | null {
  try {
    return window.localStorage.getItem(CODE_KEY) || null;
  } catch {
    return null;
  }
}

export function wisToegang(): void {
  try {
    window.localStorage.removeItem(CODE_KEY);
  } catch {
    // niets te wissen als de opslag geblokkeerd is
  }
}

// Bewaart een code uit #review=... en haalt de hash uit de adresbalk. Geeft terug of er nu een code staat.
export function startReviewToegang(): boolean {
  let bewaard = false;
  try {
    const code = codeUitHash(window.location.hash);
    if (code) {
      window.localStorage.setItem(CODE_KEY, code);
      bewaard = true;
    }
  } catch {
    // opslag geblokkeerd: de code blijft in de hash staan
  }
  if (bewaard) {
    try {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    } catch {
      // de hash mag blijven staan
    }
  }
  return leesCode() !== null;
}
