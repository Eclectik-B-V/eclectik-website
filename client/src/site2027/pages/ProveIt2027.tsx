import { heroPaddingTop } from "../components/Header2027";
import Shell2027 from "../components/Shell2027";

// Tijdelijke pagina, wordt in een latere taak vervangen.
export default function ProveIt2027() {
  return (
    <Shell2027 page="proveIt">
      <title>Prove it</title>
      <h1 className="font-brand text-3xl px-8 pb-24" style={{ paddingTop: heroPaddingTop(48) }}>Prove it</h1>
    </Shell2027>
  );
}
