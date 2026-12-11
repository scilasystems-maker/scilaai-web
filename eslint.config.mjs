import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Capturas y scripts locales de verificación con Playwright
    ".playwright-mcp/**",
    // three.js ya compilado (copia de node_modules) para la demo del edificio
    "public/edificio-de-agentes/three.min.js",
    // y la misma copia para la página de webs 3D
    "public/paginas-web-3d/three.min.js",
  ]),
]);

export default eslintConfig;
