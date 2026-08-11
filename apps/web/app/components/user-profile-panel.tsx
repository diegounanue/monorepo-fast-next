import { getUserProfile } from "@/lib/bff-client";

// Server Component: el fetch al BFF corre en el servidor durante el render (SSR/ISR),
// nunca en el navegador.
export async function UserProfilePanel() {
  try {
    const profile = await getUserProfile("demo-token");

    return (
      <section aria-labelledby="user-profile-heading">
        <h2 id="user-profile-heading">Tu resumen fiscal</h2>
        <p>
          Hola {profile.user.name}, tu estado fiscal actual es{" "}
          <strong>{profile.fiscalStatus.status}</strong> (último año declarado:{" "}
          {profile.fiscalStatus.lastFiledYear}).
        </p>
      </section>
    );
  } catch (error) {
    console.error("No se pudo obtener el perfil del usuario desde el BFF", error);

    return (
      <section aria-labelledby="user-profile-heading">
        <h2 id="user-profile-heading">Tu resumen fiscal</h2>
        <p>No pudimos cargar tu información en este momento.</p>
      </section>
    );
  }
}
