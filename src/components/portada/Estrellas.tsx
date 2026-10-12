"use client";

import { useEffect, useRef } from "react";
import { azarConSemilla } from "@/lib/azar";

type Estrella = {
  x: number; // donde nace, fracción del ancho
  y: number; // donde nace, fracción del alto
  vx: number; // deriva mientras está encendida, px/s
  vy: number;
  nacimiento: number; // ms
  vida: number; // ms
  entrada: number; // ms que tarda en encenderse
  salida: number; // ms que tarda en apagarse
  radio: number; // px
  brillo: number; // opacidad máxima
  apagado: number; // cuánto pierde al titilar (0–1)
  periodo: number; // ms del titileo
  fase: number; // rad
  lavanda: boolean;
};

// Una estrella por cada AREA px² de lienzo, hasta MAXIMO. Se crean todas y se
// dibujan las primeras: la densidad es la misma en cualquier pantalla.
const AREA = 3200;
const MAXIMO = 420;

// Cada vez que nace, una estrella cambia de sitio, de rumbo y de ritmo. Casi
// todas son finas y tenues y hay más arriba; al acercarse a la luz las apaga
// la máscara del lienzo. A veces tarda un poco en reaparecer.
function nacer(e: Estrella, azar: () => number, ahora: number) {
  const tamano = azar() ** 3;
  const rumbo = azar() * Math.PI * 2;
  const velocidad = 1.2 + azar() * 3.3;
  e.x = azar();
  e.y = azar() ** 1.7;
  e.vx = Math.cos(rumbo) * velocidad;
  e.vy = Math.sin(rumbo) * velocidad;
  e.vida = 9000 + azar() * 17000;
  e.entrada = e.vida * (0.15 + azar() * 0.2);
  e.salida = e.vida * (0.2 + azar() * 0.2);
  e.nacimiento = ahora + azar() * 2500;
  e.radio = 0.3 + tamano * 0.95;
  e.brillo = 0.25 + tamano * 0.55 + azar() * 0.2;
  e.apagado = 0.3 + azar() * 0.6;
  e.periodo = 2800 + azar() * 6400;
  e.fase = azar() * Math.PI * 2;
  e.lavanda = azar() < 0.18;
}

// Al empezar, cada estrella está en un momento distinto de su vida: el cielo
// no se enciende de golpe ni se renueva al compás
function crearEstrellas(azar: () => number, ahora: number): Estrella[] {
  return Array.from({ length: MAXIMO }, () => {
    const e = {} as Estrella;
    nacer(e, azar, ahora);
    e.nacimiento = ahora - azar() * e.vida;
    return e;
  });
}

const suavizar = (t: number) => t * t * (3 - 2 * t);

type EstrellasProps = {
  className?: string;
};

// Cielo de estrellas con ciclo de vida: cada una aparece, brilla titilando a
// su ritmo mientras deriva despacio, se apaga y reaparece en otro lugar. Un
// canvas pequeño en lugar de cientos de elementos animados. Se pinta a 30
// fotogramas por segundo (20 en táctil), se para fuera de pantalla o con la
// pestaña oculta y, con movimiento reducido, se dibuja una sola vez y quieto.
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
    const azar = azarConSemilla(1987);
    const estrellas = crearEstrellas(azar, performance.now());

    let ancho = 0;
    let alto = 0;
    let escala = 1;
    let visibles = 0;
    let fotograma = 0;
    let ultimo = 0;
    let enPantalla = true;
    let pausadoDesde = performance.now();

    const pintar = (ahora: number) => {
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      contexto.clearRect(0, 0, ancho, alto);
      for (let i = 0; i < visibles; i++) {
        const e = estrellas[i];
        let edad = ahora - e.nacimiento;
        if (animar && edad >= e.vida) {
          nacer(e, azar, ahora);
          edad = ahora - e.nacimiento;
        }
        if (edad < 0) continue; // apagada, a punto de reaparecer

        // Quieta y encendida con movimiento reducido
        const encendido = animar
          ? suavizar(Math.min(1, edad / e.entrada, (e.vida - edad) / e.salida))
          : 1;
        const deriva = animar ? edad / 1000 : 0;
        const onda = 0.5 + 0.5 * Math.sin((animar ? ahora / e.periodo : 0) * Math.PI * 2 + e.fase);
        const x = e.x * ancho + e.vx * deriva;
        const y = e.y * alto + e.vy * deriva;

        contexto.globalAlpha = e.brillo * encendido * (1 - e.apagado * onda);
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

    // Mientras está parado, el ciclo de vida se congela: al volver a la
    // portada no renacen todas las estrellas a la vez
    const actualizar = () => {
      const enMarcha = animar && enPantalla && !document.hidden;
      if (enMarcha && !fotograma) {
        const pausa = performance.now() - pausadoDesde;
        for (const e of estrellas) e.nacimiento += pausa;
        fotograma = requestAnimationFrame(bucle);
      } else if (!enMarcha && fotograma) {
        cancelAnimationFrame(fotograma);
        fotograma = 0;
        pausadoDesde = performance.now();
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
      pintar(performance.now());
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
