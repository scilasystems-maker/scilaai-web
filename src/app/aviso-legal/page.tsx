import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";
import { metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Aviso legal",
  descripcion:
    "Datos del titular de scilaai.com y condiciones de uso del sitio web de Scila AI.",
  ruta: "/aviso-legal",
});

export default function AvisoLegal() {
  return <PaginaLegal documento="aviso-legal" />;
}
