"use client";

import { useId, useRef, useState, type ReactNode } from "react";

// Pestañas accesibles (flechas, Inicio y Fin). El contenido de cada pestaña
// llega ya pintado desde el servidor; aquí solo se elige cuál se ve.
export type Pestana = { id: string; etiqueta: ReactNode; contenido: ReactNode };

export function Pestanas({
  pestanas,
  etiqueta,
  vertical = false,
  className = "",
  claseLista = "",
}: {
  pestanas: Pestana[];
  etiqueta: string;
  vertical?: boolean;
  className?: string;
  claseLista?: string;
}) {
  const [activa, setActiva] = useState(0);
  const base = useId();
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  function mover(e: React.KeyboardEvent, i: number) {
    const siguiente = vertical ? "ArrowDown" : "ArrowRight";
    const anterior = vertical ? "ArrowUp" : "ArrowLeft";
    let n = -1;
    if (e.key === siguiente) n = (i + 1) % pestanas.length;
    else if (e.key === anterior) n = (i - 1 + pestanas.length) % pestanas.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = pestanas.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setActiva(n);
    botones.current[n]?.focus();
  }

  return (
    <div className={`${vertical ? "grid gap-8 lg:grid-cols-[17rem_1fr] lg:gap-12" : ""} ${className}`}>
      <div
        role="tablist"
        aria-label={etiqueta}
        aria-orientation={vertical ? "vertical" : "horizontal"}
        className={
          claseLista ||
          (vertical
            ? "sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
            : "sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0")
        }
      >
        {pestanas.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              botones.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${base}-t-${p.id}`}
            aria-selected={activa === i}
            aria-controls={`${base}-p-${p.id}`}
            tabIndex={activa === i ? 0 : -1}
            onClick={() => setActiva(i)}
            onKeyDown={(e) => mover(e, i)}
            className={
              vertical
                ? "shrink-0 rounded-xl px-4 py-3 text-left font-semibold text-muted transition-colors hover:text-ink aria-selected:bg-raised aria-selected:text-ink aria-selected:shadow-[inset_3px_0_0_var(--c-brand)] max-lg:aria-selected:shadow-[inset_0_-2px_0_var(--c-brand)] lg:w-full"
                : "shrink-0 rounded-full border border-line px-4 py-2.5 font-semibold text-muted transition-colors hover:text-ink aria-selected:border-ink aria-selected:bg-ink aria-selected:text-bg"
            }
          >
            {p.etiqueta}
          </button>
        ))}
      </div>
      {pestanas.map((p, i) => (
        <div
          key={p.id}
          role="tabpanel"
          id={`${base}-p-${p.id}`}
          aria-labelledby={`${base}-t-${p.id}`}
          hidden={activa !== i}
          tabIndex={0}
          className={`${vertical ? "" : "mt-10"} outline-none`}
        >
          <div className={activa === i ? "aparece" : undefined}>{p.contenido}</div>
        </div>
      ))}
    </div>
  );
}
