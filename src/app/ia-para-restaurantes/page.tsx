import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/ia-para-restaurantes/index.html y
// se abre en /ia-para-restaurantes/demo (next.config.ts).
const DEMO = demoPorSlug("ia-para-restaurantes");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/ia-para-restaurantes",
  imagen: "/ia-para-restaurantes/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="ia-para-restaurantes" />;
}
