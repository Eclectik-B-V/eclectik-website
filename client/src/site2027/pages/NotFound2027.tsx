import Shell2027 from "../components/Shell2027";
import { PageIntro, Pill } from "../components/ui";
import { isBmaiSite } from "../host";
import { LINKS } from "../links";

// 404 in de stijl van B. Tekst letterlijk van de oude pagina (client/src/pages/NotFound.tsx), die
// op www blijft bestaan. Geen canonical en geen SEO-vermelding: de pagina hoort niet in de index.
export default function NotFound2027() {
  return (
    <Shell2027 page="standaard">
      {/* React 19 tilt title en meta vanzelf naar de head */}
      <title>Page Not Found | Eclectik</title>
      <meta name="robots" content="noindex" />

      <PageIntro eyebrow="404" title="Page Not Found">
        <p className="m-0 text-ec-body">
          Sorry, the page you are looking for doesn't exist.
          <br />
          It may have been moved or deleted.
        </p>
        <div className="mt-8">
          <Pill href={isBmaiSite() ? LINKS.bmai : LINKS.home} tone="navy">
            Go Home
          </Pill>
        </div>
      </PageIntro>
    </Shell2027>
  );
}
