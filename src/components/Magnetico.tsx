"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

// Desplazamiento máximo hacia el cursor, en píxeles
const MAXIMO_X = 6;
const MAXIMO_Y = 4;

type MagneticoProps = {
  children: ReactNode;
};

// Atrae ligeramente su contenido hacia el cursor. Solo con ratón y sin
// movimiento reducido; mueve con `translate` sin volver a renderizar React.
export function Magnetico({ children }: MagneticoProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const caja = useRef<DOMRect | null>(null);

  function permitido(evento: PointerEvent) {
    return (
      evento.pointerType === "mouse" &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    );
  }

  function entrar(evento: PointerEvent<HTMLSpanElement>) {
    if (permitido(evento)) caja.current = evento.currentTarget.getBoundingClientRect();
  }

  function mover(evento: PointerEvent<HTMLSpanElement>) {
    const r = caja.current;
    if (!r || !ref.current || !permitido(evento)) return;
    const x = ((evento.clientX - r.left) / r.width - 0.5) * 2 * MAXIMO_X;
    const y = ((evento.clientY - r.top) / r.height - 0.5) * 2 * MAXIMO_Y;
    ref.current.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }

  function salir() {
    caja.current = null;
    if (ref.current) ref.current.style.translate = "";
  }

  return (
    <span
      ref={ref}
      onPointerEnter={entrar}
      onPointerMove={mover}
      onPointerLeave={salir}
      className="inline-flex transition-[translate] duration-300 ease-out"
    >
      {children}
    </span>
  );
}
