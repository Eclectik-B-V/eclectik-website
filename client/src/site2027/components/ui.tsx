import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Link } from "wouter";
import type { PillTone } from "../navigation";

// Gedeelde bouwstenen van de testsite. Alleen wat minstens twee pagina's gebruiken.

const cx = (...delen: Array<string | false | undefined>) => delen.filter(Boolean).join(" ");

// Interne paden gaan via wouter, ankers en externe adressen via een gewone a.
export function SmartLink({
  href,
  children,
  ...rest
}: { href: string; children: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (href.startsWith("/") && !href.startsWith("//")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

// Breedte en marges van de export: 1200 px binnenmaat met 32 px aan de zijkanten.
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1200px] px-8", className)}>{children}</div>;
}

// Handgeschreven accent (Caveat, de stylesheet laadt Shell2027). Gewicht en kleur zet de pagina zelf.
export const HANDWRITTEN = "font-[Caveat,cursive]";

const EYEBROW_TONE = {
  red: "text-ec-red",
  onDark: "text-ec-yellow",
  purple: "text-[#8b58e7]",
  violet: "text-[#9966f5]",
  sky: "text-ec-sky",
  navy: "text-ec-navy",
} as const;

// Eyebrow-kopje in hoofdletters: rood op licht, geel op donker.
export function Eyebrow({
  children,
  className,
  tone = "red",
  weight = "bold",
}: {
  children: ReactNode;
  className?: string;
  tone?: keyof typeof EYEBROW_TONE;
  weight?: "bold" | "extrabold";
}) {
  return (
    <div
      className={cx(
        "text-[13px] uppercase tracking-[2.5px]",
        weight === "extrabold" ? "font-extrabold" : "font-bold",
        EYEBROW_TONE[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}

// Kop van een gedeelde pagina: crème band met eyebrow, h1 in de maat van de BMAI-hero en optionele introtekst.
// Met titleClassName vervangt de pagina de standaardmaat van de h1 (bijvoorbeeld kleiner op een telefoon).
// Met background en eyebrowTone wijkt een pagina af van het crème met rood, zoals de BMAI-guide op brown paper.
export function PageIntro({
  eyebrow,
  title,
  titleClassName = "text-[clamp(42px,5.6vw,72px)]",
  background = "bg-ec-cream",
  eyebrowTone = "red",
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  titleClassName?: string;
  background?: string;
  eyebrowTone?: keyof typeof EYEBROW_TONE;
  children?: ReactNode;
}) {
  return (
    <section className={cx(background, "py-[88px] text-ec-navy")}>
      <Container>
        {eyebrow && (
          <Eyebrow className="mb-4" tone={eyebrowTone} weight={eyebrowTone === "navy" ? "extrabold" : "bold"}>
            {eyebrow}
          </Eyebrow>
        )}
        <h1 className={cx("m-0 break-words font-black leading-[1.04] tracking-[-1.5px]", titleClassName)}>{title}</h1>
        {children && <div className="mt-6 max-w-[720px] text-lg leading-relaxed">{children}</div>}
      </Container>
    </section>
  );
}

// Pil-tonen: de headertonen plus "ghost" (doorzichtig met witte rand) en "white".
export type PillButtonTone = PillTone | "ghost" | "ghostSky" | "white" | "ink";

const TONE: Record<PillButtonTone, string> = {
  ghost: "border-2 border-white/65 bg-transparent text-white",
  ghostSky: "border-2 border-ec-sky bg-transparent text-white",
  white: "bg-white text-ec-navy",
  ink: "bg-[#00031f] text-white",
  yellow: "bg-ec-yellow text-ec-navy",
  cyan: "bg-ec-sky text-ec-navy",
  teal: "bg-ec-teal text-ec-navy",
  navy: "bg-ec-navy text-white",
  orange: "bg-[#fd761b] text-[#00031f]",
};

const PILL_BASE =
  "inline-flex items-center justify-center rounded-full font-bold no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

// Padding per maat; bij "ghost" 2 px minder, zodat de rand de maat niet vergroot.
// "nav" is de headerknop op desktop: tussen lg en xl compacter (14 px, 40 px hoog), vanaf xl de maat
// van "md" met een vaste regelhoogte (48 px hoog), zodat de balk op een regel past.
const SIZE = {
  md: "px-[22px] py-[13px] text-[15px]",
  nav: "px-3.5 py-2.5 text-sm leading-5 xl:px-[22px] xl:py-[13px] xl:text-[15px] xl:leading-[22px]",
  lg: "px-7 py-4 text-base",
  xl: "px-[30px] py-[18px] text-base",
  cta: "px-[30px] py-[18px] text-[17px]",
} as const;
const SIZE_GHOST = {
  md: "px-5 py-[11px] text-[15px]",
  nav: "px-3 py-2 text-sm leading-5 xl:px-5 xl:py-[11px] xl:text-[15px] xl:leading-[22px]",
  lg: "px-[26px] py-3.5 text-base",
  xl: "px-7 py-4 text-base",
  cta: "px-7 py-4 text-[17px]",
} as const;

// Pilknop in navy, geel, teal, cyaan, oranje, wit of ghost. "nav" is de headerknop op desktop, "md" de kleine knop (onder meer in het mobiele menu), "lg" de herobutton, "xl" en "cta" de grote bandknoppen (16 en 17 px).
export function Pill({
  href,
  tone,
  size = "lg",
  className,
  children,
  ...rest
}: {
  href: string;
  tone: PillButtonTone;
  size?: keyof typeof SIZE;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <SmartLink
      href={href}
      {...rest}
      className={cx(
        PILL_BASE,
        TONE[tone],
        tone === "ghost" || tone === "ghostSky" ? SIZE_GHOST[size] : SIZE[size],
        className,
      )}
    >
      {children}
    </SmartLink>
  );
}

// Genummerd trackpilletje, bijvoorbeeld "01 Measure it".
export function TrackPill({
  no,
  label,
  href,
  tone,
  size = "sm",
}: {
  no: string;
  label: string;
  href: string;
  tone: PillTone;
  size?: "sm" | "lg";
}) {
  return (
    <SmartLink
      href={href}
      className={cx(
        PILL_BASE,
        TONE[tone],
        "gap-3",
        size === "lg" ? "px-6 py-3.5 text-base" : "px-[22px] py-3.5 text-base font-extrabold",
      )}
    >
      <span className="font-extrabold">{no}</span> {label}
    </SmartLink>
  );
}
