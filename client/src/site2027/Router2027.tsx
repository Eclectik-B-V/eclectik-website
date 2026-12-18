import { lazy, Suspense } from "react";
import type { ComponentType } from "react";
import { Route, Switch, Redirect } from "wouter";
import TermsOfService from "@/pages/TermsOfService";
import CookieSettings from "@/pages/CookieSettings";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import Careers from "@/pages/Careers";
import EventZurich2026 from "@/pages/EventZurich2026";
import GlintValue from "@/pages/GlintValue";
import MicrosoftSellers from "@/pages/MicrosoftSellers";
import EventAmsterdam2026Registrations from "@/pages/EventAmsterdam2026Registrations";
import Home2027 from "./pages/Home2027";
import MeasureIt2027 from "./pages/MeasureIt2027";
import SteerIt2027 from "./pages/SteerIt2027";
import ProveIt2027 from "./pages/ProveIt2027";
import Bmai2027 from "./pages/Bmai2027";
import PlatformServices2027 from "./pages/PlatformServices2027";
import Contact2027 from "./pages/Contact2027";
import GlintSupport2027 from "./pages/GlintSupport2027";
import WorkvivoSeer2027 from "./pages/WorkvivoSeer2027";
import Sectors2027 from "./pages/Sectors2027";
import AboutUs2027 from "./pages/AboutUs2027";
import Customers2027 from "./pages/Customers2027";
import BmaiGuide2027 from "./pages/BmaiGuide2027";
import NotFound2027 from "./pages/NotFound2027";
import { OVERSTAP_REDIRECTS } from "./redirects";
import { SITE2027_PAGES, SITE2027_SHARED_ROUTES } from "./routes";
import { HOLIDAY_ROUTES } from "@/data/holidaySeason";

// De feestdagenkaart is een losse, kale pagina met een eigen tekening. Lazy, zodat die
// tekening alleen wordt geladen door wie de kaart opent.
const HolidaySeason = lazy(() => import("@/pages/HolidaySeason"));

// Bestaande pagina's die de testsite deelt, met hetzelfde component als in App.tsx,
// plus de pagina's in de schil "standaard" die alleen de nieuwe site heeft.
const SHARED: Record<(typeof SITE2027_SHARED_ROUTES)[number], ComponentType> = {
  "/platform-services": PlatformServices2027,
  "/contact": Contact2027,
  "/privacy-policy": PrivacyPolicy,
  "/terms-of-service": TermsOfService,
  "/cookie-settings": CookieSettings,
  "/glint-support": GlintSupport2027,
  "/workvivo": WorkvivoSeer2027,
  "/about": AboutUs2027,
  "/sectors": Sectors2027,
  "/customers": Customers2027,
  "/bmai/workshop-guide": BmaiGuide2027,
  "/careers": Careers,
  "/events/zurich-2027": EventZurich2026,
  "/glint": GlintValue,
  "/microsoft": MicrosoftSellers,
  "/events/amsterdam-2026/registrations": EventAmsterdam2026Registrations,
};

export default function Router2027() {
  return (
    <Switch>
      <Route path={SITE2027_PAGES.home} component={Home2027} />
      <Route path={SITE2027_PAGES.measureIt} component={MeasureIt2027} />
      <Route path={SITE2027_PAGES.steerIt} component={SteerIt2027} />
      <Route path={SITE2027_PAGES.proveIt} component={ProveIt2027} />
      <Route path={SITE2027_PAGES.bmai} component={Bmai2027} />
      {SITE2027_SHARED_ROUTES.map((path) => (
        <Route key={path} path={path} component={SHARED[path]} />
      ))}
      {HOLIDAY_ROUTES.map(({ path, variant }) => (
        <Route key={path} path={path}>
          {() => (
            <Suspense fallback={<div style={{ position: "fixed", inset: 0, background: "#070d1f" }} />}>
              <HolidaySeason variant={variant} />
            </Suspense>
          )}
        </Route>
      ))}
      <Route path="/about-us">{() => <Redirect to="/about" />}</Route>
      {/* Terugval voor lokaal gebruik zonder Vercel: dezelfde doorverwijzingen als in vercel.json. */}
      {OVERSTAP_REDIRECTS.map(({ van, naar }) => (
        <Route key={van} path={van.replace("/:pad*", "/*")}>
          {() => <Redirect to={naar} />}
        </Route>
      ))}
      <Route component={NotFound2027} />
    </Switch>
  );
}
