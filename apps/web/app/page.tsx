import type { Metadata } from "next";
import { Button } from "@repo/ui";
import { UserProfilePanel } from "./components/user-profile-panel";

export const metadata: Metadata = {
  title: "Declara tus impuestos en minutos",
  description:
    "Plataforma de declaración de impuestos con acompañamiento experto, pensada para autónomos y pequeñas empresas.",
  openGraph: {
    title: "Declara tus impuestos en minutos",
    description:
      "Plataforma de declaración de impuestos con acompañamiento experto, pensada para autónomos y pequeñas empresas.",
    url: "https://www.impuestos-simples.example.com",
  },
};

export default function HomePage() {
  return (
    <main>
      <section aria-labelledby="hero-heading">
        <h1 id="hero-heading">Declara tus impuestos sin dolores de cabeza</h1>
        <p>
          Te acompañamos paso a paso para que declares a tiempo, sin errores y sin
          sorpresas.
        </p>
        <Button>Empezar mi declaración</Button>
      </section>

      <UserProfilePanel />
    </main>
  );
}
