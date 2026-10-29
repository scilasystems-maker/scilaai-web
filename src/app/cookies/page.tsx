import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";
import { metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Política de cookies",
  descripcion:
    "scilaai.com no usa cookies ni herramientas de analítica: no hay nada que aceptar.",
  ruta: "/cookies",
});

export default function Cookies() {
  return <PaginaLegal documento="cookies" />;
}
