import type { NextConfig } from "next";
import { HOST_SITIO, URL_SITIO } from "./src/lib/sitio";

// En `has` y `missing`, el host es una expresión regular: el punto, literal
const HOST_EXACTO = HOST_SITIO.replaceAll(".", "\\.");

// Origen de Umami (si está configurado), para permitirlo en la CSP
function origenUmami() {
  try {
    return new URL(process.env.NEXT_PUBLIC_UMAMI_URL ?? "").origin;
  } catch {
    return null;
  }
}

// Política de seguridad de contenidos. Solo en producción: el modo de
// desarrollo de Next necesita eval y WebSockets. Los scripts en línea se
// permiten porque Next.js los inserta en las páginas estáticas; la
// alternativa (nonces) obligaría a generar cada página en cada visita.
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
    `frame-ancestors ${marcos}`,
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

const CABECERAS_DE_SEGURIDAD = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
  },
  // Nadie puede mostrar la web dentro de un marco (frame-ancestors, más
  // X-Frame-Options para navegadores antiguos)
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Content-Security-Policy",
    value:
      process.env.NODE_ENV === "production"
        ? politicaDeContenidos()
        : "frame-ancestors 'none'",
  },
];

// Las webs de ejemplo de /paginas-web-3d se enseñan dentro de un marco en esa
// misma página: solo ellas se dejan enmarcar, y solo desde nuestro dominio.
// No tienen formularios de verdad ni datos que proteger.
const CABECERAS_EJEMPLOS = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Content-Security-Policy",
    value:
      process.env.NODE_ENV === "production"
        ? politicaDeContenidos("'self'")
        : "frame-ancestors 'self'",
  },
];

const nextConfig: NextConfig = {
  // Servidor Node autocontenido en .next/standalone para la imagen Docker
  output: "standalone",
  // No anunciar en las cabeceras con qué tecnología está hecha la web
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: CABECERAS_DE_SEGURIDAD },
      // Va después: con la misma cabecera, Next se queda con la última
      { source: "/paginas-web-3d/ejemplos/:path*", headers: CABECERAS_EJEMPLOS },
      // Otro host (el dominio de pruebas, la IP del VPS…): la web funciona
      // igual, pero fuera de los buscadores. robots.ts hace lo mismo con
      // robots.txt. Next no aplica estas cabeceras a las redirecciones: el
      // 301 de www sale limpio.
      {
        source: "/:path*",
        missing: [{ type: "host", value: HOST_EXACTO }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
  // www.scilaai.com → scilaai.com: una sola dirección para buscadores y
  // enlaces. Con `statusCode`, porque `permanent` daría un 308.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: `www\\.${HOST_EXACTO}` }],
        destination: `${URL_SITIO}/:path*`,
        statusCode: 301,
      },
      // Direcciones cortas para compartir (tarjetas, redes): Hermes y webs 3D
      { source: "/hermes", destination: "/agente-whatsapp-ia", permanent: true },
      { source: "/webs", destination: "/paginas-web-3d", permanent: true },
      // Primer nombre de la demo del restaurante (se enseñó antes de publicarla)
      { source: "/restaurante-inteligente", destination: "/ia-para-restaurantes", permanent: true },
    ];
  },
  // Demo del edificio de agentes: es una página HTML independiente (su propio
  // CSS y su JavaScript, sin globals.css ni el motor), guardada tal cual en
  // public/edificio-de-agentes. Se sirve en /edificio-de-agentes, sin
  // «index.html» en la dirección. Va después de mirar los archivos de public.
  async rewrites() {
    return [
      {
        source: "/edificio-de-agentes",
        destination: "/edificio-de-agentes/index.html",
      },
      // Páginas de servicio en las direcciones antiguas que Google todavía
      // enseña (daban 404). Mismo sistema que el edificio: HTML independiente
      // en public/, con su CSS en línea, sin globals.css ni el motor.
      {
        source: "/optimizacion-de-procesos-con-ia",
        destination: "/optimizacion-de-procesos-con-ia/index.html",
      },
      {
        source: "/ia-para-concesionarios",
        destination: "/ia-para-concesionarios/index.html",
      },
      // Hermes, el agente de WhatsApp: planes, precios y calculadora
      {
        source: "/agente-whatsapp-ia",
        destination: "/agente-whatsapp-ia/index.html",
      },
      // Demo de fichajes, cuadrantes y nóminas con IA (HTML independiente)
      {
        source: "/fichaje-y-nominas",
        destination: "/fichaje-y-nominas/index.html",
      },
      // IA para restaurantes: demo del restaurante inteligente (carta QR,
      // cocina, sala y gestión). Mismo sistema que el edificio, HTML
      // independiente en public/
      {
        source: "/ia-para-restaurantes",
        destination: "/ia-para-restaurantes/index.html",
      },
      // Cocinas: demo del programa con IA para estudios y tiendas de cocinas
      // (agente que diseña, planos, 3D, presupuesto, bandeja, firma, pedido y
      // taller). Mismo sistema que el edificio, HTML independiente en public/
      {
        source: "/cocinas",
        destination: "/cocinas/index.html",
      },
      // Posicionamiento SEO: los cuatro planes SEO, calculadora, caso real y
      // pack con Hermes. Mismo sistema que el edificio, HTML independiente en public/
      {
        source: "/posicionamiento-seo",
        destination: "/posicionamiento-seo/index.html",
      },
      // Gestión de redes sociales: los cinco planes, agente de IA, packs,
      // extras y condiciones. Mismo sistema que el edificio, HTML
      // independiente en public/
      {
        source: "/gestion-de-redes-sociales",
        destination: "/gestion-de-redes-sociales/index.html",
      },
      // Páginas web 3D: la portada es una escena 3D con la web del visitante
      // (three.js 0.128.0 copiado en la carpeta) y «Así se monta tu web» en 3D
      // con el scroll. Mismo sistema que el edificio, HTML independiente en public/
      {
        source: "/paginas-web-3d",
        destination: "/paginas-web-3d/index.html",
      },
      // Sus webs de ejemplo (restaurante, inmobiliaria, clínica dental y
      // tienda de bicis): negocios inventados, con noindex y fuera del sitemap
      {
        source: "/paginas-web-3d/ejemplos/:ejemplo",
        destination: "/paginas-web-3d/ejemplos/:ejemplo/index.html",
      },
    ];
  },
  // Los textos legales se leen de docs/legal: viajan con el servidor
  // autocontenido por si la caché de esas páginas se renueva en producción
  outputFileTracingIncludes: {
    "/aviso-legal": ["./docs/legal/**/*"],
    "/privacidad": ["./docs/legal/**/*"],
    "/cookies": ["./docs/legal/**/*"],
    "/en/privacy": ["./docs/legal/**/*"],
  },
  // Desarrollo: permite abrir la web desde el móvil en la misma red
  // (http://192.168.0.25:3000). Si el router cambia la IP del equipo, hay
  // que actualizarla aquí.
  allowedDevOrigins: ["192.168.0.25"],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
