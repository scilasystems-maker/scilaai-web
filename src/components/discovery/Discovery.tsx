import { CargadorDiscovery } from "./CargadorDiscovery";
import { PROCESOS } from "./datos";
import { EsquemaProcesos } from "./esquema";
import styles from "./Discovery.module.css";

// Los datos se validan al compilar la página: un proceso o un mapa mal
// formado rompe la compilación en vez de llegar a la web
EsquemaProcesos.parse(PROCESOS);

// 03 · Scila Intelligent (#intelligent)
export function Discovery() {
  return (
    <section id="intelligent" aria-labelledby="intelligent-titulo" className={styles.seccion}>
      <div className="contenedor">
        <header className={styles.cabecera}>
          <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
            02 — Scila Intelligent
          </p>
          <h2
            id="intelligent-titulo"
            className="mx-auto mt-4 max-w-[18ch] font-display text-[clamp(1.875rem,4.4vw,3.375rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-blanco"
          >
            Explora cómo podría transformarse tu empresa.
          </h2>
        </header>
      </div>

      <CargadorDiscovery />
    </section>
  );
}
