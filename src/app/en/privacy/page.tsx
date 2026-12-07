import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";
import { metadatosDePagina } from "@/lib/sitio";

// Política de privacidad en inglés. El texto está en docs/legal/privacy-en.md
// y debe decir lo mismo que docs/legal/privacidad.md.
export const metadata: Metadata = metadatosDePagina({
  titulo: "Privacy policy",
  descripcion:
    "What personal data Scila AI processes, why, for how long and how to exercise your rights.",
  ruta: "/en/privacy",
  locale: "en_GB",
  idiomas: { es: "/privacidad", en: "/en/privacy" },
});

export default function PrivacyPolicy() {
  return <PaginaLegal documento="privacy-en" />;
}
