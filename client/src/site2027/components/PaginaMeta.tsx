import { isBmaiSite } from "../host";
import { SEO, canonicalVoor } from "../seo";

// React 19 tilt title, meta en link vanzelf naar de head.
export default function PaginaMeta({ pagina }: { pagina: keyof typeof SEO }) {
  const { titel, omschrijving } = SEO[pagina];
  return (
    <>
      <title>{titel}</title>
      <meta name="description" content={omschrijving} />
      <link rel="canonical" href={canonicalVoor(pagina, isBmaiSite())} />
    </>
  );
}
