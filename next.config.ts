import type { NextConfig } from "next";
import { HOST_SITIO, URL_SITIO } from "./src/lib/sitio";

// En `has` y `missing`, el host es una expresión regular: el punto, literal
const HOST_EXACTO = HOST_SITIO.replaceAll(".", "\\.");

// Demos interactivas: son aplicaciones HTML independientes guardadas tal cual
// en public/<demo>/index.html. Cada una tiene su página de presentación en
// /<demo> (Next.js) y la aplicación se abre en /<demo>/demo.
export const DEMOS_APP = [
  "edificio-de-agentes",
  "fichaje-y-nominas",
  "ia-para-restaurantes",
  "cocinas",
  "control-de-palets",
  "partes-de-trabajo",
  "analista-de-negocio",
] as const;

// Origen de Umami (si está configurado), para permitirlo en la CSP
function origenUmami() {
  try {
    return new URL(process.env.NEXT_PUBLIC_UMAMI_URL ?? "").origin;
  } catch {
    return null;
  }
}

// Política de seguridad de contenidos (solo en producción: el modo de
// desarrollo necesita eval y WebSockets). Todo sale de nuestro dominio: el
// chat habla con /api/chat y es el servidor quien llama a la IA.
function politicaDeContenidos(marcos = "'none'") {
  const umami = origenUmami();
  const conUmami = umami ? ` ${umami}` : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${conUmami}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${conUmami}`,
    "frame-src 'self'",
    `frame-ancestors ${marcos}`,
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

const enProduccion = process.env.NODE_ENV === "production";

const CABECERAS_DE_SEGURIDAD = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value: enProduccion ? politicaDeContenidos() : "frame-ancestors 'none'",
  },
];

// Las webs de ejemplo de /paginas-web-3d se enseñan dentro de un marco en esa
// misma página: solo ellas se dejan enmarcar, y solo desde nuestro dominio
const CABECERAS_EJEMPLOS = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Content-Security-Policy",
    value: enProduccion ? politicaDeContenidos("'self'") : "frame-ancestors 'self'",
  },
];

const nextConfig: NextConfig = {
  // Servidor Node autocontenido en .next/standalone para la imagen Docker
  output: "standalone",
  poweredByHeader: false,
  // Las imágenes ya están preparadas en WebP y a su tamaño (public/capturas):
  // se sirven tal cual, sin el optimizador (una pieza menos en el VPS)
  images: { unoptimized: true },
  async headers() {
    return [
      { source: "/:path*", headers: CABECERAS_DE_SEGURIDAD },
      // Va después: con la misma cabecera, Next se queda con la última
      { source: "/paginas-web-3d/ejemplos/:path*", headers: CABECERAS_EJEMPLOS },
      // La aplicación de cada demo no se indexa: en Google sale su
      // presentación (/<demo>), que es la página con el texto
      ...DEMOS_APP.map((demo) => ({
        source: `/${demo}/demo`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }],
      })),
      // La demo de partes deja usar el micrófono a la propia página, para dictar
      // en «Pruébalo tú» (el resto de la web sigue sin micrófono)
      {
        source: "/partes-de-trabajo/demo",
        headers: [{ key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=(), browsing-topics=()" }],
      },
      // Otro host (el dominio de pruebas, la IP del VPS…): fuera de buscadores
      {
        source: "/:path*",
        missing: [{ type: "host" as const, value: HOST_EXACTO }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  async redirects() {
    return [
      // www.scilaai.com → scilaai.com: una sola dirección (301)
      {
        source: "/:path*",
        has: [{ type: "host", value: `www\\.${HOST_EXACTO}` }],
        destination: `${URL_SITIO}/:path*`,
        statusCode: 301,
      },
      // Direcciones cortas para compartir (tarjetas, redes)
      { source: "/hermes", destination: "/agente-whatsapp-ia", permanent: true },
      { source: "/webs", destination: "/paginas-web-3d", permanent: true },
      { source: "/apps", destination: "/desarrollo-de-apps", permanent: true },
      { source: "/seo", destination: "/posicionamiento-seo", permanent: true },
      { source: "/redes", destination: "/gestion-de-redes-sociales", permanent: true },
      { source: "/llamadas", destination: "/agente-de-llamadas", permanent: true },
      { source: "/agentes-a-medida", destination: "/optimizacion-de-procesos-con-ia", permanent: true },
      { source: "/restaurante-inteligente", destination: "/ia-para-restaurantes", permanent: true },
    ];
  },
  async rewrites() {
    return [
      // /<demo>/demo → la aplicación de la demo, tal cual estaba
      ...DEMOS_APP.map((demo) => ({
        source: `/${demo}/demo`,
        destination: `/${demo}/index.html`,
      })),
      // Webs de ejemplo de negocios inventados (noindex, fuera del sitemap)
      {
        source: "/paginas-web-3d/ejemplos/:ejemplo",
        destination: "/paginas-web-3d/ejemplos/:ejemplo/index.html",
      },
    ];
  },
  // Los textos legales se leen de docs/legal y viajan con el servidor
  outputFileTracingIncludes: {
    "/aviso-legal": ["./docs/legal/**/*"],
    "/privacidad": ["./docs/legal/**/*"],
    "/cookies": ["./docs/legal/**/*"],
    "/en/privacy": ["./docs/legal/**/*"],
  },
};

export default nextConfig;
