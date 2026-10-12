"use client";

import { useEffect } from "react";
import estilos from "./Cristal.module.css";

// El brillo de los botones de cristal sigue ligeramente al cursor. Un solo
// oyente para toda la web: escribe --reflejo-x y --reflejo-y (de -1 a 1) en el
// cristal que hay bajo el ratón, sin volver a renderizar React. El CSS solo
// los usa mientras el ratón está encima, así que no hace falta borrarlos al
// salir. Solo con ratón y sin movimiento reducido.
export function ReflejoCristal() {
  useEffect(() => {
    const conRaton = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!conRaton.matches) return;

    const selector = `.${CSS.escape(estilos.cristal)}`;

    const mover = (evento: PointerEvent) => {
      if (evento.pointerType !== "mouse" || !(evento.target instanceof Element)) {
        return;
      }
      const cristal = evento.target.closest<HTMLElement>(selector);
      if (!cristal) return;
      const caja = cristal.getBoundingClientRect();
      const x = ((evento.clientX - caja.left) / caja.width) * 2 - 1;
      const y = ((evento.clientY - caja.top) / caja.height) * 2 - 1;
      cristal.style.setProperty("--reflejo-x", x.toFixed(3));
      cristal.style.setProperty("--reflejo-y", y.toFixed(3));
    };

    document.addEventListener("pointermove", mover, { passive: true });
    return () => document.removeEventListener("pointermove", mover);
  }, []);

  return null;
}
