import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Servidor Node autocontenido en .next/standalone para la imagen Docker
  output: "standalone",
  // No anunciar en las cabeceras con qué tecnología está hecha la web
  poweredByHeader: false,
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

export default nextConfig;
