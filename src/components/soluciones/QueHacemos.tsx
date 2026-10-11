import { Recorrido, type Paso } from "./Recorrido";
import styles from "./QueHacemos.module.css";

const PASOS: Paso[] = [
  {
    titulo: "Detectamos",
    texto:
      "Identificamos tareas repetitivas y procesos que consumen recursos.",
  },
  {
    titulo: "Diseñamos",
    texto:
      "Creamos una solución de inteligencia artificial adaptada a las necesidades reales del negocio.",
  },
  {
    titulo: "Automatizamos",
    texto:
      "Conectamos la solución con el proceso de trabajo para que pueda funcionar de forma automatizada.",
  },
];

// 02 · Qué hacemos (#soluciones)
export function QueHacemos() {
  return (
    <section
      id="soluciones"
      aria-labelledby="soluciones-titulo"
      className={styles.seccion}
    >
      <div className={`contenedor ${styles.contenido}`}>
        <header className={styles.encabezado}>
          <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
            01 — Nuestra forma de trabajar
          </p>
          <h2
            id="soluciones-titulo"
            className={`mt-6 max-w-[20ch] font-display text-[clamp(2rem,1.25rem+2.4vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance text-blanco ${styles.titulo}`}
          >
            {/* Cada frase empieza en su propia línea */}
            No necesitas adaptarte a una herramienta.{" "}
            <span className="block">La tecnología debe adaptarse a ti.</span>
          </h2>
          <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-relaxed text-gris sm:text-lg">
            Analizamos cómo trabaja tu empresa y diseñamos sistemas de IA que se
            integran en tus procesos para reducir tareas manuales, ahorrar
            tiempo y mejorar la operativa.
          </p>
        </header>

        <Recorrido pasos={PASOS} />
      </div>
    </section>
  );
}
