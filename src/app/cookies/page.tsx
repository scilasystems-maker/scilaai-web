import type { Metadata } from "next";
import { PaginaLegal } from "@/components/legal/PaginaLegal";

export const metadata: Metadata = {
  title: "Política de cookies",
  description:
    "scilaai.com no usa cookies. Te explicamos cómo medimos las visitas sin ellas.",
  alternates: { canonical: "/cookies" },
};

export default function Cookies() {
  return <PaginaLegal documento="cookies" />;
}
