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

// Lo que se deshace en luz al elegir: el elemento y la caja de su texto
export type Absorcion = { elemento: HTMLElement; caja: DOMRect };

type AlElegir = (eleccion: Eleccion, mapa: Mapa, absorcion: Absorcion) => void;

// Temas a la vista; el resto, tras «···»
const VISIBLES = 3;

// Orden de aparición al volver de un mapa
const orden = (n: number) => ({ "--orden": n }) as CSSProperties;

// Caja que ocupa el texto escrito dentro del cuadro
function cajaDelTexto(entrada: HTMLInputElement) {
  const caja = entrada.getBoundingClientRect();
  const estilo = getComputedStyle(entrada);
  const izquierda = parseFloat(estilo.paddingLeft) || 0;
  const derecha = parseFloat(estilo.paddingRight) || 0;
  const contexto = document.createElement("canvas").getContext("2d");
  let ancho = caja.width - izquierda - derecha;
  if (contexto) {
    contexto.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    ancho = Math.min(ancho, contexto.measureText(entrada.value).width);
  }
  return new DOMRect(caja.left + izquierda, caja.top + caja.height * 0.3, ancho, caja.height * 0.4);
}

function BotonTema({ tema, n, onElegir }: { tema: Tema; n: number; onElegir: AlElegir }) {
  return (
    <li>
      <button
        type="button"
        className={`${styles.tema} ${styles.entra}`}
        style={orden(n)}
        onClick={(evento) => {
          const boton = evento.currentTarget;
          const texto = boton.firstElementChild ?? boton;
          onElegir({ tipo: "tema", id: tema.id, nombre: tema.nombre }, tema.mapa, {
            elemento: boton,
            caja: texto.getBoundingClientRect(),
          });
        }}
      >
        <span>{tema.nombre}</span>
      </button>
    </li>
  );
}

// Cuadro de cristal para contar el proceso con tus palabras. Se vacía al
// volver de un mapa (la experiencia cambia su key).
function CuadroTexto({ n, onElegir }: { n: number; onElegir: AlElegir }) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState("");
  const valido = texto.trim().length >= LONGITUD_MINIMA_TEXTO_LIBRE;

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!valido || !entrada.current) return;
    onElegir({ tipo: "texto-libre", texto: texto.trim() }, MAPA_UNIVERSAL, {
      elemento: evento.currentTarget,
      caja: cajaDelTexto(entrada.current),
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

// Debajo de la esfera: tres temas como texto, «···» para ver el resto y el
// cuadro de texto libre
export function Menu({ vueltas, onElegir }: { vueltas: number; onElegir: AlElegir }) {
  const idResto = useId();
  const [abierto, setAbierto] = useState(false);
  const principales = TEMAS.slice(0, VISIBLES);
  const resto = TEMAS.slice(VISIBLES);

  return (
    <div className={styles.menu}>
      <ul className={styles.temas}>
        {principales.map((tema, i) => (
          <BotonTema key={tema.id} tema={tema} n={i} onElegir={onElegir} />
        ))}
      </ul>

      <button
        type="button"
        className={`${styles.mas} ${styles.entra}`}
        style={orden(VISIBLES)}
        aria-expanded={abierto}
        aria-controls={idResto}
        aria-label={abierto ? "Ver menos temas" : "Ver más temas"}
        onClick={() => setAbierto((antes) => !antes)}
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
            <BotonTema key={tema.id} tema={tema} n={VISIBLES + 1 + i} onElegir={onElegir} />
          ))}
        </ul>
      </div>

      <CuadroTexto key={vueltas} n={VISIBLES + 1 + resto.length} onElegir={onElegir} />
    </div>
  );
}
