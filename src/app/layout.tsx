import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import Script from "next/script";
import { Navegacion } from "@/components/Navegacion";
import { Pie } from "@/components/Pie";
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
  metadataBase: new URL("https://scilaai.com"),
  title: {
    default: "Scila AI — Inteligencia artificial a medida",
    template: "%s — Scila AI",
  },
  description:
    "Diseñamos sistemas inteligentes que transforman tareas repetitivas en procesos automatizados, adaptados a tu negocio.",
};

// Analítica con Umami autoalojado, sin cookies. Solo se carga si existen las
// dos variables; sin ellas no se pide nada a ningún servidor.
const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL?.replace(/\/$/, "");
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${sora.variable} ${inter.variable} antialiased`}
    >
      <body className="bg-negro font-sans text-blanco">
        <Navegacion />
        {children}
        <Pie />
        {UMAMI_URL && UMAMI_ID && (
          <Script
            src={`${UMAMI_URL}/script.js`}
            data-website-id={UMAMI_ID}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
