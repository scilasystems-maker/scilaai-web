import { Instrument_Serif } from "next/font/google";
import { Flecha } from "@/components/Flecha";
import { CargadorPasos } from "./CargadorPasos";
import { PALABRAS, PASOS } from "./datos";
import styles from "./QueHacemos.module.css";

// Solo para la palabra del tambor, y solo en esta página. No se precarga:
// queda bajo la portada y no debe competir con lo que se ve al entrar.
const serif = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  preload: false,
});

// 02 · Qué hacemos (#soluciones). El HTML sale completo del servidor y la
// coreografía (coreografia.ts) se engancha a él después de cargar la página.
export function QueHacemos() {
  return (
    <section
      id="soluciones"
      aria-labelledby="soluciones-titulo"
      className={`${styles.seccion} ${serif.variable}`}
    >
      <div className={styles.intro}>
        <p className={styles.ante}>
          <b>01</b> — Nuestra forma de trabajar
        </p>
        <h2 id="soluciones-titulo" className={styles.titular}>
          <span className={styles.linea}>No necesitas adaptarte</span>{" "}
          <span className={styles.linea}>a una herramienta.</span>{" "}
          <span className={`${styles.linea} ${styles.final}`}>
            <span className={styles.apagada}>
              La tecnología debe adaptarse a
            </span>{" "}
            {/* Prisma de cuatro caras: se lee la palabra de `lector` */}
            <span className={styles.tambor} aria-hidden="true">
              <span className={styles.prisma}>
                {PALABRAS.map((palabra) => (
                  <span key={palabra} className={styles.cara}>
                    <span className={styles.palabra}>{palabra}</span>
                  </span>
                ))}
              </span>
              <span className={styles.rayo} />
              <span className={`${styles.palabra} ${styles.mide}`} />
            </span>
            <span className={styles.lector}>{PALABRAS.at(-1)}.</span>
          </span>
        </h2>
        <p className={styles.bajada}>
          Analizamos cómo trabaja tu empresa y diseñamos sistemas de IA que se
          integran en tus procesos para reducir tareas manuales, ahorrar tiempo
          y mejorar la operativa.
        </p>
      </div>

      <CargadorPasos className={styles.pasos}>
        {/* Los pasos como texto, para lectores de pantalla y buscadores. Sin
            JavaScript sustituyen a la escena. */}
        <ol className={styles.lista}>
          {PASOS.map((paso) => (
            <li key={paso.titulo}>
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>

        <div className={styles.escena}>
          <div className={styles.luz} aria-hidden="true">
            <div className={styles.haz}>
              <i />
            </div>
            <div className={styles.nucleo}>
              <i />
            </div>
            <canvas className={styles.polvo} />
          </div>

          <div className={styles.contenido}>
            {/* Letra a letra y palabra a palabra: solo visual */}
            <p className={styles.tit} aria-hidden="true" />
            <p className={styles.txt} aria-hidden="true" />
            <a href="#contacto" className={styles.cta} tabIndex={-1}>
              <span>
                Hablemos
                <Flecha className="size-3.5" />
              </span>
            </a>
          </div>

          <nav className={styles.riel} aria-label="Pasos">
            <i className={styles.relleno} />
            {PASOS.map((paso) => (
              <button key={paso.titulo} type="button">
                {paso.titulo}
              </button>
            ))}
          </nav>
        </div>
      </CargadorPasos>
    </section>
  );
}
