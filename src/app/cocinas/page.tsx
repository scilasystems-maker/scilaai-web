import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/cocinas/index.html y
// se abre en /cocinas/demo (next.config.ts).
const DEMO = demoPorSlug("cocinas");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/cocinas",
  imagen: "/cocinas/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="cocinas" />;
}
