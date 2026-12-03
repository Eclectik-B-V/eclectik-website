import { IMG } from "../assets";
import { LINKS } from "../links";
import { FOOTER_COLUMNS, NAVIGATION, TRACKS, type PageKey } from "../navigation";
import { VOORLOPIG } from "../voorlopig";
import { Container, SmartLink, TrackPill } from "./ui";

// Zin links in de footers met de ISO-regel, samengesteld uit de tekst van de export en de voorlopige claim.
const ISO_LINE = `Independent AI transformation assurance. ${VOORLOPIG.isoClaim}`;

// Kolom met kop en links. Met titleHref wordt de kop zelf ook een link.
function Column({
  title,
  titleHref,
  links,
  id,
}: {
  title: string;
  titleHref?: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  id?: string;
}) {
  return (
    <div id={id} className="flex flex-[1_1_160px] flex-col">
      {titleHref ? (
        <SmartLink href={titleHref} className="mb-1.5 self-start font-bold text-white hover:underline">
          {title}
        </SmartLink>
      ) : (
        <div className="mb-1.5 font-bold text-white">{title}</div>
      )}
      {links.map((l) => (
        <SmartLink key={l.label} href={l.href} className="py-1.5 text-[#c9d3ea] hover:text-white hover:underline">
          {l.label}
        </SmartLink>
      ))}
    </div>
  );
}

// Volledige footer van de homepage.
function FullFooter() {
  return (
    <footer className="bg-ec-navy pb-10 pt-14 font-brand text-[#c9d3ea]">
      <Container className="flex flex-wrap gap-x-16 gap-y-9 text-[15px] leading-[1.7]">
        <div className="flex-[2_1_300px]">
          {/* Het logo van www (zie IMG), even hoog als in SiteFooter zodat de ondertitel leesbaar blijft. */}
          <img src={IMG.eclectikLogoWhite} alt="Eclectik" className="block h-16 w-auto" />
          <p className="mt-2.5">{ISO_LINE}</p>
          <p className="mt-2.5">Eclectik B.V., Helmbrekersteeg 4, 2011 DE Haarlem, The Netherlands</p>
        </div>
        <Column title="Tracks" links={FOOTER_COLUMNS.tracks} />
        {VOORLOPIG.toonPlatformServices && (
          <Column
            id="platform"
            title="Platform Services"
            titleHref={LINKS.platformServices}
            links={FOOTER_COLUMNS.platform}
          />
        )}
        <Column title="Company" links={FOOTER_COLUMNS.company} />
      </Container>
    </footer>
  );
}

export default function Footer2027({ page }: { page: PageKey }) {
  const nav = NAVIGATION[page];
  if (nav.footer.kind === "full") return <FullFooter />;
  const { heading, iso, tracks } = nav.footer;
  const bg = nav.footerBg === "ink" ? "bg-[#00031f] text-white" : "bg-ec-navy text-ec-on-dark";

  return (
    <footer className={`${bg} py-12 font-brand`}>
      <Container className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        {heading && <div className="text-lg font-bold">{heading}</div>}
        {iso && <div className="text-base leading-normal text-[#c9d3ea]">{ISO_LINE}</div>}
        <div className="flex flex-wrap gap-3.5">
          {tracks.map((k) => (
            <TrackPill key={k} {...TRACKS[k]} />
          ))}
          <SmartLink href={LINKS.home} className="px-2 py-3.5 text-base font-semibold hover:underline">
            Back to eclectik.co
          </SmartLink>
        </div>
      </Container>
    </footer>
  );
}
