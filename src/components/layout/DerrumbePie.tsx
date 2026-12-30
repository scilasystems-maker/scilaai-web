"use client";

import { useEffect } from "react";

// Efecto del pie (30-12-2026): mientras bajas, todo el pie (letras, logo, iconos y
// botones de redes) está tirado en el suelo, girado y amontonado como escombros. Cuando
// se ve entero, cada pieza se levanta y vuela a su sitio, primero las de abajo, como un
// edificio que se vuelve a montar.
// - El «suelo» es el final de las columnas en el ordenador y el final de cada bloque en
//   el móvil; la franja legal tiene el suyo.
// - Sin JavaScript o con «reducir movimiento», el pie se ve normal y quieto.
// - Si un bloque ya se ve al cargar la página, se queda quieto (no se cae delante de ti).
// La posición de cada pieza en el montón se calcula aquí (variables --dx, --dy, --r y
// el retraso --dl); el movimiento va en «derrumbe» de globals.css.
const ESPERA_MS = 700; // el montón se queda quieto un momento, a la vista, antes de levantarse
const SUBIDA_MS = 950; // lo que tarda cada pieza en volver a su sitio

// Azar fijo: siempre el mismo montón para la misma pieza
const azar = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function DerrumbePie() {
  useEffect(() => {
    const pie = document.querySelector<HTMLElement>("footer.pie-derrumbe");
    if (!pie || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const rejilla = pie.querySelector<HTMLElement>(".pie-rejilla");
    const ancho = matchMedia("(min-width: 1024px)").matches;
    const sueloDe = (g: HTMLElement) => (ancho && rejilla?.contains(g) ? rejilla : g);

    const pendientes = Array.from(pie.querySelectorAll<HTMLElement>(".grupo-d")).filter((g) => {
      if (g.getBoundingClientRect().top < window.innerHeight) {
        g.dataset.fin = "";
        return false;
      }
      return true;
    });
    if (!pendientes.length) return;

    // 1) Letras en bloque para poder moverlas, y se mide dónde está cada pieza
    pie.dataset.derrumbe = "midiendo";
    const porSuelo = new Map<HTMLElement, HTMLElement[]>();
    const medidas: { g: HTMLElement; piezas: { p: HTMLElement; dy: number; k: number }[]; maxDy: number }[] = [];
    let k = 0;
    for (const g of pendientes) {
      const suelo = sueloDe(g);
      if (!porSuelo.has(suelo)) porSuelo.set(suelo, []);
      porSuelo.get(suelo)!.push(g);
      const fondo = suelo.getBoundingClientRect().bottom - 4;
      let maxDy = 1;
      const piezas = Array.from(g.querySelectorAll<HTMLElement>(".l")).map((p) => {
        k += 1;
        const dy = fondo - p.getBoundingClientRect().bottom - azar(k) * 26; // un poco amontonadas
        maxDy = Math.max(maxDy, dy);
        return { p, dy, k };
      });
      medidas.push({ g, piezas, maxDy });
    }

    // 2) Cada pieza, a su sitio en el montón (y su turno para levantarse: primero las de abajo)
    for (const { g, piezas, maxDy } of medidas) {
      let ultimo = 0;
      for (const { p, dy, k: n } of piezas) {
        const dl = Math.round((Math.max(0, dy) / maxDy) * 650 + azar(n * 5.3) * 320);
        ultimo = Math.max(ultimo, dl);
        p.style.setProperty("--dx", `${((azar(n * 3.1) - 0.5) * 90).toFixed(1)}px`);
        p.style.setProperty("--dy", `${dy.toFixed(1)}px`);
        p.style.setProperty("--r", `${((azar(n * 7.7) - 0.5) * 220).toFixed(0)}deg`);
        p.style.setProperty("--dl", `${dl}ms`);
      }
      g.dataset.dura = String(ultimo + SUBIDA_MS + 100);
    }
    pie.dataset.derrumbe = "listo";

    // 3) Cuando el suelo (donde está el montón) ya se ve, con un poco de margen por debajo,
    //    sus bloques se levantan. El margen nunca es mayor que lo que queda de página por
    //    debajo de ese suelo, para que siempre se pueda llegar (la franja legal está al final
    //    del todo). Mientras el suelo está en pantalla se mira su posición al hacer scroll.
    const temporizadores: number[] = [];
    const limpiezas: (() => void)[] = [];
    porSuelo.forEach((grupos, suelo) => {
      const debajo = document.documentElement.scrollHeight - (suelo.getBoundingClientRect().bottom + window.scrollY);
      const margen = Math.max(0, Math.min(window.innerHeight * 0.06, debajo - 4));
      let marco = 0;
      let hecho = false;
      const levantar = () => {
        hecho = true;
        quitar();
        for (const g of grupos) {
          temporizadores.push(
            window.setTimeout(() => {
              g.dataset.cae = "";
              temporizadores.push(window.setTimeout(() => (g.dataset.fin = ""), Number(g.dataset.dura)));
            }, ESPERA_MS),
          );
        }
      };
      const mirar = () => {
        marco = 0;
        if (!hecho && suelo.getBoundingClientRect().bottom <= window.innerHeight - margen + 2) levantar();
      };
      const alMover = () => {
        if (!marco) marco = requestAnimationFrame(mirar);
      };
      const quitar = () => {
        io.disconnect();
        window.removeEventListener("scroll", alMover);
        window.removeEventListener("resize", alMover);
        if (marco) cancelAnimationFrame(marco);
      };
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
          window.addEventListener("scroll", alMover, { passive: true });
          window.addEventListener("resize", alMover);
          mirar();
        } else {
          window.removeEventListener("scroll", alMover);
          window.removeEventListener("resize", alMover);
        }
      });
      io.observe(suelo);
      limpiezas.push(quitar);
    });

    return () => {
      limpiezas.forEach((quitar) => quitar());
      temporizadores.forEach(clearTimeout);
    };
  }, []);

  return null;
}
