"use client";

import { useEffect, useRef, useState } from "react";
import type { IdTema, Tema } from "./esquema";
import {
  crearParticulas,
  dibujarConexiones,
  dibujarEspina,
  dibujarNucleo,
  leerPaleta,
  type Punto,
} from "./nucleo";
import styles from "./Discovery.module.css";

type Lado = "derecha" | "izquierda" | "abajo";

type Disposicion = {
  modo: "constelacion" | "espina";
  alto: number;
  nucleo: Punto & { radio: number };
  nodos: (Punto & { lado: Lado })[];
};

// Ángulo de cada tema alrededor del núcleo, en el orden de TEMAS (grados,
// 0 = derecha y en el sentido de las agujas del reloj): tres a la izquierda
// y tres a la derecha, de arriba abajo, en el mismo orden que el teclado.
// «Otro proceso» va aparte, debajo del núcleo.
const ANGULOS = [218, 180, 142, 322, 0, 38];

// Por debajo de este ancho, los temas pasan a dos columnas bajo el núcleo
const ANCHO_CONSTELACION = 900;

// Altura de un tema con la etiqueta debajo del punto («Otro proceso»)
const ALTO_TEMA_ABAJO = 64;

function calcularDisposicion(
  ancho: number,
  altoPantalla: number,
  compacto: boolean,
): Disposicion {
  if (ancho >= ANCHO_CONSTELACION) {
    // El núcleo crece con la pantalla, pero deja espacio a las conexiones:
    // los temas quedan lejos y las líneas se leen como un sistema de nodos
    const grande = Math.max(
      120,
      Math.min(200, altoPantalla * 0.2 - 28, ancho / 2 - 440),
    );
    const radio = compacto ? Math.min(100, grande) : grande;
    const rx = Math.min(ancho / 2 - 230, radio + (compacto ? 250 : 290));
    const ry = radio + (compacto ? 70 : 110);
    // Los temas de arriba no deben salirse del escenario
    const alturaLateral = ry * Math.sin((38 * Math.PI) / 180);
    const nucleo = {
      x: ancho / 2,
      y: Math.max(radio, alturaLateral) + 26,
      radio,
    };
    // «Otro proceso», bien separado bajo el núcleo
    const otro = {
      x: nucleo.x,
      y: nucleo.y + radio + (compacto ? 70 : 90),
      lado: "abajo" as const,
    };
    return {
      modo: "constelacion",
      alto: otro.y - 18 + ALTO_TEMA_ABAJO + 8,
      nucleo,
      nodos: [
        ...ANGULOS.map((grados) => {
          const angulo = (grados * Math.PI) / 180;
          return {
            x: nucleo.x + rx * Math.cos(angulo),
            y: nucleo.y + ry * Math.sin(angulo),
            lado: (Math.cos(angulo) < 0 ? "izquierda" : "derecha") as Lado,
          };
        }),
        otro,
      ],
    };
  }

  // Espina: núcleo arriba y los temas en dos columnas a ambos lados de una
  // línea central; así caben todos en la primera pantalla del móvil
  const radio = compacto ? 64 : Math.min(96, ancho * 0.28);
  const nucleo = { x: ancho / 2, y: radio + 14, radio };
  const primeraFila = nucleo.y + radio + 46;
  const separacion = 50;
  const otro = {
    x: nucleo.x,
    y: primeraFila + 2 * separacion + 66,
    lado: "abajo" as const,
  };
  return {
    modo: "espina",
    alto: otro.y - 18 + ALTO_TEMA_ABAJO + 4,
    nucleo,
    nodos: [
      ...ANGULOS.map((_, i) => ({
        x: nucleo.x + (i % 2 === 0 ? -16 : 16),
        y: primeraFila + Math.floor(i / 2) * separacion,
        lado: (i % 2 === 0 ? "izquierda" : "derecha") as Lado,
      })),
      otro,
    ],
  };
}

// Coloca el botón para que su punto quede justo en el ancla: el punto está a
// 16 px del borde (relleno más medio punto) o a 18 px del borde superior
function colocar({ x, y }: Punto, lado: Lado) {
  switch (lado) {
    case "derecha":
      return `translate3d(${x - 16}px, ${y}px, 0) translateY(-50%)`;
    case "izquierda":
      return `translate3d(${x + 16}px, ${y}px, 0) translate(-100%, -50%)`;
    case "abajo":
      return `translate3d(${x}px, ${y - 18}px, 0) translateX(-50%)`;
  }
}

