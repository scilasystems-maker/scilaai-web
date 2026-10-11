"use client";

import * as m from "motion/react-m";
import type { Mapa } from "./esquema";
import styles from "./Discovery.module.css";

// Segundos entre la aparición de una etapa y la siguiente
const RITMO = 0.45;
const SUAVE = [0.22, 1, 0.36, 1] as const;

type Etapa = {
  tipo: "entrada" | "sistema" | "accion" | "resultado";
  nombre: string;
  // En el sistema inteligente, los tres verbos van uno debajo de otro
  lineas: readonly string[];
  canales?: string[];
};

// Las cuatro etapas de un mapa en el orden en que se recorren. Sirve para
// los ejemplos fijos y para los mapas que devuelva Claude en la fase B.
export function etapasDelMapa(mapa: Mapa): Etapa[] {
  return [
    {
      tipo: "entrada",
      nombre: "Entrada",
      lineas: [mapa.entrada.titulo],
      canales: mapa.entrada.canales,
    },
    { tipo: "sistema", nombre: "Sistema inteligente", lineas: mapa.sistema.verbos },
    { tipo: "accion", nombre: "Acción", lineas: [mapa.accion.titulo] },
    { tipo: "resultado", nombre: "Resultado", lineas: [mapa.resultado.titulo] },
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

// Mapa visual de automatización: las etapas aparecen una a una y una línea
// de luz crece de cada etapa a la siguiente. Sin movimiento, aparece entero.
export function MapaAutomatizacion({
  mapa,
  reducido,
}: {
  mapa: Mapa;
  reducido: boolean;
}) {
  const etapas = etapasDelMapa(mapa);

  return (
    <ol className={styles.mapa}>
      {etapas.map((etapa, i) => (
        <m.li
          key={etapa.tipo}
          className={styles.etapa}
          data-tipo={etapa.tipo}
          initial={reducido ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * RITMO, duration: 0.6, ease: SUAVE }}
        >
          <span className={styles.marca} aria-hidden="true" />
          {i < etapas.length - 1 && (
            <m.span
              className={styles.conector}
              aria-hidden="true"
              initial={reducido ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: i * RITMO + 0.3,
                duration: 0.7,
                ease: SUAVE,
              }}
            />
          )}
          <p className={styles.nombreEtapa}>{etapa.nombre}</p>
          <p className={`${styles.tituloEtapa} font-display`}>
            {etapa.lineas.map((linea) => (
              <span key={linea} className="block">
                {linea}
              </span>
            ))}
          </p>
          {etapa.canales && (
            <ul className={styles.canales}>
              {etapa.canales.map((canal) => (
                <li key={canal}>{canal}</li>
              ))}
            </ul>
          )}
        </m.li>
      ))}
    </ol>
  );
}
