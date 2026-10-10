"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ParalajeRatonProps = {
  className?: string;
  children: ReactNode;
};

// Mueve ligeramente las capas del fondo según la posición del ratón. Solo en
// escritorio y sin movimiento reducido. Escribe las variables CSS --raton-x y
// --raton-y (de -1 a 1) sin volver a renderizar React; el CSS decide cuánto
// se desplaza cada capa.
export function ParalajeRaton({ className, children }: ParalajeRatonProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const escena = ref.current;
    const conRaton = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!escena || !conRaton.matches) return;

    let objetivoX = 0;
    let objetivoY = 0;
    let x = 0;
    let y = 0;
    let fotograma = 0;
    let visible = true;

    // Se acerca poco a poco a la posición del ratón y se detiene al llegar
    const pintar = () => {
      x += (objetivoX - x) * 0.05;
      y += (objetivoY - y) * 0.05;
      escena.style.setProperty("--raton-x", x.toFixed(4));
      escena.style.setProperty("--raton-y", y.toFixed(4));
      const enMarcha =
        Math.abs(objetivoX - x) + Math.abs(objetivoY - y) > 0.001;
      fotograma = enMarcha ? requestAnimationFrame(pintar) : 0;
    };

    const mover = (evento: PointerEvent) => {
      if (evento.pointerType !== "mouse" || !visible) return;
      objetivoX = (evento.clientX / window.innerWidth) * 2 - 1;
      objetivoY = (evento.clientY / window.innerHeight) * 2 - 1;
      if (!fotograma) fotograma = requestAnimationFrame(pintar);
    };

    // Sin trabajo mientras la portada no está a la vista
    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
    });

    observador.observe(escena);
    window.addEventListener("pointermove", mover, { passive: true });
    return () => {
      window.removeEventListener("pointermove", mover);
      observador.disconnect();
      cancelAnimationFrame(fotograma);
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
