import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { datosPendientes } from "./src/lib/empresa";
import { URL_SITIO } from "./src/lib/sitio";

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
function politicaDeContenidos() {
  const umami = origenUmami();
  const conUmami = umami ? ` ${umami}` : "";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${conUmami}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${conUmami}`,
    "frame-ancestors 'none'",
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

const nextConfig: NextConfig = {
  // Servidor Node autocontenido en .next/standalone para la imagen Docker
  output: "standalone",
  // No anunciar en las cabeceras con qué tecnología está hecha la web
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: CABECERAS_DE_SEGURIDAD }];
  },
  // www.scilaai.com → scilaai.com: una sola dirección para buscadores y
  // enlaces (308, permanente)
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.scilaai.com" }],
        destination: `${URL_SITIO}/:path*`,
        permanent: true,
      },
    ];
  },
  // Los textos legales se leen de docs/legal: viajan con el servidor
  // autocontenido por si la caché de esas páginas se renueva en producción
  outputFileTracingIncludes: {
    "/aviso-legal": ["./docs/legal/**/*"],
    "/privacidad": ["./docs/legal/**/*"],
    "/cookies": ["./docs/legal/**/*"],
  },
  // Desarrollo: permite abrir la web desde el móvil en la misma red
  // (http://192.168.0.25:3000). Si el router cambia la IP del equipo, hay
  // que actualizarla aquí.
  allowedDevOrigins: ["192.168.0.25"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        // Tailwind solo procesa el CSS global: con `as: "*.css"` los CSS
        // Modules dejarían de ser módulos y perderían sus clases
        condition: { not: { path: /\.module\.css$/ } },
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Al compilar para producción, aviso (no error) si faltan datos legales de la
// empresa: no se debe publicar sin completarlos. La variable de entorno evita
// repetirlo en cada proceso que carga esta configuración.
export default function configuracion(fase: string): NextConfig {
  const pendientes = datosPendientes();
  if (
    fase === PHASE_PRODUCTION_BUILD &&
    pendientes.length > 0 &&
    !process.env.AVISO_DATOS_LEGALES
  ) {
    process.env.AVISO_DATOS_LEGALES = "mostrado";
    console.warn(
      [
        "",
        "⚠  DATOS LEGALES PENDIENTES en src/lib/empresa.ts:",
        `   ${pendientes.join(", ")}.`,
        "   Las páginas legales muestran «[Pendiente]». No publiques la web hasta completarlos.",
        "",
      ].join("\n"),
    );
  }
  return nextConfig;
}
