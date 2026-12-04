// Plekbepaling: welk element is aangeklikt, hoe vinden we het terug, en waar staat de pin.
import { SNIPPET_LENGTH, type ReviewAnchor } from "@shared/reviewNotes";

export const DOEL_SELECTOR =
  "h1,h2,h3,h4,h5,h6,p,li,img,picture,video,svg,button,a,blockquote,figcaption,label,input,textarea,select,summary,td,th,dt,dd";

const EIGEN_UI = "[data-review-ui]";

export function kiesDoel(target: Element): Element | null {
  if (target.closest(EIGEN_UI)) return null;
  const hit = target.closest(DOEL_SELECTOR);
  if (hit) {
    if (hit.tagName.toLowerCase() === "svg") {
      const omhulsel = hit.parentElement?.closest("a,button");
      if (omhulsel) return omhulsel;
    }
    return hit;
  }
  const tag = target.tagName.toLowerCase();
  return tag === "html" || tag === "body" ? null : target;
}

// Alleen ids die geen escaping nodig hebben, zodat dit ook zonder CSS.escape klopt.
const VEILIG_ID = /^[A-Za-z][\w-]*$/;

export function selectorVoor(el: Element): string {
  const delen: string[] = [];
  let huidig: Element | null = el;
  while (huidig && huidig.tagName.toLowerCase() !== "body") {
    if (huidig.id && VEILIG_ID.test(huidig.id)) {
      delen.unshift(`#${huidig.id}`);
      return delen.join(" > ");
    }
    const tag = huidig.tagName.toLowerCase();
    let n = 1;
    for (let s = huidig.previousElementSibling; s; s = s.previousElementSibling) {
      if (s.tagName === huidig.tagName) n += 1;
    }
    delen.unshift(`${tag}:nth-of-type(${n})`);
    huidig = huidig.parentElement;
  }
  return ["body", ...delen].join(" > ");
}

export function fragmentVan(el: Element): string {
  const tag = el.tagName.toLowerCase();
  let tekst: string;
  if (tag === "img") {
    tekst = el.getAttribute("alt") ?? "";
  } else if (tag === "input" || tag === "textarea" || tag === "select") {
    tekst = el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.getAttribute("name") || "";
  } else {
    tekst = el.textContent ?? "";
  }
  return tekst.replace(/\s+/g, " ").trim().slice(0, SNIPPET_LENGTH);
}

function begrens(n: number): number {
  return Math.min(1, Math.max(0, n));
}

export function maakAnker(el: Element, klik: { clientX: number; clientY: number }, viewport: number): ReviewAnchor {
  const rect = el.getBoundingClientRect();
  return {
    selector: selectorVoor(el),
    tag: el.tagName.toLowerCase(),
    snippet: fragmentVan(el),
    x: rect.width > 0 ? begrens((klik.clientX - rect.left) / rect.width) : 0.5,
    y: rect.height > 0 ? begrens((klik.clientY - rect.top) / rect.height) : 0.5,
    viewport,
  };
}

export type Vondst = { el: Element; staat: "exact" | "verplaatst" | "gewijzigd" };

export function vindElement(root: ParentNode, anchor: ReviewAnchor): Vondst | null {
  let opPlek: Element | null = null;
  try {
    opPlek = root.querySelector(anchor.selector);
  } catch {
    opPlek = null;
  }
  if (opPlek && fragmentVan(opPlek) === anchor.snippet) return { el: opPlek, staat: "exact" };

  if (anchor.snippet !== "") {
    try {
      for (const kandidaat of Array.from(root.querySelectorAll(anchor.tag))) {
        if (!kandidaat.closest(EIGEN_UI) && fragmentVan(kandidaat) === anchor.snippet) {
          return { el: kandidaat, staat: "verplaatst" };
        }
      }
    } catch {
      // ongeldige tag in het anker: telt als niet gevonden
    }
  }

  if (opPlek && opPlek.tagName.toLowerCase() === anchor.tag) return { el: opPlek, staat: "gewijzigd" };
  return null;
}

export function pinPositie(
  el: Element,
  anchor: ReviewAnchor,
  scroll: { x: number; y: number },
): { left: number; top: number } | null {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  return {
    left: rect.left + scroll.x + anchor.x * rect.width,
    top: rect.top + scroll.y + anchor.y * rect.height,
  };
}
