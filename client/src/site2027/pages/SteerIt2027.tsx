import { heroPaddingTop } from "../components/Header2027";
import Shell2027 from "../components/Shell2027";

// Tijdelijke pagina, wordt in een latere taak vervangen.
export default function SteerIt2027() {
  return (
    <Shell2027 page="steerIt">
      <title>Steer it</title>
      <h1 className="font-brand text-3xl px-8 pb-24" style={{ paddingTop: heroPaddingTop(48) }}>Steer it</h1>
    </Shell2027>
  );
}
