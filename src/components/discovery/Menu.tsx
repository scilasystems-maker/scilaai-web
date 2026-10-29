"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import cristal from "@/components/Cristal.module.css";
import { Flecha } from "@/components/Flecha";
import { PROCESOS } from "./datos";
import type { Eleccion } from "./esquema";
import { LONGITUD_MAXIMA_TEXTO_LIBRE, LONGITUD_MINIMA_TEXTO_LIBRE } from "./limites";
import styles from "./Discovery.module.css";

// Procesos a la vista; el resto, tras «···»
const VISIBLES = 3;

type AlElegir = (eleccion: Eleccion) => void;

function Tema({ id, nombre, onElegir }: { id: (typeof PROCESOS)[number]["id"]; nombre: string; onElegir: AlElegir }) {
  return (
    <li>
      <button type="button" className={styles.tema} onClick={() => onElegir({ tipo: "tema", id, nombre })}>
        {nombre}
      </button>
    </li>
  );
}

// Cuadro de cristal para contar el proceso con tus palabras. Se vacía al
// volver al eclipse (la experiencia cambia su key).
function CuadroTexto({ onElegir }: { onElegir: AlElegir }) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState("");
  const valido = texto.trim().length >= LONGITUD_MINIMA_TEXTO_LIBRE;

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!valido) {
      entrada.current?.focus();
      return;
    }
    onElegir({ tipo: "texto-libre", texto: texto.trim() });
  }

  return (
    <form data-cristal="discovery" className={`${cristal.cristal} ${cristal.campo} ${styles.cuadro}`} onSubmit={enviar}>
      <label htmlFor={id} className="sr-only">
        Qué te gustaría automatizar
      </label>
      <input
        ref={entrada}
        id={id}
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        maxLength={LONGITUD_MAXIMA_TEXTO_LIBRE}
        placeholder="¿Qué te gustaría automatizar?"
        autoComplete="off"
        enterKeyHint="send"
        className={styles.entradaTexto}
      />
      <button type="submit" disabled={!valido} aria-label="Ver cómo funcionaría" className={styles.enviar}>
        <Flecha className="size-3.5" />
      </button>
    </form>
  );
}

// Bajo el eclipse: tres procesos como texto, «···» para ver los otros tres
// (en una segunda columna si cabe; si no, debajo) y el cuadro de texto
// libre. Mientras el eclipse se transforma no responde (inert).
export function Menu({ vueltas, oculto, onElegir }: { vueltas: number; oculto: boolean; onElegir: AlElegir }) {
  const idResto = useId();
  const [abierto, setAbierto] = useState(false);

  return (
    <div className={styles.menu} data-oculto={oculto || undefined} inert={oculto}>
      <div className={styles.temas} data-abierto={abierto || undefined}>
        <ul className={styles.columna}>
          {PROCESOS.slice(0, VISIBLES).map((p) => (
            <Tema key={p.id} id={p.id} nombre={p.nombre} onElegir={onElegir} />
          ))}
        </ul>
        <ul id={idResto} className={`${styles.columna} ${styles.extra}`} hidden={!abierto}>
          {PROCESOS.slice(VISIBLES).map((p) => (
            <Tema key={p.id} id={p.id} nombre={p.nombre} onElegir={onElegir} />
          ))}
        </ul>
      </div>

      <button
        type="button"
        className={styles.mas}
        aria-expanded={abierto}
        aria-controls={idResto}
        aria-label={abierto ? "Ver menos procesos" : "Ver más procesos"}
        onClick={() => setAbierto((antes) => !antes)}
      >
        <span className={styles.puntos} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      <CuadroTexto key={vueltas} onElegir={onElegir} />
    </div>
  );
}
