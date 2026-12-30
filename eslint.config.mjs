import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Demos y webs de ejemplo: HTML independiente ya compilado en public/
    "public/**",
    // Escenas de los vídeos del carrusel (páginas sueltas que se graban, no se publican)
    "scripts/videos-sectores/**",
  ]),
]);

export default eslintConfig;
