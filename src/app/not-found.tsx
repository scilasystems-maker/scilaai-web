import type { Metadata } from "next";
import Link from "next/link";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false },
};

// 404: el horizonte de luz de la portada, en pequeño, y la vuelta al inicio
export default function NoEncontrada() {
  return (
    <main id="contenido" className="relative isolate flex min-h-[86svh] items-center overflow-hidden pt-24 pb-20">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[55%] bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,color-mix(in_oklab,var(--color-violeta)_30%,transparent),color-mix(in_oklab,var(--color-azul)_8%,transparent)_55%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[18%] -z-10 mx-auto h-px max-w-[42rem] bg-[linear-gradient(90deg,transparent,var(--color-blanco),transparent)] opacity-70"
      />
      <div className="contenedor text-center">
        <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
          Error 404
        </p>
        <h1 className="mx-auto mt-6 max-w-[18ch] font-display text-[clamp(2.25rem,1.5rem+2.6vw,3.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-blanco">
          Esta página no existe.
        </h1>
        <p className="mx-auto mt-5 max-w-[32rem] text-[1.0625rem] leading-relaxed text-balance text-gris sm:text-lg">
          Puede que el enlace esté mal escrito o que la página ya no esté
          disponible.
        </p>
        <div className="mt-10">
          <Magnetico>
            <Link
              href="/"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-blanco pr-5 pl-6 text-[0.9375rem] font-medium text-negro shadow-halo transition-shadow duration-300 hover:shadow-halo-intenso sm:h-13 sm:pr-6 sm:pl-7"
            >
              Volver al inicio
              <Flecha className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Magnetico>
        </div>
      </div>
    </main>
  );
}
