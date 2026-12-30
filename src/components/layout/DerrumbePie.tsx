"use client";

import { useEffect } from "react";

// Efecto del pie (30-12-2026), como un edificio que se cae y se vuelve a levantar:
//   1. De pie: al llegar, el pie se ve normal.
//   2. Tiembla un momento.
//   3. Se derrumba: cada pieza (letras, logo, iconos y botones de redes) cae al suelo
//      cada vez más rápido, girando, y rebota un poco al llegar.
//   4. Los escombros se quedan quietos en el suelo un momento.
//   5. Se recompone: cada pieza vuelve a su sitio, primero las de abajo.
// El «suelo» es el final de las columnas en el ordenador y el final de cada bloque en el
// móvil; la franja legal tiene el suyo. Empieza cuando ese suelo se ve. Una vez por visita
// y unos 2,5 segundos en total, para no hacer esperar a quien busca un enlace del pie.
// Sin JavaScript o con «reducir movimiento», el pie se queda quieto.
// Aquí se mide dónde cae cada pieza (variables --dx, --dy, --r, --rebote y los tiempos
// --dd, --dc y --dl); los movimientos van en «derrumbe» de globals.css.
const DE_PIE_MS = 250; // se ve normal antes de temblar
const TEMBLOR_MS = 250;
const ESCOMBROS_MS = 350; // quieto en el suelo antes de recomponerse
const SUBIDA_MS = 650; // lo que tarda cada pieza en volver a su sitio

// Azar fijo: cada pieza cae siempre igual
const azar = (n: number) => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function DerrumbePie() {
  useEffect(() => {
    const pie = document.querySelector<HTMLElement>("footer.pie-derrumbe");
    if (!pie || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const rejilla = pie.querySelector<HTMLElement>(".pie-rejilla");
    const temporizadores: number[] = [];
    const despues = (ms: number, hacer: () => void) => {
      temporizadores.push(window.setTimeout(hacer, ms));
    };

    // Mide el montón justo antes de caer (así vale aunque la página haya cambiado de
    // tamaño) y devuelve cuánto tardan la caída y la subida del grupo.
    const preparar = (g: HTMLElement, suelo: HTMLElement, semilla: number) => {
      g.dataset.activo = ""; // letras en bloque para poder moverlas
      const fondo = suelo.getBoundingClientRect().bottom - 4;
      const piezas = Array.from(g.querySelectorAll<HTMLElement>(".l"));
      const dys = piezas.map((p, i) => fondo - p.getBoundingClientRect().bottom - azar(semilla + i) * 26);
      const maxDy = Math.max(1, ...dys);
      let caida = 0;
      let subida = 0;
      piezas.forEach((p, i) => {
        const n = semilla + i;
        const dy = Math.max(0, dys[i]);
        const h = dy / maxDy; // 0 abajo, 1 arriba
        const dd = Math.round(h * 100 + azar(n * 2.3) * 120); // lo de abajo cede antes
        const dc = Math.round(340 + Math.sqrt(dy / 400) * 280); // más alto, más tarda en caer
        const dl = Math.round(h * 300 + azar(n * 5.3) * 120); // y vuelve más tarde
        caida = Math.max(caida, dd + dc);
        subida = Math.max(subida, dl + SUBIDA_MS);
        p.style.setProperty("--dx", `${((azar(n * 3.1) - 0.5) * 90).toFixed(1)}px`);
        p.style.setProperty("--dy", `${dys[i].toFixed(1)}px`);
        p.style.setProperty("--r", `${((azar(n * 7.7) - 0.5) * 220).toFixed(0)}deg`);
        p.style.setProperty("--rebote", `${Math.min(14, dy * 0.08).toFixed(1)}px`);
        p.style.setProperty("--dd", `${dd}ms`);
        p.style.setProperty("--dc", `${dc}ms`);
        p.style.setProperty("--dl", `${dl}ms`);
      });
      return { caida, subida };
    };

    const derrumbar = (grupos: HTMLElement[], suelo: HTMLElement) => {
      despues(DE_PIE_MS, () => {
        grupos.forEach((g) => (g.dataset.fase = "tiembla"));
        despues(TEMBLOR_MS, () => {
          grupos.forEach((g, k) => {
            const { caida, subida } = preparar(g, suelo, (k + 1) * 1000);
            g.dataset.fase = "cae";
            despues(caida + ESCOMBROS_MS, () => {
              g.dataset.fase = "sube";
              despues(subida + 50, () => {
                delete g.dataset.fase;
                delete g.dataset.activo;
              });
            });
          });
        });
      });
    };

    // Grupos por suelo: en el ordenador, todas las columnas caen juntas al suelo común
    const ancho = matchMedia("(min-width: 1024px)").matches;
    const porSuelo = new Map<HTMLElement, HTMLElement[]>();
    for (const g of Array.from(pie.querySelectorAll<HTMLElement>(".grupo-d"))) {
      const suelo = ancho && rejilla?.contains(g) ? rejilla : g;
      if (!porSuelo.has(suelo)) porSuelo.set(suelo, []);
      porSuelo.get(suelo)!.push(g);
    }

    // Empieza cuando el suelo se ve, con un poco de margen por debajo (nunca más de lo que
    // queda de página por debajo, para que siempre se pueda llegar: la franja legal está al
    // final del todo). Mientras el suelo está en pantalla se mira su posición al hacer scroll.
    const limpiezas: (() => void)[] = [];
    porSuelo.forEach((grupos, suelo) => {
      const debajo = document.documentElement.scrollHeight - (suelo.getBoundingClientRect().bottom + window.scrollY);
      const margen = Math.max(0, Math.min(window.innerHeight * 0.06, debajo - 4));
      let marco = 0;
      let hecho = false;
      let escuchando = false;
      const alMover = () => {
        if (!marco) marco = requestAnimationFrame(mirar);
      };
      const escuchar = (si: boolean) => {
        if (si === escuchando) return;
        escuchando = si;
        if (si) {
          window.addEventListener("scroll", alMover, { passive: true });
          window.addEventListener("resize", alMover);
        } else {
          window.removeEventListener("scroll", alMover);
          window.removeEventListener("resize", alMover);
        }
      };
      const io = new IntersectionObserver(([e]) => {
        escuchar(e.isIntersecting);
        if (e.isIntersecting) mirar();
      });
      const quitar = () => {
        io.disconnect();
        escuchar(false);
        if (marco) cancelAnimationFrame(marco);
      };
      function mirar() {
        marco = 0;
        if (hecho || suelo.getBoundingClientRect().bottom > window.innerHeight - margen + 2) return;
        hecho = true;
        quitar();
        derrumbar(grupos, suelo);
      }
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
