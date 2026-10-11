"use client";

import * as m from "motion/react-m";
import {
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { Flecha } from "@/components/Flecha";
import type { Tema } from "./esquema";
import {
  LONGITUD_MAXIMA_TEXTO_LIBRE,
  LONGITUD_MINIMA_TEXTO_LIBRE,
} from "./limites";
import styles from "./Discovery.module.css";

export type Eleccion =
  | { tipo: "opcion"; indice: number }
  | { tipo: "texto-libre"; texto: string };

type Props = {
  tema: Tema;
  eleccion: Eleccion | null;
  refTitulo: RefObject<HTMLHeadingElement | null>;
  reducido: boolean;
  onElegir: (eleccion: Eleccion) => void;
};

const antetitulo =
  "text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]";

// Pregunta del tema elegido: tres opciones discretas y un campo para contar
// el caso con palabras propias. «Otro proceso» solo tiene el campo.
export function Pregunta({
  tema,
  eleccion,
  refTitulo,
  reducido,
  onElegir,
}: Props) {
  const [texto, setTexto] = useState(
    eleccion?.tipo === "texto-libre" ? eleccion.texto : "",
  );
  const sinOpciones = tema.opciones.length === 0;
  const valido = texto.trim().length >= LONGITUD_MINIMA_TEXTO_LIBRE;

  function enviarTexto() {
    if (valido) onElegir({ tipo: "texto-libre", texto: texto.trim() });
  }

  function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    enviarTexto();
  }

  // Intro envía; Mayúsculas + Intro hace un salto de línea
  function alPulsarTecla(evento: KeyboardEvent<HTMLTextAreaElement>) {
    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();
      enviarTexto();
    }
  }

  return (
    <m.div
      className={styles.pregunta}
      initial={reducido ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className={antetitulo}>{tema.nombre}</p>
      <h3
        ref={refTitulo}
        id="discovery-pregunta"
        tabIndex={-1}
        className={`${styles.tituloPregunta} font-display`}
      >
        {tema.pregunta}
      </h3>

      {!sinOpciones && (
        <ul className={styles.opciones}>
          {tema.opciones.map((opcion, i) => {
            const elegida = eleccion?.tipo === "opcion" && eleccion.indice === i;
            return (
              <li key={opcion.texto}>
                <button
                  type="button"
                  className={styles.opcion}
                  aria-pressed={elegida}
                  data-estado={elegida ? "elegida" : undefined}
                  onClick={() => onElegir({ tipo: "opcion", indice: i })}
                >
                  {opcion.texto}
                  <Flecha className={styles.flechaOpcion} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form className={styles.libre} onSubmit={alEnviar}>
        <label htmlFor="discovery-texto" className={styles.etiquetaLibre}>
          {sinOpciones
            ? "Descríbelo con tus palabras"
            : "O cuéntanos tu caso con tus palabras"}
        </label>
        <div className={styles.campo}>
          <textarea
            id="discovery-texto"
            rows={2}
            maxLength={LONGITUD_MAXIMA_TEXTO_LIBRE}
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            onKeyDown={alPulsarTecla}
            placeholder="Por ejemplo: revisar a mano los pedidos que llegan por correo"
            className={styles.textoLibre}
          />
          <button type="submit" disabled={!valido} className={styles.enviar}>
            Ver el mapa
            <Flecha className="size-3.5" />
          </button>
        </div>
      </form>
    </m.div>
  );
}
