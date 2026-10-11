"use client";

import { useMotionValue, useTransform, type MotionValue } from "motion/react";
// Elementos `m`: Recorrido les da lo mínimo de Motion en vez de la librería
// entera que cargan los elementos `motion`
import * as m from "motion/react-m";
import {
  ALTO,
  ANCHO,
  FASES,
  GRUPOS_DE_PUNTOS,
  HAZ,
  NODOS,
  OPACIDAD_FINAL_PUNTOS,
  OPACIDAD_POR_GRUPO,
  avance,
  circulo,
  curva,
  mezclar,
  suave,
  tramo,
  type Punto,
} from "./geometria";

const [DETECTAR] = FASES.detectar;
const [DISENAR] = FASES.disenar;
const [AUTOMATIZAR, FIN] = FASES.automatizar;

// Dentro de «Automatizamos»: primero todo se ordena, después se dibuja el
// haz de líneas y un pulso de luz recorre el flujo
const ORDENAR = [AUTOMATIZAR, AUTOMATIZAR + 0.19] as const;
const DIBUJAR_HAZ = [AUTOMATIZAR + 0.12, FIN] as const;
const PULSO = [AUTOMATIZAR + 0.05, 1] as const;

// Las líneas del haz brillan menos cuanto más lejos están de la principal
const OPACIDAD_POR_CARRIL = [0, 0.42, 0.26, 0.15];

type ConProgreso = { progreso: MotionValue<number> };
type ConPosiciones = ConProgreso & {
  indice: number;
  posiciones: MotionValue<Punto[]>;
};

// Visual de «Qué hacemos»: puntos sueltos que se detectan, se conectan con
// líneas de luz y se ordenan en un flujo. Todo depende del progreso del scroll
// (de 0 a 1); el brillo se consigue con trazos superpuestos, sin filtros, para
// que sea ligero en móvil.
export function FlujoVisual({ progreso }: ConProgreso) {
  // 0 = caos, 1 = flujo ordenado
  const orden = useTransform(progreso, (p) => suave(avance(p, ...ORDENAR)));
  const posiciones = useTransform(orden, (t) =>
    NODOS.map((nodo) => mezclar(nodo.caos, nodo.orden, t)),
  );
  const flujo = useTransform(posiciones, curva);
  const recorridoPulso = useTransform(progreso, (p) => avance(p, ...PULSO));
  // Motion solo dibuja trazos parciales si la longitud también es un valor
  // animable; con un número fijo pintaría la curva entera
  const longitudPulso = useMotionValue(0.06);
  const opacidadPulso = useTransform(recorridoPulso, (t) =>
    t > 0 && t < 1 ? 1 : 0,
  );
  const trazadoHaz = useTransform(progreso, (p) =>
    suave(avance(p, ...DIBUJAR_HAZ)),
  );

  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      fill="none"
      aria-hidden="true"
      className="size-full overflow-visible"
    >
      <defs>
        <linearGradient
          id="flujo-luz"
          gradientUnits="userSpaceOnUse"
          x1="60"
          y1="0"
          x2="540"
          y2="0"
        >
          <stop offset="0" style={{ stopColor: "var(--color-violeta)" }} />
          <stop offset="1" style={{ stopColor: "var(--color-azul)" }} />
        </linearGradient>
        <radialGradient id="flujo-halo">
          <stop
            offset="0"
            style={{ stopColor: "var(--color-violeta)", stopOpacity: 0.7 }}
          />
          <stop
            offset="1"
            style={{ stopColor: "var(--color-violeta)", stopOpacity: 0 }}
          />
        </radialGradient>
      </defs>

      {HAZ.map(({ carril, puntos }) => (
        <m.path
          key={carril}
          d={curva(puntos)}
          stroke="url(#flujo-luz)"
          strokeWidth={1}
          strokeOpacity={OPACIDAD_POR_CARRIL[Math.abs(carril)]}
          style={{ pathLength: trazadoHaz }}
        />
      ))}

      {GRUPOS_DE_PUNTOS.map((_, grupo) => (
        <GrupoDePuntos key={grupo} grupo={grupo} orden={orden} />
      ))}

      {NODOS.slice(1).map((_, i) => (
        <Tramo
          key={i}
          indice={i}
          posiciones={posiciones}
          progreso={progreso}
        />
      ))}

      <m.path
        d={flujo}
        strokeWidth={2.2}
        strokeLinecap="round"
        className="stroke-blanco"
        style={{
          pathLength: longitudPulso,
          pathOffset: recorridoPulso,
          opacity: opacidadPulso,
        }}
      />

      {NODOS.map((_, i) => (
        <Nodo key={i} indice={i} posiciones={posiciones} progreso={progreso} />
      ))}
    </svg>
  );
}

