"use client";

import { useEffect } from "react";

// Efecto del pie (30-12-2026): al llegar abajo, todo el pie (letras, logo y botones de
// redes) cae desde arriba dando tumbos, como un edificio que se derrumba, y se queda
// ordenado en su sitio. Va por grupos (cada columna y la franja legal): cada uno cae
// cuando se ve. Sin JavaScript o con «reducir movimiento», el pie se ve normal y quieto.
// Si un grupo ya está a la vista al cargar la página, se queda quieto (para no ver
// el texto desaparecer y volver a caer).
const DURACION_MS = 2600; // el último trozo en caer (retrasos + 0,95 s de caída), con margen

export function DerrumbePie() {
  useEffect(() => {
    const pie = document.querySelector<HTMLElement>("footer.pie-derrumbe");
    if (!pie || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const grupos = Array.from(pie.querySelectorAll<HTMLElement>(".grupo-d"));
    const temporizadores: number[] = [];
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          const g = e.target as HTMLElement;
          io.unobserve(g);
          g.dataset.cae = "";
          temporizadores.push(window.setTimeout(() => (g.dataset.fin = ""), DURACION_MS));
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.2 },
    );

    for (const g of grupos) {
      if (g.getBoundingClientRect().top < window.innerHeight) g.dataset.fin = "";
      else io.observe(g);
    }
    pie.dataset.derrumbe = "listo";

    return () => {
      io.disconnect();
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  return null;
}
