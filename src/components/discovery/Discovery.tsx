import { CargadorDiscovery } from "./CargadorDiscovery";
import { ID_CONTEXTO, PROCESOS } from "./datos";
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
          <h2 id="intelligent-titulo" className={styles.titulo}>
            Explora cómo podría transformarse tu empresa.
          </h2>
          {/* Con el mapa formado, el proceso elegido ocupa el lugar del
              subtítulo: la experiencia lo escribe en el hueco */}
          <div className={styles.ranura}>
            <p className={styles.sub}>
              Escribe una tarea de tu día a día y verás cómo la resolvería un sistema de IA.
            </p>
            <div id={ID_CONTEXTO} className={styles.hueco} />
          </div>
        </header>
      </div>

      <CargadorDiscovery />
    </section>
  );
}
