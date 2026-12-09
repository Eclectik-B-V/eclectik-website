import { useEffect, useId, useRef, useState } from "react";
import { trackCTAClick } from "@/lib/tracking";
import { IMG } from "../assets";
import { LINKS } from "../links";
import { NAVIGATION, PLATFORM_LINKS, type NavItem, type PageKey } from "../navigation";
import { VOORLOPIG } from "../voorlopig";
import { zichtbaar } from "../zurich";
import { Pill, SmartLink } from "./ui";

// Hoogte van de balk op desktop, op een regel: 18 px padding rond knoppen en links van hoogstens 48 px,
// zodat het logo van 40 px op 22 px van de bovenkant staat. De header ligt over de hero heen, dus de
// hero van elke pagina moet minstens zoveel extra padding bovenaan hebben.
export const HEADER_OFFSET_PX = 84;

// Enige manier om een hero onder de header te schuiven: style={{ paddingTop: heroPaddingTop(88) }}
// met de bovenpadding uit de export als argument.
export const heroPaddingTop = (extraPx = 0) => HEADER_OFFSET_PX + extraPx;

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={open ? "rotate-180 transition-transform" : "transition-transform"}
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

// Uitklapmenu in de balk. Met href (Platform Services) is de tekst een link naar de pagina en de chevron
// ernaast een eigen knop; zonder href (Company) zijn tekst en chevron samen een knop. De knop heeft
// aria-expanded. Sluit op Escape (focus terug naar de knop), buitenklik en na een keuze.
function Uitklapmenu({
  label,
  href,
  links,
  cream,
}: {
  label: string;
  href?: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  cream: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const knop = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const buiten = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      knop.current?.focus();
    };
    document.addEventListener("mousedown", buiten);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", buiten);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative flex items-center">
      {href && (
        <SmartLink href={href} onClick={() => setOpen(false)} className="py-3 no-underline hover:opacity-80">
          {label}
        </SmartLink>
      )}
      <button
        ref={knop}
        type="button"
        aria-label={href ? `${label} menu` : undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center justify-center py-3 hover:opacity-80 ${href ? "px-2 xl:px-2.5" : "gap-1.5"}`}
      >
        {!href && label}
        <Chevron open={open} />
      </button>
      {open && (
        <ul
          id={id}
          className={`absolute left-0 top-full z-40 min-w-[220px] rounded-xl p-2 shadow-lg ${
            cream ? "bg-white text-ec-navy" : "bg-ec-navy text-ec-on-dark ring-1 ring-white/15"
          }`}
        >
          {links.map((l) => (
            <li key={l.href}>
              <SmartLink
                href={l.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 no-underline hover:bg-black/10"
              >
                {l.label}
              </SmartLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Header2027({ page }: { page: PageKey }) {
  const nav = NAVIGATION[page];
  // "cream" en "light" hebben navy tekst en het donkere logo; "light" staat bovendien in de documentflow.
  const light = nav.tone === "light";
  const cream = nav.tone === "cream" || light;
  const [menuOpen, setMenuOpen] = useState(false);
  const panelId = useId();
  const nu = new Date();
  const items: NavItem[] = zichtbaar(nav.items, nu).filter((i) => i.kind !== "platform" || VOORLOPIG.toonPlatformServices);
  const knoppen = zichtbaar(nav.buttons, nu);
  const sluit = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [menuOpen]);

  const text = cream ? "text-ec-navy font-semibold" : "text-ec-on-dark font-medium";
  const panelBg = light ? "bg-white" : cream ? "bg-[#fffdf8]" : nav.footerBg === "ink" ? "bg-[#00031f]" : "bg-ec-navy";
  const underline = { yellow: "border-ec-yellow", cyan: "border-ec-sky" };

  return (
    <header
      className={`z-30 font-brand ${
        light ? "relative border-b border-ec-navy/10 bg-white text-ec-navy" : `absolute inset-x-0 top-0 ${cream ? "text-ec-navy" : "text-ec-on-dark"}`
      }`}
    >
      {/* Vanaf lg moet alles op een regel. Daarvoor is de container van de header breder dan de
          Container van de pagina's: tussen lg en xl 8 px minder zijmarge, vanaf xl 1280 px breed. */}
      <div className="mx-auto w-full max-w-[1200px] px-8 lg:px-6 xl:max-w-[1280px] xl:px-8">
        <nav
          aria-label="Main"
          className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-4 py-[22px] lg:py-[18px] xl:gap-x-6 ${
            nav.line ? "border-b border-[rgba(234,240,255,0.18)]" : ""
          }`}
        >
          <div className="flex min-w-0 items-center gap-2 sm:gap-3.5">
            <SmartLink href={LINKS.home} className="flex shrink-0 items-center" aria-label="Eclectik">
              <img
                src={cream ? IMG.eclectikLogoDark : IMG.eclectikLogoWhite}
                alt="Eclectik"
                className="block h-8 w-auto sm:h-10 lg:h-9 xl:h-10"
              />
            </SmartLink>
            {nav.badge && (
              <span className="-rotate-3 rounded-full bg-ec-navy px-2.5 py-[5px] text-xs font-extrabold sm:px-3.5 sm:py-[7px] sm:text-sm text-ec-yellow">
                {nav.badge}
              </span>
            )}
          </div>

          {/* Desktop: zoals in de export drie kinderen (logo, links, knoppen) in een flex met space-between.
              Wrappen blijft alleen als vangnet, bijvoorbeeld als het lettertype niet laadt. */}
          <div className={`hidden flex-wrap items-center gap-x-2.5 gap-y-1 text-[15px] lg:flex xl:gap-x-4 ${text}`}>
            {items.map((item) =>
              item.kind === "platform" ? (
                <Uitklapmenu key={item.label} label={item.label} href={item.href} links={PLATFORM_LINKS} cream={cream} />
              ) : item.kind === "menu" ? (
                <Uitklapmenu key={item.label} label={item.label} links={item.links} cream={cream} />
              ) : (
                <SmartLink
                  key={item.label}
                  href={item.href}
                  aria-current={item.current ? "page" : undefined}
                  // De onderstreping van de huidige pagina valt met -mb-[3px] in de padding van de balk,
                  // zodat de balk er niet hoger van wordt en de tekst gelijk staat met de andere links.
                  className={`py-3 no-underline hover:opacity-80 ${
                    item.current ? `-mb-[3px] border-b-[3px] font-bold text-white ${underline[item.current]}` : ""
                  } ${item.strong ? "font-extrabold" : ""}`}
                >
                  {item.label}
                </SmartLink>
              ),
            )}
          </div>
          <div className="hidden flex-wrap gap-2 lg:flex xl:gap-3">
            {knoppen.map((b) => (
              // Tussen lg en xl past de tijdelijke eventknop niet naast het menu met Company op een regel;
              // vanaf xl en in het mobiele menu staat hij er wel.
              <span key={b.label} className={b.totZurich ? "hidden xl:flex" : "flex"}>
                <Pill href={b.href} tone={b.tone} size="nav" onClick={() => trackCTAClick(b.label, "header")}>
                  {b.label}
                </Pill>
              </span>
            ))}
          </div>

          {/* Mobiel: hamburger */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls={panelId}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
            className={`flex h-11 w-11 items-center justify-center rounded-lg lg:hidden ${
              cream ? "text-ec-navy" : "text-white"
            }`}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div id={panelId} className={`${panelBg} absolute inset-x-0 top-full shadow-lg lg:hidden`}>
          <div className={`mx-auto flex w-full max-w-[1200px] flex-col px-8 pb-6 pt-2 ${cream ? "text-ec-navy" : "text-ec-on-dark"}`}>
            {items.map((item) =>
              item.kind === "platform" ? (
                <div key={item.label} className="py-2">
                  <SmartLink href={item.href} onClick={sluit} className="block py-2 text-base font-semibold no-underline">
                    {item.label}
                  </SmartLink>
                  {PLATFORM_LINKS.map((l) => (
                    <SmartLink key={l.href} href={l.href} onClick={sluit} className="block py-3 pl-4 text-base no-underline">
                      {l.label}
                    </SmartLink>
                  ))}
                </div>
              ) : item.kind === "menu" ? (
                <div key={item.label} className="py-2">
                  <div className="py-2 text-base font-semibold">{item.label}</div>
                  {item.links.map((l) => (
                    <SmartLink key={l.href} href={l.href} onClick={sluit} className="block py-3 pl-4 text-base no-underline">
                      {l.label}
                    </SmartLink>
                  ))}
                </div>
              ) : (
                <SmartLink
                  key={item.label}
                  href={item.href}
                  onClick={sluit}
                  aria-current={item.current ? "page" : undefined}
                  className={`py-3.5 text-base no-underline ${item.current || item.strong ? "font-bold" : "font-medium"}`}
                >
                  {item.label}
                </SmartLink>
              ),
            )}
            <div className="mt-3 flex flex-col items-start gap-3">
              {knoppen.map((b) => (
                <Pill
                  key={b.label}
                  href={b.href}
                  tone={b.tone}
                  size="md"
                  onClick={() => {
                    trackCTAClick(b.label, "mobile-menu");
                    sluit();
                  }}
                >
                  {b.label}
                </Pill>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
