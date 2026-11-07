"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Flecha } from "@/components/Flecha";
import { PROCESOS } from "./datos";
import type { Eleccion, IdTema } from "./esquema";
import { LONGITUD_MAXIMA_TEXTO_LIBRE, LONGITUD_MINIMA_TEXTO_LIBRE } from "./limites";
import styles from "./Discovery.module.css";

// Bajo la esfera, como en docs/referencias/scila-intelligent-seda.html: la
// barra de escribir, los seis procesos como pastillas con icono, la
// explicación del que se señala y la nota de datos ficticios. Mientras la
// esfera se transforma no responde (inert). Se rehace entero al volver a la
// esfera (la experiencia cambia su key).

type AlElegir = (eleccion: Eleccion) => void;
// La pastilla del proceso señalado con el puntero, o ninguna
type AlSenalar = (pastilla: HTMLElement | null) => void;

// Ejemplos que el placeholder escribe y borra solo, y su texto fijo
const IDEAS = [
  "Responder los WhatsApp de mis clientes…",
  "Pasar los pedidos del email al Excel…",
  "Recordar a los clientes sus citas…",
  "Enviar las facturas a final de mes…",
  "Preparar presupuestos más rápido…",
];
const PLACEHOLDER = "Describe una tarea de tu día a día";

// Iconos de las pastillas, de la referencia (16 × 16, de línea)
const ICONOS: Record<IdTema, ReactNode> = {
  "atencion-cliente": (
    <path d="M3 4.5A1.5 1.5 0 0 1 4.5 3h7A1.5 1.5 0 0 1 13 4.5v5A1.5 1.5 0 0 1 11.5 11H7l-3 2.5V11h0A1.5 1.5 0 0 1 3 9.5z" />
  ),
  "gestion-citas": (
    <>
      <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
      <path d="M2.5 7h11M5.5 2v3M10.5 2v3" />
    </>
  ),
  "tareas-administrativas": (
    <path d="M2.5 4.5a1 1 0 0 1 1-1h3l1.5 1.5h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
  ),
  documentacion: (
    <>
      <path d="M4 2.5h5l3 3v8H4z" />
      <path d="M9 2.5v3h3M6 9h4M6 11h3" />
    </>
  ),
  ventas: (
    <>
      <path d="M2.5 12.5 6 9l2.5 2.5L13.5 6" />
      <path d="M10 6h3.5v3.5" />
    </>
  ),
  "procesos-internos": (
    <>
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.8v2M8 12.2v2M1.8 8h2M12.2 8h2M3.6 3.6 5 5M11 11l1.4 1.4M3.6 12.4 5 11M11 5l1.4-1.4" />
    </>
  ),
};

function Icono({ id }: { id: IdTema }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONOS[id]}
    </svg>
  );
}

// Mientras la barra está vacía, sin foco y en pantalla, el placeholder
// escribe y borra solo los ejemplos de IDEAS, como en la referencia: la
// primera letra a los 0,8 s, una cada 50 ms, 2,1 s de pausa, borra de dos en
// dos cada 22 ms y 0,45 s hasta el siguiente. Al enfocar o escribir se para
// y queda el texto fijo; al volver a quedar vacía y sin foco sigue donde
// estaba. Fuera de pantalla o con la pestaña oculta se pausa.
function useEjemplos(entrada: RefObject<HTMLInputElement | null>, activo: boolean) {
  useEffect(() => {
    const input = entrada.current;
    if (!input || !activo) return;
    const e = { i: 0, l: 0, borra: false };
    // Milisegundos hasta el siguiente paso y cuándo toca
    let espera = 800;
    let vence = 0;
    let temporizador = 0;
    let enPantalla = false;

    const pintar = () => {
      input.placeholder = `${IDEAS[e.i].slice(0, e.l)}|`;
    };
    const programar = () => {
      vence = performance.now() + espera;
      temporizador = window.setTimeout(paso, espera);
    };
    function paso() {
      temporizador = 0;
      const idea = IDEAS[e.i];
      if (!e.borra) {
        e.l++;
        espera = 50;
        if (e.l >= idea.length) {
          e.borra = true;
          espera = 2100;
        }
      } else {
        e.l = Math.max(0, e.l - 2);
        espera = 22;
        if (e.l === 0) {
          e.borra = false;
          e.i = (e.i + 1) % IDEAS.length;
          espera = 450;
        }
      }
      pintar();
      programar();
    }
    const parar = () => {
      if (!temporizador) return;
      window.clearTimeout(temporizador);
      temporizador = 0;
      espera = Math.max(0, vence - performance.now());
    };
    const actualizar = () => {
      if (input.value || document.activeElement === input) {
        parar();
        input.placeholder = PLACEHOLDER;
      } else if (!enPantalla || document.hidden) {
        parar();
      } else if (!temporizador) {
        pintar();
        programar();
      }
    };

    const observador = new IntersectionObserver(([registro]) => {
      enPantalla = registro.isIntersecting;
      actualizar();
    });
    observador.observe(input);
    input.addEventListener("focus", actualizar);
    input.addEventListener("blur", actualizar);
    input.addEventListener("input", actualizar);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      window.clearTimeout(temporizador);
      observador.disconnect();
      input.removeEventListener("focus", actualizar);
      input.removeEventListener("blur", actualizar);
      input.removeEventListener("input", actualizar);
      document.removeEventListener("visibilitychange", actualizar);
      input.placeholder = PLACEHOLDER;
    };
  }, [entrada, activo]);
}

