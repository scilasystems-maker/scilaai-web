"use client";

import { useEffect, useState } from "react";

// Flechas de la fila de demos. Solo se ven cuando hay más demos de las que
// caben (en ordenador caben tres): con tres no sale nada y, al añadir la
// cuarta, aparecen solas. En el móvil la fila se desliza con el dedo.
export function FlechasDemos({ fila }: { fila: string }) {
  const [estado, setEstado] = useState({ hay: false, ini: true, fin: true });

  useEffect(() => {
    const el = document.getElementById(fila);
    if (!el) return;
    const medir = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEstado({ hay: max > 2, ini: el.scrollLeft <= 2, fin: el.scrollLeft >= max - 2 });
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", medir);
      ro.disconnect();
    };
  }, [fila]);

  const mover = (dir: 1 | -1) => {
    const el = document.getElementById(fila);
    const tarjeta = el?.querySelector("li");
    if (!el || !tarjeta) return;
    const hueco = parseFloat(getComputedStyle(el).columnGap) || 0;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (tarjeta.getBoundingClientRect().width + hueco), behavior: quieto ? "auto" : "smooth" });
  };

  if (!estado.hay) return null;
  return (
    <div className="demos-fl">
      <button type="button" aria-controls={fila} aria-label="Demos anteriores" disabled={estado.ini} onClick={() => mover(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <button type="button" aria-controls={fila} aria-label="Más demos" disabled={estado.fin} onClick={() => mover(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
    </div>
  );
}
