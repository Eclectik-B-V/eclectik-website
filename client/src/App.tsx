import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { initAttribution } from "@/lib/tracking";
import ScrollToTop from "@/components/ScrollToTop";
import CookieBanner from "@/components/CookieBanner";
import LinkedInInsightTag from "@/components/LinkedInInsightTag";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, Redirect, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { ConsentProvider } from "./contexts/ConsentContext";
import Home from "@/pages/Home";
import AboutUs from "@/pages/AboutUs";
import Consulting from "./pages/Consulting";
import Contact from "@/pages/Contact";
import TermsOfService from "@/pages/TermsOfService";
import CookieSettings from "@/pages/CookieSettings";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import CaseStudyCopilot from "@/pages/CaseStudyCopilot";
import CaseStudyGlint from "./pages/CaseStudyGlint";
import CaseStudyAdoption from "./pages/CaseStudyAdoption";
import CaseStudyAkkodis from "./pages/CaseStudyAkkodis";
import CaseStudyMicrosoftViva from "./pages/CaseStudyMicrosoftViva";
import HRTechServices from "@/pages/HRTechServices";
import GlintSupport from "@/pages/GlintSupport";
import WorkvivoSeer from "@/pages/WorkvivoSeer";
import Sectors from "./pages/Sectors";
import Careers from "./pages/Careers";
import Benchmark from "@/pages/Benchmark";
import Insights from "@/pages/Insights";
import Scorecard from "@/pages/Scorecard";
import ProofOfValue from "@/pages/ProofOfValue";
import ProofOfChange from "@/pages/ProofOfChange";
import EventAmsterdam2026 from "@/pages/EventAmsterdam2026";
import EventZurich2026 from "@/pages/EventZurich2026";
import Bmai from "@/pages/Bmai";
import EventAmsterdam2026Registrations from "@/pages/EventAmsterdam2026Registrations";
import GlintValue from "@/pages/GlintValue";
import MicrosoftSellers from "@/pages/MicrosoftSellers";
import SessionSlots from "@/pages/SessionSlots";
import SessionThanks from "@/pages/SessionThanks";
import SessionDone from "@/pages/SessionDone";
import SessionInvalid from "@/pages/SessionInvalid";
import SessionClosed from "@/pages/SessionClosed";
import SessionIntern from "@/pages/SessionIntern";
import { isSessionInvitePath } from "@/data/sessionInvite";
import EventConfirm from "@/pages/EventConfirm";
import EventConfirmInvalid from "@/pages/EventConfirmInvalid";
import { isEventConfirmPath } from "@/data/eventConfirm";
import { HOLIDAY_ROUTES, isHolidayPath } from "@/data/holidaySeason";
import { isBmaiSite, isNieuweSite, isSite2027 } from "@/site2027/host";
import { startReviewToegang } from "@/site2027/review/toegang";

