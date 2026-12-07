import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";
import { metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Política de privacidad",
  descripcion:
    "Qué datos personales trata Scila AI, para qué, durante cuánto tiempo y cómo ejercer tus derechos.",
  ruta: "/privacidad",
  idiomas: { es: "/privacidad", en: "/en/privacy" },
});

export default function Privacidad() {
  return <PaginaLegal documento="privacidad" />;
}
