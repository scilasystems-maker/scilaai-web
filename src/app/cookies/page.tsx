import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";
import { metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Política de cookies",
  descripcion:
    "scilaai.com no usa cookies. Te explicamos cómo medimos las visitas sin ellas.",
  ruta: "/cookies",
});

export default function Cookies() {
  return <PaginaLegal documento="cookies" />;
}
