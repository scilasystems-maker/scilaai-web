"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Fotogramas seguidos sin scroll para dar la página por quieta
const FOTOGRAMAS_QUIETA = 6;

// GSAP y la coreografía van en un archivo aparte, fuera de la carga inicial:
// se descarga cuando el navegador queda libre. Después se espera a que la
// página esté quieta, porque crear un `pin` obliga a ScrollTrigger a llevar la
// página a 0 y devolverla, y eso cortaría a medio camino el scroll suave de los
// enlaces (#contacto, #intelligent) o la inercia del dedo en el móvil.
//
// El alto de la escena fija ya está reservado en el CSS, así que al cargar no
// se mueve nada.
export function CargadorPasos({
  className,
  children,
}: {
  className: string;
  children: ReactNode;
}) {
  const pasos = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemento = pasos.current;
    const seccion = elemento?.closest("section");
    if (!elemento || !seccion) return;
    // Se mira ahora y no al llegar el archivo: para entonces ya se puede
    // haber bajado de golpe hasta la escena
    const desdeArriba = elemento.getBoundingClientRect().top > 0;
    let desmontado = false;
    let fotograma = 0;
    let deshacer: (() => void) | undefined;

    const arrancar = async () => {
      if (desmontado) return;
      const { iniciarCoreografia } = await import("./coreografia");
      let y = window.scrollY;
      let quietos = 0;
      const mirar = () => {
        if (desmontado) return;
        quietos = window.scrollY === y ? quietos + 1 : 0;
        y = window.scrollY;
        if (quietos < FOTOGRAMAS_QUIETA) fotograma = requestAnimationFrame(mirar);
        else deshacer = iniciarCoreografia(seccion, desdeArriba);
      };
      mirar();
    };

    // Safari aún no tiene requestIdleCallback
    if ("requestIdleCallback" in window) {
      requestIdleCallback(() => void arrancar(), { timeout: 2000 });
    } else {
      setTimeout(() => void arrancar(), 300);
    }

    return () => {
      desmontado = true;
      cancelAnimationFrame(fotograma);
      deshacer?.();
    };
  }, []);

  return (
    <div ref={pasos} className={className}>
      {children}
    </div>
  );
}
