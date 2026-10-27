import cristal from "@/components/Cristal.module.css";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { HorizonteDeLuz } from "./HorizonteDeLuz";
import styles from "./Portada.module.css";

// Portada (#inicio). El texto entra con una animación CSS corta y escalonada
// que no depende de JavaScript. El titular se ve desde el primer pintado.
// El contenido se apila desde abajo (ver Portada.module.css) para que el
// cuenco de luz quede siempre bajo el botón; en pantallas bajas la portada
// crece con el texto.
export function Portada() {
  return (
    <section
      id="inicio"
      className={`${styles.portada} relative isolate flex min-h-svh flex-col items-center justify-end px-5 pt-24 text-center sm:px-8 sm:pt-28`}
    >
      <HorizonteDeLuz />

      <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase motion-safe:animate-entrada sm:text-[0.8125rem]">
        Inteligencia artificial a medida
      </p>

      <h1 className="mt-6 max-w-[22ch] font-display text-[clamp(2.5rem,1.5rem+3.6vw,4rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-balance text-blanco motion-safe:animate-asentar">
        Tu empresa tiene un potencial que aún no está aprovechando.
      </h1>

      {/* Casi blanco: se lee sobre la neblina de luz que cruza a su altura */}
      <p className="mt-6 max-w-[40rem] text-[1.0625rem] leading-relaxed text-balance text-blanco/90 motion-safe:animate-entrada motion-safe:[animation-delay:160ms] sm:text-lg lg:text-xl">
        Diseñamos sistemas inteligentes que transforman tareas repetitivas en
        procesos automatizados, adaptados a tu negocio.
      </p>

      <div className="mt-10 sm:mt-12">
        <Magnetico>
          {/* La entrada se anima en el propio botón: una opacidad animada en
              un contenedor impediría que el cristal viera la luz de detrás */}
          <a
            href="#intelligent"
            data-cristal="principal"
            className={`${cristal.cristal} ${cristal.denso} group inline-flex min-h-12 items-center gap-1.5 pr-3.5 pl-4 text-sm font-medium text-blanco motion-safe:animate-entrada motion-safe:[animation-delay:240ms] sm:min-h-13 sm:gap-2 sm:pr-6 sm:pl-7 sm:text-[0.9375rem]`}
          >
            Descubre lo que podemos automatizar
            <Flecha className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Magnetico>
      </div>
    </section>
  );
}
