"use client";

import { useId, useRef, useState, type CSSProperties, type FormEvent } from "react";
import cristal from "@/components/Cristal.module.css";
import { Flecha } from "@/components/Flecha";
import { MAPA_UNIVERSAL, TEMAS } from "./datos";
import type { Eleccion, Mapa, Tema } from "./esquema";
import {
  LONGITUD_MAXIMA_TEXTO_LIBRE,
  LONGITUD_MINIMA_TEXTO_LIBRE,
} from "./limites";
import styles from "./Discovery.module.css";

// Lo que se deshace en luz al elegir: el elemento que se apaga y el que
// tiene el texto (el del tema o el cuadro), del que sale el polvo de luz
export type Absorcion = { elemento: HTMLElement; fuente: HTMLElement };

type AlElegir = (eleccion: Eleccion, mapa: Mapa, absorcion: Absorcion) => void;

// Temas a la vista; el resto, tras «···»
const VISIBLES = 3;

// Orden de aparición al volver de un mapa
const orden = (n: number) => ({ "--orden": n }) as CSSProperties;

type PropsTema = { tema: Tema; n: number; bloqueado: boolean; onElegir: AlElegir };

function BotonTema({ tema, n, bloqueado, onElegir }: PropsTema) {
  return (
    <li>
      <button
        type="button"
        className={`${styles.tema} ${styles.entra}`}
        style={orden(n)}
        onClick={(evento) => {
          if (bloqueado) return;
          const boton = evento.currentTarget;
          onElegir({ tipo: "tema", id: tema.id, nombre: tema.nombre }, tema.mapa, {
            elemento: boton,
            fuente: (boton.firstElementChild as HTMLElement | null) ?? boton,
          });
        }}
      >
        <span>{tema.nombre}</span>
      </button>
    </li>
  );
}

type PropsCuadro = { n: number; bloqueado: boolean; onElegir: AlElegir };

// Cuadro de cristal para contar el proceso con tus palabras. Se vacía al
// volver de un mapa (la experiencia cambia su key).
function CuadroTexto({ n, bloqueado, onElegir }: PropsCuadro) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState("");
  const valido = texto.trim().length >= LONGITUD_MINIMA_TEXTO_LIBRE;

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (bloqueado || !valido || !entrada.current) return;
    onElegir({ tipo: "texto-libre", texto: texto.trim() }, MAPA_UNIVERSAL, {
      elemento: evento.currentTarget,
      fuente: entrada.current,
    });
  }

  return (
    <form
      data-cristal="discovery"
      className={`${cristal.cristal} ${cristal.campo} ${styles.cuadro} ${styles.entra}`}
      style={orden(n)}
      onSubmit={enviar}
    >
      <label htmlFor={id} className="sr-only">
        Cuéntanos qué te gustaría automatizar
      </label>
      <input
        ref={entrada}
        id={id}
        value={texto}
        readOnly={bloqueado}
        onChange={(evento) => setTexto(evento.target.value)}
        maxLength={LONGITUD_MAXIMA_TEXTO_LIBRE}
        placeholder="¿Qué te gustaría automatizar?"
        autoComplete="off"
        enterKeyHint="send"
        className={styles.entradaTexto}
      />
      <button type="submit" disabled={!valido} aria-label="Enviar" className={styles.enviar}>
        <Flecha className="size-4" />
      </button>
    </form>
  );
}

// Debajo de la esfera: tres temas como texto, «···» para ver el resto (en una
// segunda columna si cabe; si no, debajo) y el cuadro de texto libre.
// Mientras dura el espectáculo (bloqueado) no responden: ni se interrumpe ni
// se lanza dos veces.
export function Menu({
  vueltas,
  bloqueado,
  onElegir,
}: {
  vueltas: number;
  bloqueado: boolean;
  onElegir: AlElegir;
}) {
  const idResto = useId();
  const [abierto, setAbierto] = useState(false);
  const principales = TEMAS.slice(0, VISIBLES);
  const resto = TEMAS.slice(VISIBLES);

  return (
    <div className={styles.menu}>
      <ul className={styles.temas}>
        {principales.map((tema, i) => (
          <BotonTema key={tema.id} tema={tema} n={i} bloqueado={bloqueado} onElegir={onElegir} />
        ))}
      </ul>

      <button
        type="button"
        className={`${styles.mas} ${styles.entra}`}
        style={orden(VISIBLES)}
        aria-expanded={abierto}
        aria-controls={idResto}
        aria-label={abierto ? "Ver menos temas" : "Ver más temas"}
        onClick={() => {
          if (!bloqueado) setAbierto((antes) => !antes);
        }}
      >
        <span className={styles.puntos} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      <div id={idResto} className={styles.resto} data-abierto={abierto || undefined} inert={!abierto}>
        <ul className={styles.temas}>
          {resto.map((tema, i) => (
            <BotonTema
              key={tema.id}
              tema={tema}
              n={VISIBLES + 1 + i}
              bloqueado={bloqueado}
              onElegir={onElegir}
            />
          ))}
        </ul>
      </div>

      <CuadroTexto
        key={vueltas}
        n={VISIBLES + 1 + resto.length}
        bloqueado={bloqueado}
        onElegir={onElegir}
      />
    </div>
  );
}
