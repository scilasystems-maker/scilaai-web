import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Qué datos personales trata Scila AI, para qué, durante cuánto tiempo y cómo ejercer tus derechos.",
  alternates: { canonical: "/privacidad" },
};

export default function Privacidad() {
  return <PaginaLegal documento="privacidad" />;
}
