import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { datosPendientes } from "./src/lib/empresa";

const nextConfig: NextConfig = {
  // Servidor Node autocontenido en .next/standalone para la imagen Docker
  output: "standalone",
  // No anunciar en las cabeceras con qué tecnología está hecha la web
  poweredByHeader: false,
  // Los textos legales se leen de docs/legal: viajan con el servidor
  // autocontenido por si la caché de esas páginas se renueva en producción
  outputFileTracingIncludes: {
    "/aviso-legal": ["./docs/legal/**/*"],
    "/privacidad": ["./docs/legal/**/*"],
    "/cookies": ["./docs/legal/**/*"],
  },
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
