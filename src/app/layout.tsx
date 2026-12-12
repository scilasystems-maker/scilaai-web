import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Flotantes } from "@/components/chat/Flotantes";
import { Cabecera } from "@/components/layout/Cabecera";
import { Pie } from "@/components/layout/Pie";
import { DESCRIPCION_INICIO, NOMBRE_SITIO, TITULO_INICIO, URL_SITIO } from "@/lib/sitio";
import "./globals.css";

// Instrument Sans (OFL, de Fontsource), variable en peso (400–700) y anchura
// (75–100 %): los titulares van estrechos y el texto, normal. Servida desde
// nuestro dominio: el navegador nunca contacta con Google (RGPD).
const instrument = localFont({
  src: "./fuentes/instrument-sans.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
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

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a24" },
  ],
};

// Antes de pintar: el tema que eligió el visitante o, si no eligió, el del
// sistema. Evita el destello de tema equivocado al cargar.
const TEMA = `try{var t=localStorage.getItem("scila-tema");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

// Analítica con Umami autoalojado, sin cookies: solo si están las dos variables
const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL?.replace(/\/$/, "");
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={instrument.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA }} />
      </head>
      <body>
        <Cabecera />
        <main id="contenido">{children}</main>
        <Pie />
        <Flotantes />
        {UMAMI_URL && UMAMI_ID && (
          <Script src={`${UMAMI_URL}/script.js`} data-website-id={UMAMI_ID} strategy="afterInteractive" />
        )}
      </body>
    </html>
  );
}
