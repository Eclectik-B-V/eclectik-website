import { heroPaddingTop } from "../components/Header2027";
import Shell2027 from "../components/Shell2027";

// Tijdelijke pagina, wordt in een latere taak vervangen.
export default function MeasureIt2027() {
  return (
    <Shell2027 page="measureIt">
      <title>Measure it</title>
      <h1 className="font-brand text-3xl px-8 pb-24" style={{ paddingTop: heroPaddingTop(48) }}>Measure it</h1>
    </Shell2027>
  );
}