// Polvo suelto: cada grupo es un solo trazado para escribir un único atributo
// por fotograma
function GrupoDePuntos({
  grupo,
  orden,
}: {
  grupo: number;
  orden: MotionValue<number>;
}) {
  const puntos = GRUPOS_DE_PUNTOS[grupo];
  const inicial = OPACIDAD_POR_GRUPO[grupo];
  const d = useTransform(orden, (t) =>
    puntos
      .map((punto) => circulo(mezclar(punto.caos, punto.orden, t), punto.radio))
      .join(""),
  );
  const opacidad = useTransform(
    orden,
    (t) => inicial + (OPACIDAD_FINAL_PUNTOS - inicial) * t,
  );

  return <m.path d={d} className="fill-blanco" style={{ opacity: opacidad }} />;
}

// Línea de luz entre un nodo y el siguiente: se dibuja en «Diseñamos» y se
// endereza con el resto en «Automatizamos»
function Tramo({ indice, posiciones, progreso }: ConPosiciones) {
  const inicio = DISENAR + indice * 0.05;
  const d = useTransform(posiciones, (puntos) => tramo(puntos, indice));
  const trazado = useTransform(progreso, (p) =>
    avance(p, inicio, inicio + 0.07),
  );

  return (
    <>
      <m.path
        d={d}
        stroke="url(#flujo-luz)"
        strokeWidth={9}
        strokeOpacity={0.14}
        style={{ pathLength: trazado }}
      />
      <m.path
        d={d}
        stroke="url(#flujo-luz)"
        strokeWidth={1.8}
        style={{ pathLength: trazado }}
      />
    </>
  );
}

// Nodo principal: un punto más entre el polvo hasta que «Detectamos» lo
// enciende con un halo y un anillo
function Nodo({ indice, posiciones, progreso }: ConPosiciones) {
  const inicio = DETECTAR + indice * 0.045;
  const encendido = useTransform(progreso, (p) =>
    avance(p, inicio, inicio + 0.06),
  );
  const cx = useTransform(posiciones, (puntos) => puntos[indice].x);
  const cy = useTransform(posiciones, (puntos) => puntos[indice].y);
  const radio = useTransform(encendido, (e) => 2 + 2.2 * e);
  const opacidadNucleo = useTransform(encendido, (e) => 0.55 + 0.45 * e);
  const radioAnillo = useTransform(encendido, (e) => 5 + 10 * e);
  // El anillo se abre con fuerza y queda tenue
  const opacidadAnillo = useTransform(encendido, (e) => 0.9 * e - 0.55 * e * e);

  return (
    <>
      <m.circle
        cx={cx}
        cy={cy}
        r={20}
        fill="url(#flujo-halo)"
        style={{ opacity: encendido }}
      />
      <m.circle
        cx={cx}
        cy={cy}
        r={radioAnillo}
        strokeWidth={1}
        className="stroke-violeta"
        style={{ opacity: opacidadAnillo }}
      />
      <m.circle
        cx={cx}
        cy={cy}
        r={radio}
        className="fill-blanco"
        style={{ opacity: opacidadNucleo }}
      />
    </>
  );
}
