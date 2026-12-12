"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type Pestana = { id: string; etiqueta: string; icono: ReactNode };

// Los tres agentes (WhatsApp, llamadas y a medida) en pestañas, para que la
// portada no los apile uno detrás de otro. Cada panel llega ya pintado del
// servidor; aquí solo se elige cuál se ve. Las escenas del motor empiezan
// solas cuando su panel aparece (las vigila con IntersectionObserver).
// Si la dirección trae #whatsapp, #llamadas o #medida, se abre esa pestaña.
export function AgentesPestanas({ pestanas, paneles }: { pestanas: Pestana[]; paneles: ReactNode[] }) {
  const [activa, setActiva] = useState(0);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const abrir = () => {
      const i = pestanas.findIndex((p) => "#" + p.id === location.hash);
      if (i >= 0) setActiva(i);
    };
    abrir();
    addEventListener("hashchange", abrir);
    return () => removeEventListener("hashchange", abrir);
  }, [pestanas]);

  const tecla = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = pestanas.length;
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % n;
    if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = n - 1;
    if (j < 0) return;
    e.preventDefault();
    setActiva(j);
    botones.current[j]?.focus();
  };

  return (
    <div className="ag-tabs">
      <div className="ag-list" role="tablist" aria-label="Agentes de Scila">
        {pestanas.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { botones.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-controls={`panel-${p.id}`}
            aria-selected={i === activa}
            tabIndex={i === activa ? 0 : -1}
            onClick={() => setActiva(i)}
            onKeyDown={(e) => tecla(e, i)}
          >
            {p.icono}
            {p.etiqueta}
          </button>
        ))}
      </div>
      {paneles.map((panel, i) => (
        <div key={pestanas[i].id} className="ag-panel" role="tabpanel" id={`panel-${pestanas[i].id}`} aria-labelledby={`tab-${pestanas[i].id}`} hidden={i !== activa}>
          {panel}
        </div>
      ))}
    </div>
  );
}
