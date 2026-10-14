import type { CSSProperties, Ref } from "react";
import type { Mapa } from "./esquema";
import styles from "./Discovery.module.css";

type Etapa = {
  nombre: string;
  lineas: readonly string[];
  canales?: readonly string[];
};

// Las cuatro etapas de un mapa en el orden en que se recorren. Sirve para
// los ejemplos fijos y para los mapas que devuelva Claude en la fase B.
export function etapasDelMapa(mapa: Mapa): Etapa[] {
  return [
    { nombre: "Entrada", lineas: [mapa.entrada.titulo], canales: mapa.entrada.canales },
    { nombre: "Sistema inteligente", lineas: mapa.sistema.verbos },
    { nombre: "Acción", lineas: [mapa.accion.titulo] },
    { nombre: "Resultado", lineas: [mapa.resultado.titulo] },
  ];
}

// Resumen del mapa en una frase, para los lectores de pantalla
export function describirMapa(mapa: Mapa) {
  return etapasDelMapa(mapa)
    .map(
      ({ nombre, lineas, canales }) =>
        `${nombre}: ${lineas.join(", ")}${canales ? ` (${canales.join(", ")})` : ""}`,
    )
    .join(". ");
}

type Particula = { retraso: number; duracion: number; tamano: number; brillo: number };

// Lo que llega a la esfera entra desordenado: partículas de distinto tamaño,
// brillo y velocidad. Lo que sale ya está procesado: iguales, brillantes y a
// un ritmo constante. Los retrasos negativos las reparten por el tramo desde
// el primer momento.
const PARTICULAS: Record<"entrada" | "salida", Particula[]> = {
  entrada: [
    { retraso: 0, duracion: 2.6, tamano: 3, brillo: 0.75 },
    { retraso: -0.9, duracion: 2.1, tamano: 2, brillo: 0.5 },
    { retraso: -1.7, duracion: 3.1, tamano: 3.5, brillo: 0.6 },
    { retraso: -2.3, duracion: 2.4, tamano: 2.5, brillo: 0.85 },
  ],
  salida: [
    { retraso: 0, duracion: 1.8, tamano: 3, brillo: 1 },
    { retraso: -0.6, duracion: 1.8, tamano: 3, brillo: 1 },
    { retraso: -1.2, duracion: 1.8, tamano: 3, brillo: 1 },
  ],
};

// Haz de luz entre una etapa y la siguiente, con partículas que lo recorren
function Tramo({ tipo }: { tipo: "entrada" | "salida" }) {
  return (
    <span className={styles.tramo} data-flujo={tipo} data-luz="haz" aria-hidden="true">
      {PARTICULAS[tipo].map((particula, i) => (
        <span
          key={i}
          className={styles.viaje}
          style={
            {
              "--retraso": `${particula.retraso}s`,
              "--duracion": `${particula.duracion}s`,
            } as CSSProperties
          }
        >
          <span
            className={styles.particula}
            style={
              {
                "--tamano": `${particula.tamano}px`,
                "--brillo": particula.brillo,
              } as CSSProperties
            }
          />
        </span>
      ))}
    </span>
  );
}

// Mapa de automatización: Entrada → Sistema inteligente → Acción →
// Resultado. En escritorio va en horizontal; en móvil, en vertical. La
// esfera no está aquí: este componente le deja su hueco (refHueco) y la
// experiencia la coloca encima, con los tres verbos alrededor.
// data-luz marca lo que dibujan las partículas del espectáculo (destinos.ts).
export function MapaAutomatizacion({
  mapa,
  refHueco,
}: {
  mapa: Mapa;
  refHueco: Ref<HTMLSpanElement>;
}) {
  return (
    <ol className={styles.mapa}>
      <li className={styles.etapa} data-tipo="entrada">
        <span className={styles.marca} data-luz="marca" aria-hidden="true" />
        <p className={styles.nombreEtapa} data-luz="texto">
          Entrada
        </p>
        <p className={`${styles.tituloEtapa} font-display`} data-luz="texto">
          {mapa.entrada.titulo}
        </p>
        <ul className={styles.canales} aria-label="Canales">
          {mapa.entrada.canales.map((canal, i) => (
            <li key={i} data-luz="pildora">
              {canal}
            </li>
          ))}
        </ul>
        <Tramo tipo="entrada" />
      </li>

      <li className={styles.etapa} data-tipo="sistema">
        <span ref={refHueco} className={styles.huecoMapa} data-luz="hueco" aria-hidden="true" />
        <p className={styles.nombreEtapa} data-luz="texto">
          Sistema inteligente
        </p>
        <ul className={styles.verbos}>
          {mapa.sistema.verbos.map((verbo, i) => (
            <li key={i} data-luz="texto" style={{ "--i": i } as CSSProperties}>
              {verbo}
            </li>
          ))}
        </ul>
        <Tramo tipo="salida" />
      </li>

      <li className={styles.etapa} data-tipo="accion">
        <span className={styles.marca} data-luz="marca" aria-hidden="true" />
        <p className={styles.nombreEtapa} data-luz="texto">
          Acción
        </p>
        <p className={`${styles.tituloEtapa} font-display`} data-luz="texto">
          {mapa.accion.titulo}
        </p>
        <Tramo tipo="salida" />
      </li>

      <li className={styles.etapa} data-tipo="resultado">
        <span className={styles.marca} data-luz="marca" aria-hidden="true" />
        <p className={styles.nombreEtapa} data-luz="texto">
          Resultado
        </p>
        <p className={`${styles.tituloEtapa} font-display`} data-luz="texto">
          {mapa.resultado.titulo}
        </p>
      </li>
    </ol>
  );
}
