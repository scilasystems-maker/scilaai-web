import { CargadorDiscovery } from "./CargadorDiscovery";
import { TEMAS } from "./datos";
import { EsquemaTemas } from "./esquema";
import styles from "./Discovery.module.css";

// Los datos se validan al compilar la página: un tema o un mapa mal formado
// rompe la compilación en vez de llegar a la web
EsquemaTemas.parse(TEMAS);

// 03 · Scila Discovery (#discovery)
export function Discovery() {
  return (
    <section
      id="discovery"
      aria-labelledby="discovery-titulo"
      className={styles.seccion}
    >
      <div className="contenedor">
        <header className={styles.cabecera}>
          <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
            02 — Scila Discovery
          </p>
          <h2
            id="discovery-titulo"
            className="mt-5 font-display text-[clamp(2rem,1.25rem+2.4vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-blanco"
          >
            Explora cómo podría transformarse tu empresa.
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-balance text-gris sm:text-lg">
            Elige el área que más tiempo te quita y te enseñamos un ejemplo de
            cómo podría automatizarse.
          </p>
        </header>

        <CargadorDiscovery />
      </div>
    </section>
  );
}
