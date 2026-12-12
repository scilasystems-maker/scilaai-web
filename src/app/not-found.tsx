import type { Metadata } from "next";
import Link from "next/link";
import { MENU } from "@/content/navegacion";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

export default function NoEncontrada() {
  return (
    <section className="contenedor py-20 md:py-28">
      <p className="rotulo mb-5">Error 404</p>
      <h1 className="titular text-[clamp(2.6rem,5.6vw,4.6rem)]">Esta página no existe.</h1>
      <p className="entrada mt-6">Puede que el enlace esté mal escrito o que la página haya cambiado de sitio. Esto es lo que tenemos:</p>
      <div className="mt-10 grid gap-8 sm:grid-cols-3">
        {MENU.map((g) => (
          <div key={g.titulo}>
            <h2 className="font-semibold">{g.titulo}</h2>
            <ul className="mt-3 grid gap-2 text-muted">
              {g.enlaces.map((e) => (
                <li key={e.href}><Link href={e.href} className="hover:text-ink">{e.titulo}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Link href="/" className="boton boton-principal mt-12">Volver al inicio</Link>
    </section>
  );
}
