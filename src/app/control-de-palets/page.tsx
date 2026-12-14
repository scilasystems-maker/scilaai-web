import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/control-de-palets/index.html y
// se abre en /control-de-palets/demo (next.config.ts).
const DEMO = demoPorSlug("control-de-palets");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/control-de-palets",
  imagen: "/control-de-palets/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="control-de-palets" />;
}
