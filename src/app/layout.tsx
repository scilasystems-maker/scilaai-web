import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

// next/font descarga las fuentes al compilar y las sirve desde nuestro propio
// dominio: el navegador nunca contacta con Google (RGPD).
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: "600",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Scila AI — Inteligencia artificial a medida",
  description:
    "Diseñamos sistemas inteligentes que transforman tareas repetitivas en procesos automatizados, adaptados a tu negocio.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${inter.variable} antialiased`}
    >
      <body className="bg-negro font-sans text-blanco">{children}</body>
    </html>
  );
}
