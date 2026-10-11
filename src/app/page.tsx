import type { Metadata } from "next";
import { Contacto } from "@/components/contacto/Contacto";
import { Discovery } from "@/components/discovery/Discovery";
import { Portada } from "@/components/portada/Portada";
import { QueHacemos } from "@/components/soluciones/QueHacemos";
import { EMPRESA } from "@/lib/empresa";
import {
  DESCRIPCION_INICIO,
  NOMBRE_SITIO,
  URL_SITIO,
  metadatosDePagina,
} from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  descripcion: DESCRIPCION_INICIO,
  ruta: "/",
});

// Datos estructurados para buscadores: solo datos reales y confirmados
const ORGANIZACION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: NOMBRE_SITIO,
  url: URL_SITIO,
  email: EMPRESA.email,
};

// La navegación y el pie van en el layout: los comparten las páginas legales
export default function Home() {
  return (
    <main id="contenido">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZACION) }}
      />
      <Portada />
      <QueHacemos />
      <Discovery />
      <Contacto />
    </main>
  );
}