// La barra de escribir: cristal limpio tipo gota, con el botón dentro. Envía
// lo escrito como texto libre (de 3 a 80 caracteres); si falta, lo avisa
// debajo y vuelve al cuadro.
function Barra({ onElegir, ejemplos }: { onElegir: AlElegir; ejemplos: boolean }) {
  const id = useId();
  const entrada = useRef<HTMLInputElement>(null);
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  useEjemplos(entrada, ejemplos);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const limpio = texto.trim();
    if (limpio.length < LONGITUD_MINIMA_TEXTO_LIBRE) {
      setAviso(
        limpio
          ? `Escribe al menos ${LONGITUD_MINIMA_TEXTO_LIBRE} caracteres.`
          : "Escribe primero una tarea.",
      );
      entrada.current?.focus();
      return;
    }
    onElegir({ tipo: "texto-libre", texto: limpio });
  }

  return (
    <form className={styles.gota} onSubmit={enviar}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4z" />
      </svg>
      <label htmlFor={id} className="sr-only">
        Describe una tarea que te gustaría automatizar
      </label>
      <input
        ref={entrada}
        id={id}
        value={texto}
        onChange={(evento) => {
          setTexto(evento.target.value);
          setAviso("");
        }}
        maxLength={LONGITUD_MAXIMA_TEXTO_LIBRE}
        placeholder={PLACEHOLDER}
        autoComplete="off"
        enterKeyHint="send"
        aria-describedby={`${id}-aviso`}
      />
      <button type="submit" aria-label="Ver cómo funcionaría">
        <span className={styles.largo}>Ver cómo funcionaría</span>
        <span className={styles.corto}>Ver</span>
        <Flecha className="size-3.5" />
      </button>
      <p id={`${id}-aviso`} className={styles.aviso} aria-live="polite">
        {aviso}
      </p>
    </form>
  );
}

// Los seis procesos. Al señalar uno (puntero o foco), debajo aparece su
// explicación; los lectores de pantalla la oyen como descripción del botón.
function Pastillas({
  reducido,
  onElegir,
  onSenalar,
}: {
  reducido: boolean;
  onElegir: AlElegir;
  onSenalar: AlSenalar;
}) {
  const id = useId();
  const [elegido, setElegido] = useState(-1);
  // La explicación a la vista y si está cambiando (se funde en 150 ms)
  const [visto, setVisto] = useState(-1);
  const [cambia, setCambia] = useState(false);
  const objetivo = useRef(-1);
  const temporizador = useRef(0);

  useEffect(() => () => window.clearTimeout(temporizador.current), []);

  function explicar(k: number) {
    if (k === objetivo.current) return;
    objetivo.current = k;
    window.clearTimeout(temporizador.current);
    if (reducido) {
      setVisto(k);
      return;
    }
    setCambia(true);
    temporizador.current = window.setTimeout(() => {
      setVisto(k);
      setCambia(false);
    }, 150);
  }

  const proceso = visto >= 0 ? PROCESOS[visto] : null;

  return (
    <>
      <p className={styles.titulillo}>O elige uno de estos procesos</p>
      <div
        className={styles.pastillas}
        role="group"
        aria-label="Procesos de ejemplo"
        onPointerLeave={() => {
          onSenalar(null);
          explicar(elegido);
        }}
      >
        {PROCESOS.map((p, k) => (
          <button
            key={p.id}
            type="button"
            className={styles.pastilla}
            data-proceso={p.id}
            data-elegido={elegido === k || undefined}
            aria-describedby={`${id}-${k}`}
            onPointerEnter={(evento) => {
              explicar(k);
              onSenalar(evento.currentTarget);
            }}
            onFocus={() => explicar(k)}
            onClick={() => {
              setElegido(k);
              onElegir({ tipo: "tema", id: p.id, nombre: p.nombre });
            }}
          >
            <span className={styles.ic}>
              <Icono id={p.id} />
            </span>
            {p.nombre}
          </button>
        ))}
      </div>
      <div hidden>
        {PROCESOS.map((p, k) => (
          <span key={p.id} id={`${id}-${k}`}>
            {p.descripcion}
          </span>
        ))}
      </div>
      <div className={styles.explica} data-cambia={cambia || undefined} aria-hidden="true">
        {proceso ? (
          <>
            <span className={styles.ic}>
              <Icono id={proceso.id} />
            </span>
            <p>
              <b>{proceso.nombre}:</b> {proceso.descripcion}
            </p>
          </>
        ) : (
          <p>Pasa por un proceso para ver qué haría la IA.</p>
        )}
      </div>
    </>
  );
}

export function Menu({
  oculto,
  reducido,
  onElegir,
  onSenalar,
}: {
  oculto: boolean;
  reducido: boolean;
  onElegir: AlElegir;
  onSenalar: AlSenalar;
}) {
  return (
    <div className={styles.menu} data-oculto={oculto || undefined} inert={oculto}>
      <Barra onElegir={onElegir} ejemplos={!reducido && !oculto} />
      <Pastillas reducido={reducido} onElegir={onElegir} onSenalar={onSenalar} />
      <p className={styles.nota}>
        Es un ejemplo con datos ficticios: no se envía ningún mensaje ni se modifica ningún sistema
        real.
      </p>
    </div>
  );
}
