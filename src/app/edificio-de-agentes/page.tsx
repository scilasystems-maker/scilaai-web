import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/edificio-de-agentes/index.html y
// se abre en /edificio-de-agentes/demo (next.config.ts).
const DEMO = demoPorSlug("edificio-de-agentes");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/edificio-de-agentes",
  imagen: "/edificio-de-agentes/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="edificio-de-agentes" />;
}