const mezclar = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
  temas: Tema[];
  activo: IdTema | null;
  compacto: boolean;
  // Cambia cada vez que el visitante elige: el núcleo reacciona
  senal: number;
  reducido: boolean;
  onElegir: (id: IdTema) => void;
};

export function Escenario({
  temas,
  activo,
  compacto,
  senal,
  reducido,
  onElegir,
}: Props) {
  const escenario = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const botones = useRef<(HTMLButtonElement | null)[]>([]);
  const redibujar = useRef<() => void>(() => {});
  const [medidas, setMedidas] = useState<{
    ancho: number;
    altoPantalla: number;
  } | null>(null);

  useEffect(() => {
    const elemento = escenario.current;
    if (!elemento) return;
    const observador = new ResizeObserver(([entrada]) => {
      setMedidas({
        ancho: Math.round(entrada.contentRect.width),
        altoPantalla: window.innerHeight,
      });
    });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  const disposicion = medidas
    ? calcularDisposicion(medidas.ancho, medidas.altoPantalla, compacto)
    : null;
  // El lienzo mide lo que la disposición más grande y sobresale por arriba y
  // por abajo para que el halo del núcleo no se corte en línea recta
  const mayor = medidas
    ? calcularDisposicion(medidas.ancho, medidas.altoPantalla, false)
    : null;
  const lienzoAlto = mayor?.alto ?? 0;
  const margen = mayor ? Math.round(mayor.nucleo.radio * 0.9) : 0;
  const indiceActivo = temas.findIndex((tema) => tema.id === activo);

  // Lo que necesita el bucle de dibujo, sin volver a renderizar React
  const estado = useRef({
    disposicion,
    lienzoAlto,
    margen,
    indiceActivo,
    senal,
    reducido,
    discontinuos: temas.map((tema) => tema.opciones.length === 0),
  });

  useEffect(() => {
    estado.current = {
      disposicion,
      lienzoAlto,
      margen,
      indiceActivo,
      senal,
      reducido,
      discontinuos: temas.map((tema) => tema.opciones.length === 0),
    };
    redibujar.current();
  });

  useEffect(() => {
    const contenedor = escenario.current;
    const canvas = lienzo.current;
    const ctx = canvas?.getContext("2d");
    if (!contenedor || !canvas || !ctx) return;

    const paleta = leerPaleta(contenedor);
    const particulas = crearParticulas(
      window.matchMedia(`(max-width: ${ANCHO_CONSTELACION - 1}px)`).matches
        ? 130
        : 240,
    );
    let fotograma = 0;
    let visible = false;
    let ultimo = 0;
    let tiempo = 0;
    let giro = 0;
    let energia = 1;
    let senalVista = estado.current.senal;
    let inicioPulso = -Infinity;
    let posiciones: { nucleo: Punto & { radio: number }; nodos: Punto[] } | null =
      null;

    const dibujar = (dt: number) => {
      const e = estado.current;
      const d = e.disposicion;
      if (!d) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ancho = contenedor.clientWidth;
      const alto = e.lienzoAlto + 2 * e.margen;
      if (
        canvas.width !== Math.round(ancho * dpr) ||
        canvas.height !== Math.round(alto * dpr)
      ) {
        canvas.width = Math.round(ancho * dpr);
        canvas.height = Math.round(alto * dpr);
        canvas.style.height = `${alto}px`;
        canvas.style.top = `${-e.margen}px`;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, e.margen * dpr);

      if (e.senal !== senalVista) {
        senalVista = e.senal;
        inicioPulso = tiempo;
      }
      const pulso =
        !e.reducido && tiempo - inicioPulso < 1.4
          ? (tiempo - inicioPulso) / 1.4
          : null;

      // Las posiciones se acercan suavemente a la disposición nueva; sin
      // movimiento (o en un dibujo suelto) saltan directamente
      const t =
        e.reducido || dt === 0 || !posiciones ? 1 : 1 - Math.exp(-dt / 0.22);
      const anterior = posiciones ?? d;
      posiciones = {
        nucleo: {
          x: mezclar(anterior.nucleo.x, d.nucleo.x, t),
          y: mezclar(anterior.nucleo.y, d.nucleo.y, t),
          radio: mezclar(anterior.nucleo.radio, d.nucleo.radio, t),
        },
        nodos: d.nodos.map((nodo, i) => ({
          x: mezclar(anterior.nodos[i].x, nodo.x, t),
          y: mezclar(anterior.nodos[i].y, nodo.y, t),
        })),
      };
      const objetivoEnergia = e.indiceActivo >= 0 ? 1.3 : 1;
      energia = mezclar(
        energia,
        objetivoEnergia,
        e.reducido || dt === 0 ? 1 : 1 - Math.exp(-dt / 0.5),
      );
      giro +=
        dt *
        0.16 *
        (e.indiceActivo >= 0 ? 1.5 : 1) *
        (pulso === null ? 1 : 1 + 3 * (1 - pulso));

      // Los temas flotan muy despacio alrededor de su sitio
      const deriva = d.modo === "constelacion" && !e.reducido ? 5 : 0;
      const nodos = posiciones.nodos.map((p, i) => ({
        x: p.x + Math.sin((tiempo / (9 + i * 1.3)) * Math.PI * 2 + i) * deriva,
        y: p.y + Math.cos((tiempo / (11 + i * 0.9)) * Math.PI * 2 + i * 2) * deriva,
      }));
      nodos.forEach((p, i) => {
        const boton = botones.current[i];
        if (boton) boton.style.transform = colocar(p, d.nodos[i].lado);
      });
      contenedor.dataset.listo = "";

      const n = posiciones.nucleo;
      if (d.modo === "constelacion") {
        dibujarConexiones(
          ctx,
          paleta,
          nodos.map((p, i) => {
            const distancia = Math.hypot(p.x - n.x, p.y - n.y) || 1;
            const ux = (p.x - n.x) / distancia;
            const uy = (p.y - n.y) / distancia;
            return {
              desde: { x: n.x + ux * n.radio * 1.06, y: n.y + uy * n.radio * 1.06 },
              hasta: { x: p.x - ux * 12, y: p.y - uy * 12 },
              intensidad: e.indiceActivo < 0 || e.indiceActivo === i ? 1 : 0.35,
              discontinua: e.discontinuos[i],
              activa: e.indiceActivo === i,
            };
          }),
          tiempo,
        );
      } else {
        dibujarEspina(
          ctx,
          paleta,
          { x: n.x, y: n.y + n.radio * 1.08 },
          nodos,
          e.indiceActivo,
        );
      }
      dibujarNucleo(ctx, paleta, particulas, {
        cx: n.x,
        cy: n.y,
        radio: n.radio,
        tiempo,
        giro,
        energia,
        pulso,
      });
    };

    const bucle = (ahora: number) => {
      const dt = ultimo ? Math.min((ahora - ultimo) / 1000, 0.05) : 0.016;
      ultimo = ahora;
      tiempo += dt;
      dibujar(dt);
      fotograma = requestAnimationFrame(bucle);
    };
    const arrancar = () => {
      if (fotograma || !visible || document.hidden || estado.current.reducido) return;
      ultimo = 0;
      fotograma = requestAnimationFrame(bucle);
    };
    const parar = () => {
      cancelAnimationFrame(fotograma);
      fotograma = 0;
    };

    // Sin bucle (movimiento reducido o sección fuera de pantalla), cada
    // cambio se dibuja una sola vez
    redibujar.current = () => {
      if (!fotograma) dibujar(0);
      arrancar();
    };

    // El bucle solo corre mientras la sección se ve y la pestaña está activa
    const observador = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      if (visible) arrancar();
      else parar();
    });
    observador.observe(contenedor);
    const alCambiarPestana = () => (document.hidden ? parar() : arrancar());
    document.addEventListener("visibilitychange", alCambiarPestana);
    redibujar.current();

    return () => {
      parar();
      observador.disconnect();
      document.removeEventListener("visibilitychange", alCambiarPestana);
      redibujar.current = () => {};
    };
  }, []);

  return (
    <div
      ref={escenario}
      className={styles.escenario}
      data-modo={disposicion?.modo}
      style={{ height: disposicion?.alto }}
    >
      <canvas ref={lienzo} className={styles.lienzo} aria-hidden="true" />
      <ul className={styles.temas}>
        {temas.map((tema, i) => (
          <li key={tema.id}>
            <button
              ref={(boton) => {
                botones.current[i] = boton;
              }}
              type="button"
              className={styles.tema}
              data-lado={disposicion?.nodos[i].lado ?? "derecha"}
              data-estado={
                indiceActivo < 0
                  ? undefined
                  : i === indiceActivo
                    ? "activo"
                    : "atenuado"
              }
              data-otro={tema.opciones.length === 0 ? "" : undefined}
              aria-pressed={i === indiceActivo}
              onClick={() => onElegir(tema.id)}
            >
              <span className={styles.punto} aria-hidden="true" />
              {tema.nombre}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
