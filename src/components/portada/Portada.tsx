import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { HorizonteDeLuz } from "./HorizonteDeLuz";

// Portada (#inicio). El texto entra con una animación CSS corta y escalonada
// que no depende de JavaScript. El titular se ve desde el primer pintado.
// El hueco inferior deja sitio al horizonte; en pantallas bajas (móvil en
// horizontal) la portada crece con el texto y necesita un mínimo fijo para
// que el arco no toque el botón.
export function Portada() {
  return (
    <section
      id="inicio"
      className="relative isolate flex min-h-svh flex-col items-center justify-center px-5 pt-24 pb-[max(24svh,9rem)] text-center sm:px-8 sm:pt-28"
    >
      <HorizonteDeLuz />

      <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase motion-safe:animate-entrada sm:text-[0.8125rem]">
        Inteligencia artificial a medida
      </p>

      <h1 className="mt-6 max-w-[22ch] font-display text-[clamp(2.5rem,1.5rem+3.6vw,4rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance text-blanco motion-safe:animate-asentar">
        Tu empresa tiene un potencial que aún no está aprovechando.
      </h1>

      <p className="mt-6 max-w-[40rem] text-[1.0625rem] leading-relaxed text-balance text-gris motion-safe:animate-entrada motion-safe:[animation-delay:160ms] sm:text-lg lg:text-xl">
        Diseñamos sistemas inteligentes que transforman tareas repetitivas en
        procesos automatizados, adaptados a tu negocio.
      </p>

      <div className="mt-10 motion-safe:animate-entrada motion-safe:[animation-delay:240ms] sm:mt-12">
        <Magnetico>
          <a
            href="#discovery"
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-blanco pr-5 pl-6 text-[0.9375rem] font-medium text-negro shadow-halo transition-shadow duration-300 hover:shadow-halo-intenso sm:h-13 sm:pr-6 sm:pl-7"
          >
            Descubre lo que podemos automatizar
            <Flecha className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Magnetico>
      </div>
    </section>
  );
}
