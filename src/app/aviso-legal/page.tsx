import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";

export const metadata: Metadata = {
  title: "Aviso legal",
  description:
    "Datos del titular de scilaai.com y condiciones de uso del sitio web de Scila AI.",
  alternates: { canonical: "/aviso-legal" },
};

export default function AvisoLegal() {
  return <PaginaLegal documento="aviso-legal" />;
}
