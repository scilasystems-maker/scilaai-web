import type { CSSProperties } from "react";
import { Instrument_Serif } from "next/font/google";
import { Flecha } from "@/components/Flecha";
import { CargadorPasos } from "./CargadorPasos";
import { PALABRAS, PASOS, RECORRIDO } from "./datos";
import { PANTALLAS } from "./Pantallas";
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

// 02 · Qué hacemos (#soluciones): una sola escena fija. La cabecera llega
// grande y centrada, se encoge hasta quedar arriba y debajo van saltando las
// tarjetas. El HTML sale completo del servidor y la coreografía
// (coreografia.ts) se engancha a él después de cargar la página.
export function QueHacemos() {
  return (
    <section
      id="soluciones"
      aria-labelledby="soluciones-titulo"
      className={`${styles.seccion} ${serif.variable}`}
      style={{ "--recorrido": RECORRIDO } as CSSProperties}
    >
      <CargadorPasos className={styles.pasos}>
        <div className={styles.escena}>
          {/* luz.ts pone el lienzo en .luz cuando la escena se acerca */}
          <div className={styles.luzBorde} aria-hidden="true">
            <div className={styles.luz} />
            <div className={styles.grano} />
          </div>

          <div className={styles.cabeza}>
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
              Analizamos cómo trabaja tu empresa y diseñamos sistemas de IA que
              se integran en tus procesos para reducir tareas manuales, ahorrar
              tiempo y mejorar la operativa.
            </p>
          </div>

          {/* Los pasos como texto, para lectores de pantalla y buscadores. Sin
              JavaScript sustituyen a las tarjetas. */}
          <ol className={styles.lista}>
            {PASOS.map((paso) => (
              <li key={paso.titulo}>
                <h3>{paso.titulo}</h3>
                <p>{paso.texto}</p>
              </li>
            ))}
          </ol>

          {/* Las tarjetas son visuales (aria-hidden) salvo «Hablemos»: un
              enlace que recibe el foco no puede estar dentro de algo oculto a
              los lectores de pantalla */}
          <div className={styles.tarjetas}>
            {PASOS.map(({ etiqueta, titulo, texto }, i) => {
              const Pantalla = PANTALLAS[i];
              return (
                <div key={titulo} className={styles.vidrio}>
                  <div className={styles.texto}>
                    <p className={styles.etiqueta} aria-hidden="true">
                      {etiqueta}
                    </p>
                    <p className={styles.titulo} aria-hidden="true">
                      {titulo}
                    </p>
                    <p className={styles.descripcion} aria-hidden="true">
                      {texto}
                    </p>
                    {/* Solo en la última. Se ve con su tarjeta, y
                        coreografia.ts le da el foco cuando está activa */}
                    {i === PASOS.length - 1 && (
                      <a
                        href="#contacto"
                        className={`group ${styles.cta}`}
                        tabIndex={-1}
                      >
                        Hablemos
                        <Flecha className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    )}
                  </div>
                  <Pantalla />
                </div>
              );
            })}
          </div>
        </div>
      </CargadorPasos>
    </section>
  );
}
