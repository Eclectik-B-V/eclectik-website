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

// Rood eyebrow-kopje in hoofdletters.
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx("text-[13px] font-bold uppercase tracking-[2.5px] text-ec-red", className)}>{children}</div>
  );
}

const TONE: Record<PillTone, string> = {
  yellow: "bg-ec-yellow text-ec-navy",
  cyan: "bg-ec-sky text-ec-navy",
  teal: "bg-ec-teal text-ec-navy",
  navy: "bg-ec-navy text-white",
  orange: "bg-[#fd761b] text-[#00031f]",
};

const PILL_BASE =
  "inline-flex items-center justify-center rounded-full font-bold no-underline transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

// Pilknop in navy, geel, teal, cyaan of oranje. "md" is de headerknop uit de export, "lg" de herobutton.
export function Pill({
  href,
  tone,
  size = "lg",
  className,
  children,
  ...rest
}: {
  href: string;
  tone: PillTone;
  size?: "md" | "lg";
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <SmartLink
      href={href}
      {...rest}
      className={cx(
        PILL_BASE,
        TONE[tone],
        size === "md" ? "px-[22px] py-[13px] text-[15px]" : "px-7 py-4 text-base",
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