// Lazy, zodat de testsite niet in de bundle van www zit. Alleen host.ts (hierboven) is een
// statische import uit site2027.
const Router2027 = lazy(() => import("@/site2027/Router2027"));
const RouterBmai = lazy(() => import("@/site2027/RouterBmai"));
const ReviewLayer = lazy(() => import("@/site2027/review/ReviewLayer"));
// De feestdagenkaart is ook lazy: wie hem niet opent, laadt hem niet.
const HolidaySeason = lazy(() => import("@/pages/HolidaySeason"));

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={AboutUs} />
      <Route path="/about-us">{() => <Redirect to="/about" />}</Route>
      <Route path={"/consulting"} component={Consulting} />
      <Route path="/hrtechservices" component={HRTechServices} />
      <Route path="/glint-support" component={GlintSupport} />
      {/* /workvivo is the destination for the Workvivo partner-directory link. */}
      <Route path="/workvivo" component={WorkvivoSeer} />
      <Route path="/seer-support">{() => <Redirect to="/workvivo" />}</Route>
      <Route path="/contact" component={Contact} />
      <Route path="/terms-of-service" component={TermsOfService} />
      <Route path="/cookie-settings" component={CookieSettings} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/case-studies/copilot-impact" component={CaseStudyCopilot} />
      <Route path="/case-studies/glint-insights" component={CaseStudyGlint} />
      <Route path="/case-studies/copilot-adoption" component={CaseStudyAdoption} />
      <Route path="/case-studies/akkodis-power-platform" component={CaseStudyAkkodis} />
      <Route path="/case-studies/microsoft-viva-transformation" component={CaseStudyMicrosoftViva} />
      <Route path={"/sectors"} component={Sectors} />
      <Route path="/careers" component={Careers} />
      <Route path="/benchmark" component={Benchmark} />
      <Route path="/insights" component={Insights} />
      <Route path="/scorecard" component={Scorecard} />
      <Route path="/proof-of-value" component={ProofOfValue} />
      <Route path="/proof-of-change" component={ProofOfChange} />
      <Route path="/events/amsterdam-2026" component={EventAmsterdam2026} />
      {/* Roundtable met PwC en Microsoft, sinds 18 november 2026 openbaar en
          gelinkt vanuit de event-knoppen in de header en op de homepage. */}
      <Route path="/events/zurich-2027" component={EventZurich2026} />
      {/* BMAI by Eclectik. Openbaar sinds 24 november 2026: in de header, de
          sitemap en llms.txt. */}
      <Route path="/bmai" component={Bmai} />
      <Route path="/events/amsterdam-2026/registrations" component={EventAmsterdam2026Registrations} />
      {/* /glint is the landing page for the link we mail to organisations that
          already run Viva Glint, and the landing page under the LinkedIn
          campaigns. Deliberately absent from SiteHeader, from sitemap.xml and
          from robots.txt while it is link-only: noindex is enforced by the
          X-Robots-Tag header in vercel.json. Not to be confused with
          /glint-support, which is the public proposition page. */}
      <Route path="/glint" component={GlintValue} />
      {/* /microsoft is the landing page for the link we mail to Microsoft
          sellers. Deliberately absent from SiteHeader, from sitemap.xml and
          from robots.txt: reachable only by the people we send the URL to.
          noindex is enforced by the X-Robots-Tag header in vercel.json. */}
      <Route path="/microsoft" component={MicrosoftSellers} />
      {/* /holidayseason is de feestdagenkaart achter de link in de mail aan relaties.
          Kaal, zonder header, footer, cookiebanner of analytics (zie bare hieronder en
          client/index.html), niet in sitemap.xml of robots.txt, en noindex via vercel.json.
          Dezelfde routes staan in Router2027, zodat de link na de overstap blijft werken.
          Twee adressen, een voor klanten en een voor relaties: zie HOLIDAY_ROUTES.
          Het donkere vlak is de kleur van de kaart: geen wit scherm terwijl hij laadt. */}
      {HOLIDAY_ROUTES.map(({ path, variant }) => (
        <Route key={path} path={path}>
          {() => (
            <Suspense fallback={<div style={{ position: "fixed", inset: 0, background: "#070d1f" }} />}>
              <HolidaySeason variant={variant} />
            </Suspense>
          )}
        </Route>
      ))}
      {/* /s/* zijn de tokenpagina's achter de Ja- en Nee-knop in de mail over
          de user session. Kaal, zonder header, footer of cookiebanner, en
          zonder analytics: zie SessionShell en client/index.html. Niet in
          sitemap.xml of robots.txt; noindex komt uit vercel.json.

          /s/invalid en /s/closed staan vóór de tokenroutes. Ze botsen nu niet,
          want die hebben een pad meer, maar komt er ooit een /s/:token bij,
          dan leest die "invalid" als token. */}
      {/* /s/intern is de interne aanmeldpagina. Staat hier bij de vaste
          paden, boven de tokenroutes, om dezelfde reden als /s/invalid. Geen
          link vanaf de rest van de site en noindex via SessionShell. */}
      {/* /e/* zijn de bevestigingspagina's achter de link in de mail over de
          nieuwe eventdatum. Kaal, net als /s/*, en om dezelfde reden: wie uit
          een mail komt met één vraag heeft niets aan een header met uitgangen.
          /e/invalid staat vóór de tokenroute. */}
      <Route path="/e/invalid" component={EventConfirmInvalid} />
      <Route path="/e/:token" component={EventConfirm} />
      <Route path="/s/intern" component={SessionIntern} />
      <Route path="/s/invalid" component={SessionInvalid} />
      <Route path="/s/closed" component={SessionClosed} />
      <Route path="/s/:token/slots" component={SessionSlots} />
      <Route path="/s/:token/thanks" component={SessionThanks} />
      <Route path="/s/:token/done" component={SessionDone} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  const [location] = useLocation();
  // Reviewlaag: alleen op de testsite en alleen met een bewaarde reviewcode.
  const [review] = useState(() => isSite2027() && startReviewToegang());

  // De tokenpagina's onder /s/ krijgen geen cookiebanner en geen LinkedIn
  // Insight Tag. De banner zou een pagina die in tien seconden af moet zijn
  // openen met een vraag die er niets mee te maken heeft, en de tag hoort niet
  // mee te kijken met wie op een knop in een persoonlijke mail klikte. Google
  // Analytics zit in client/index.html en wordt daar op dezelfde voorwaarde
  // overgeslagen.
  //
  // Twee aparte beslissingen, bewust niet aan elkaar gekoppeld:
  // 1. Tracking en banner: de testsite (2027.eclectik.co) heeft geen tracking en dus
  //    geen banner. Die voorwaarde hoort bij de host en blijft bij de overstap staan:
  //    op de productiehost moeten banner en LinkedIn-tag aan blijven.
  // 2. Welke router: Router2027 kent alleen de testsite-pagina's. Het live-only werk
  //    (/s/*, /e/*, /glint, /microsoft en de andere mail- en campagnelinks) zit alleen
  //    in Router hieronder.
  //
  // De routerkeuze volgt isNieuweSite() (schakelaar NIEUWE_SITE_OP_WWW), de bare-voorwaarde
  // blijft de host lezen via isSite2027(): die sluit de testhost, /s/* en /e/* van tracking uit.
  // Zet de schakelaar pas om als de live-only routes in de nieuwe router zitten.
  //
  // Het BMAI-domein (www.letsbmai.com) heeft een eigen router en voorlopig geen cookiebanner
  // en geen LinkedIn-tag: opBmai staat daarom ook in bare.
  const opBmai = isBmaiSite();
  // De feestdagenkaart (/holidayseason) is ook kaal: een banner over een kaart heen is geen gezicht,
  // en de voornaam in de link hoort in geen enkele statistiek terecht te komen.
  const bare = opBmai || isSite2027() || isSessionInvitePath(location) || isEventConfirmPath(location) || isHolidayPath(location);
  const useRouter2027 = isNieuweSite();

  useEffect(() => {
    initAttribution();
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <ConsentProvider>
          <TooltipProvider>
            <ScrollToTop />
            <Toaster />
            {/* Bewust vóór de Router: de banner staat visueel onderaan maar is
                de eerste beslissing die we vragen, dus hij hoort ook vooraan in
                de tabvolgorde te staan. */}
            {!bare && <CookieBanner />}
            {!bare && <LinkedInInsightTag />}
            {opBmai ? (
              <Suspense fallback={null}>
                <RouterBmai />
              </Suspense>
            ) : useRouter2027 ? (
              <Suspense fallback={null}>
                <Router2027 />
              </Suspense>
            ) : (
              <Router />
            )}
            {review && (
              <Suspense fallback={null}>
                <ReviewLayer />
              </Suspense>
            )}
          </TooltipProvider>
        </ConsentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
