import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/analista-de-negocio/index.html y
// se abre en /analista-de-negocio/demo (next.config.ts).
const DEMO = demoPorSlug("analista-de-negocio");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/analista-de-negocio",
  imagen: "/analista-de-negocio/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="analista-de-negocio" />;
}
