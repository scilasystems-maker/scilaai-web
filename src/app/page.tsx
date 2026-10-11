import type { Metadata } from "next";
import { Contacto } from "@/components/contacto/Contacto";
import { Discovery } from "@/components/discovery/Discovery";
import { Portada } from "@/components/portada/Portada";
import { QueHacemos } from "@/components/soluciones/QueHacemos";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// La navegación y el pie van en el layout: los comparten las páginas legales
export default function Home() {
  return (
    <main>
      <Portada />
      <QueHacemos />
      <Discovery />
      <Contacto />
    </main>
  );
}
