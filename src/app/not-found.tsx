import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

// 404: el papel de la web y la vuelta al inicio
export default function NoEncontrada() {
  return (
    <main id="contenido" className="legal nf">
      <h1>Esta página no existe.</h1>
      <p>Puede que el enlace esté mal escrito o que la página ya no esté disponible.</p>
      <Link className="cta" href="/">Volver al inicio</Link>
    </main>
  );
}
