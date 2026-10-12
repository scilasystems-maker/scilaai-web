"use client";

import { useEffect, useRef } from "react";
import { azarConSemilla } from "@/lib/azar";

type Estrella = {
  x: number; // fracción del ancho
  y: number; // fracción del alto
  radio: number; // px
  brillo: number; // opacidad máxima
  apagado: number; // cuánto pierde al titilar (0–1)
  periodo: number; // ms
  fase: number; // rad
  lavanda: boolean;
};

// Una estrella por cada AREA px² de lienzo, hasta MAXIMO. Se crean todas y se
// dibujan las primeras: la densidad es la misma en cualquier pantalla.
const AREA = 3200;
const MAXIMO = 420;

// Siempre las mismas estrellas. Casi todas finas y tenues, más densas arriba.
function crearEstrellas(): Estrella[] {
  const azar = azarConSemilla(1987);
  return Array.from({ length: MAXIMO }, () => {
    const tamano = azar() ** 3;
    return {
      x: azar(),
      y: azar() ** 1.7,
      radio: 0.3 + tamano * 0.95,
      brillo: 0.25 + tamano * 0.55 + azar() * 0.2,
      apagado: 0.3 + azar() * 0.6,
      periodo: 2800 + azar() * 6400,
      fase: azar() * Math.PI * 2,
      lavanda: azar() < 0.18,
    };
  });
}

type EstrellasProps = {
  className?: string;
};

// Cielo de estrellas que titilan, cada una a su ritmo. Un canvas pequeño en
// lugar de cientos de elementos animados: titilar con CSS obligaría al
// navegador a repintar el SVG entero en cada fotograma. Se pinta a 30
// fotogramas por segundo (20 en táctil, de sobra para un titileo lento), se
// para fuera de pantalla o con la pestaña oculta y, con movimiento reducido,
// se dibuja una sola vez.
export function Estrellas({ className }: EstrellasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const lienzo = ref.current;
    const contexto = lienzo?.getContext("2d");
    if (!lienzo || !contexto) return;

    const animar = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    const tactil = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const intervalo = 1000 / (tactil ? 20 : 30);
    const estilo = getComputedStyle(lienzo);
    const blanco = estilo.getPropertyValue("--color-blanco").trim();
    const lavanda = estilo.getPropertyValue("--color-lavanda").trim();
    const estrellas = crearEstrellas();

    let ancho = 0;
    let alto = 0;
    let escala = 1;
    let visibles = 0;
    let fotograma = 0;
    let ultimo = 0;
    let enPantalla = true;

    const pintar = (tiempo: number) => {
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      contexto.clearRect(0, 0, ancho, alto);
      for (let i = 0; i < visibles; i++) {
        const e = estrellas[i];
        const onda = 0.5 + 0.5 * Math.sin((tiempo / e.periodo) * Math.PI * 2 + e.fase);
        const x = e.x * ancho;
        const y = e.y * alto;
        contexto.globalAlpha = e.brillo * (1 - e.apagado * onda);
        contexto.fillStyle = e.lavanda ? lavanda : blanco;
        if (e.radio < 0.7) {
          contexto.fillRect(x - e.radio, y - e.radio, e.radio * 2, e.radio * 2);
        } else {
          contexto.beginPath();
          contexto.arc(x, y, e.radio, 0, Math.PI * 2);
          contexto.fill();
        }
      }
    };

    const bucle = (ahora: number) => {
      fotograma = requestAnimationFrame(bucle);
      if (ahora - ultimo < intervalo) return;
      ultimo = ahora;
      pintar(ahora);
    };

    const actualizar = () => {
      const enMarcha = animar && enPantalla && !document.hidden;
      if (enMarcha && !fotograma) {
        fotograma = requestAnimationFrame(bucle);
      } else if (!enMarcha && fotograma) {
        cancelAnimationFrame(fotograma);
        fotograma = 0;
      }
    };

    // Resolución de la pantalla hasta 2×: más no se aprecia en puntos tan finos
    const medir = () => {
      escala = Math.min(window.devicePixelRatio || 1, 2);
      ancho = lienzo.clientWidth;
      alto = lienzo.clientHeight;
      lienzo.width = Math.round(ancho * escala);
      lienzo.height = Math.round(alto * escala);
      visibles = Math.min(MAXIMO, Math.round((ancho * alto) / AREA));
      pintar(animar ? performance.now() : 0);
      lienzo.dataset.listo = "";
    };

    const observadorTamano = new ResizeObserver(medir);
    const observadorVisible = new IntersectionObserver(([entrada]) => {
      enPantalla = entrada.isIntersecting;
      actualizar();
    });

    observadorTamano.observe(lienzo);
    observadorVisible.observe(lienzo);
    document.addEventListener("visibilitychange", actualizar);
    return () => {
      observadorTamano.disconnect();
      observadorVisible.disconnect();
      document.removeEventListener("visibilitychange", actualizar);
      cancelAnimationFrame(fotograma);
    };
  }, []);

  return <canvas ref={ref} className={className} />;
}
