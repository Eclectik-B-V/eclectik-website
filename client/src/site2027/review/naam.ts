// De gekozen reviewernaam, bewaard in de browser. Opslag die faalt mag nooit een fout geven.
import { REVIEW_AUTHORS, type ReviewAuthor } from "@shared/reviewNotes";

export const NAAM_KEY = "ec-review-naam";

export function leesNaam(): ReviewAuthor | null {
  try {
    const naam = window.localStorage.getItem(NAAM_KEY);
    return (REVIEW_AUTHORS as readonly string[]).includes(naam ?? "") ? (naam as ReviewAuthor) : null;
  } catch {
    return null;
  }
}

export function bewaarNaam(naam: ReviewAuthor): void {
  try {
    window.localStorage.setItem(NAAM_KEY, naam);
  } catch {
    // de naam geldt dan alleen voor deze sessie
  }
}
