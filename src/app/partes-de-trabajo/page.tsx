import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/partes-de-trabajo/index.html y
// se abre en /partes-de-trabajo/demo (next.config.ts).
const DEMO = demoPorSlug("partes-de-trabajo");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/partes-de-trabajo",
  imagen: "/partes-de-trabajo/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="partes-de-trabajo" />;
}
