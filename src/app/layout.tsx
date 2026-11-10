import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import {
  DESCRIPCION_INICIO,
  NOMBRE_SITIO,
  TITULO_INICIO,
  URL_SITIO,
} from "@/lib/sitio";
import "./globals.css";

// Las fuentes viven en src/app/fuentes (de Fontsource, licencia OFL) y se
// sirven desde nuestro propio dominio: el navegador nunca contacta con
// Google (RGPD). Las tres son variables: un archivo por familia.
const familjen = localFont({
  src: "./fuentes/familjen-grotesk.woff2",
  variable: "--font-familjen",
  weight: "400 700",
});
const onest = localFont({
  src: "./fuentes/onest.woff2",
  variable: "--font-onest",
  weight: "100 900",
});
const azeret = localFont({
  src: "./fuentes/azeret-mono.woff2",
  variable: "--font-azeret",
  weight: "100 900",
  preload: false,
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
    { media: "(prefers-color-scheme: light)", color: "#F4F2FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0C1F" },
  ],
};

// Antes de pintar: el tema que eligió el visitante (si eligió alguno). Sin
// elección, manda la preferencia del sistema (lo resuelve el CSS).
const TEMA = `try{var t=localStorage.getItem("scila-tema");if(t)document.documentElement.dataset.theme=t;}catch(e){}`;

// Analítica con Umami autoalojado, sin cookies. Solo se carga si existen las
// dos variables; sin ellas no se pide nada a ningún servidor.
const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL?.replace(/\/$/, "");
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${familjen.variable} ${onest.variable} ${azeret.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: TEMA }} />
      </head>
      <body>
        {children}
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
