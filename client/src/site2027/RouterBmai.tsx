import { Route, Switch, Redirect } from "wouter";
import Bmai2027 from "./pages/Bmai2027";
import BmaiBedankt2027 from "./pages/BmaiBedankt2027";
import BmaiGuide2027 from "./pages/BmaiGuide2027";
import NotFound2027 from "./pages/NotFound2027";
import { BMAI_INTERNE_REDIRECTS, BMAI_ROUTES } from "./routes";

// Router van www.letsbmai.com: de BMAI-pagina, de workshop guide en de bedankpagina. Elk ander pad
// valt terug op NotFound2027, die een bezoeker op dit domein naar de BMAI-pagina terugbrengt.
export default function RouterBmai() {
  return (
    <Switch>
      <Route path={BMAI_ROUTES.bmai} component={Bmai2027} />
      <Route path={BMAI_ROUTES.workshopGuide} component={BmaiGuide2027} />
      <Route path={BMAI_ROUTES.workshopBedankt} component={BmaiBedankt2027} />
      {BMAI_INTERNE_REDIRECTS.map(({ van, naar }) => (
        <Route key={van} path={van}>
          {() => <Redirect to={naar} />}
        </Route>
      ))}
      <Route component={NotFound2027} />
    </Switch>
  );
}
