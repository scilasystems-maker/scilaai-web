import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import Script from "next/script";
import { Navegacion } from "@/components/Navegacion";
import { Pie } from "@/components/Pie";
import { ReflejoCristal } from "@/components/ReflejoCristal";
import {
  DESCRIPCION_INICIO,
  NOMBRE_SITIO,
  TITULO_INICIO,
  URL_SITIO,
} from "@/lib/sitio";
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
  metadataBase: new URL(URL_SITIO),
  title: { default: TITULO_INICIO, template: `%s — ${NOMBRE_SITIO}` },
  description: DESCRIPCION_INICIO,
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: NOMBRE_SITIO,
    title: TITULO_INICIO,
    description: DESCRIPCION_INICIO,
  },
  twitter: { card: "summary_large_image" },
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
        {/* Primer elemento del teclado: salta la navegación */}
        <a
          href="#contenido"
          className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-blanco px-4 py-2.5 text-sm font-medium text-negro transition-transform focus-visible:translate-y-0 motion-reduce:transition-none"
        >
          Saltar al contenido
        </a>
        <Navegacion />
        {children}
        <Pie />
        <ReflejoCristal />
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
