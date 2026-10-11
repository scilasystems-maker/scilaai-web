"use client";

import { useEffect, useRef } from "react";
import { crearParticulas, dibujarNucleo, leerPaleta } from "./nucleo";

// El núcleo principal en pequeño: representa la etapa «Sistema inteligente»
// del mapa. Gira solo mientras se ve; sin movimiento, se dibuja una vez.
export function MiniNucleo({
  radio,
  reducido,
  className,
}: {
  radio: number;
  reducido: boolean;
  className?: string;
}) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  // El halo y los anillos llegan a 1,8 veces el radio
  const lado = Math.ceil(radio * 3.6);

  useEffect(() => {
    const canvas = lienzo.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const paleta = leerPaleta(canvas);
    const particulas = crearParticulas(44);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(lado * dpr);
    canvas.height = Math.round(lado * dpr);

    let fotograma = 0;
    let ultimo = 0;
    let tiempo = 0;
    const dibujar = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, lado, lado);
      dibujarNucleo(ctx, paleta, particulas, {
        cx: lado / 2,
        cy: lado / 2,
        radio,
        tiempo,
        giro: tiempo * 0.35,
        energia: 1.2,
        pulso: null,
      });
    };
    const bucle = (ahora: number) => {
      tiempo += ultimo ? Math.min((ahora - ultimo) / 1000, 0.05) : 0;
      ultimo = ahora;
      dibujar();
      fotograma = requestAnimationFrame(bucle);
    };

    dibujar();
    if (reducido) return;
    const observador = new IntersectionObserver(([entrada]) => {
      cancelAnimationFrame(fotograma);
      fotograma = 0;
      ultimo = 0;
      if (entrada.isIntersecting) fotograma = requestAnimationFrame(bucle);
    });
    observador.observe(canvas);
    return () => {
      cancelAnimationFrame(fotograma);
      observador.disconnect();
    };
  }, [lado, radio, reducido]);

  return (
    <canvas
      ref={lienzo}
      aria-hidden="true"
      className={className}
      style={{ width: lado, height: lado }}
    />
  );
}
