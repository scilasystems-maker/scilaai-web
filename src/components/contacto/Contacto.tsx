import { EMPRESA, dato } from "@/lib/empresa";
import { FormularioContacto } from "./FormularioContacto";
import styles from "./Contacto.module.css";

// 04 · Contacto (#contacto)
export function Contacto() {
  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className={styles.seccion}>
      <div className="contenedor grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <header className="lg:pt-2">
          <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
            03 — Hagamos algo inteligente
          </p>
          <h2
            id="contacto-titulo"
            className="mt-6 max-w-[16ch] font-display text-[clamp(2rem,1.25rem+2.4vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-blanco"
          >
            Cuéntanos qué te gustaría dejar de hacer manualmente.
          </h2>
          <p className="mt-6 max-w-[30rem] text-[1.0625rem] leading-relaxed text-gris sm:text-lg">
            Explícanos qué necesita tu empresa. Nosotros estudiaremos cómo
            convertirlo en una solución inteligente a medida.
          </p>
        </header>

        <FormularioContacto responsable={dato(EMPRESA.titular)} email={EMPRESA.email} />
      </div>
    </section>
  );
}
