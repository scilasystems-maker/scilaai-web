import type { Metadata } from "next";
import { PresentacionDemo } from "@/components/demos/PresentacionDemo";
import { demoPorSlug } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

// Presentación de la demo. La aplicación está en public/fichaje-y-nominas/index.html y
// se abre en /fichaje-y-nominas/demo (next.config.ts).
const DEMO = demoPorSlug("fichaje-y-nominas");

export const metadata: Metadata = metadatosDePagina({
  titulo: DEMO.tituloSeo,
  descripcion: DEMO.descripcionSeo,
  ruta: "/fichaje-y-nominas",
  imagen: "/fichaje-y-nominas/og.jpg",
});

export default function Pagina() {
  return <PresentacionDemo slug="fichaje-y-nominas" />;
}
