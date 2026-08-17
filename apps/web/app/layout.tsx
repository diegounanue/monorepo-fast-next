import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: {
    default: "Impuestos Simples | Declara sin complicaciones",
    template: "%s | Impuestos Simples",
  },
  description:
    "Declara tus impuestos en minutos con acompañamiento experto y sin letra chica.",
  openGraph: {
    type: "website",
    siteName: "Impuestos Simples",
    locale: "es_ES",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
