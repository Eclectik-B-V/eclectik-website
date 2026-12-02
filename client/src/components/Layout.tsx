import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import Shell2027 from "@/site2027/components/Shell2027";
import { isNieuweSite } from "@/site2027/host";

/**
 * Page shell for every page except the homepage, which renders the header
 * itself so the nav can sit over its hero video.
 * Op de nieuwe site (testhost, na de overstap ook www) krijgen gedeelde pagina's
 * de header en footer van ontwerp B.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  if (isNieuweSite()) {
    return (
      <div className="overflow-x-hidden">
        <Shell2027 page="standaard">{children}</Shell2027>
      </div>
    );
  }
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground overflow-x-hidden">
      <SiteHeader />
      <main className="flex-grow">{children}</main>
      <SiteFooter />
    </div>
  );
}
