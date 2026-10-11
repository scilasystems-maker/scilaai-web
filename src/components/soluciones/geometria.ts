import { azarConSemilla } from "@/lib/azar";

// Geometría del visual de «Qué hacemos», en un lienzo de 600 × 440. Todo se
// calcula a partir del progreso del scroll (de 0 a 1): no hay estado propio.

export const ANCHO = 600;
export const ALTO = 440;

export type Punto = { x: number; y: number };

// Cada fase ocupa un tramo del progreso. Cada paso del texto se enciende al
// empezar su fase.
export const FASES = {
  detectar: [0.02, 0.31],
  disenar: [0.36, 0.63],
  automatizar: [0.69, 0.95],
} as const;

export const INICIO_DE_CADA_PASO = [
  FASES.detectar[0],
  FASES.disenar[0],
  FASES.automatizar[0],
];

// Avance de 0 a 1 dentro del tramo [inicio, fin]
export function avance(progreso: number, inicio: number, fin: number) {
  return Math.min(Math.max((progreso - inicio) / (fin - inicio), 0), 1);
}

// Aceleración y frenada suaves, como un objeto con masa
export function suave(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function mezclar(a: Punto, b: Punto, t: number): Punto {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

// Flujo ordenado: una onda suave de izquierda a derecha
function alturaDelFlujo(x: number) {
  return 220 - 28 * Math.sin(((x - 60) / 480) * 2 * Math.PI * 0.8);
}

// Nodos principales, en el orden en que las líneas los conectan. En el caos
// están dispersos; en el flujo quedan alineados de izquierda a derecha.
const nodosEnCaos: Punto[] = [
  { x: 148, y: 318 },
  { x: 88, y: 148 },
  { x: 322, y: 102 },
  { x: 232, y: 296 },
  { x: 498, y: 344 },
  { x: 462, y: 118 },
];

export const NODOS = nodosEnCaos.map((caos, i) => {
  const x = 60 + i * 96;
  return { caos, orden: { x, y: alturaDelFlujo(x) } };
});

// Haz del flujo ordenado: líneas finas paralelas a la principal que se abren
// en el centro y se juntan en los extremos, como un cable de fibra
const CARRILES_DEL_HAZ = [-3, -2, -1, 1, 2, 3];
const SEPARACION_HAZ = 11;

function puntoDelHaz(carril: number, x: number): Punto {
  const apertura = Math.sin((Math.PI * (x - 60)) / 480);
  return { x, y: alturaDelFlujo(x) + carril * SEPARACION_HAZ * apertura };
}

export const HAZ = CARRILES_DEL_HAZ.map((carril) => {
  const puntos: Punto[] = [];
  for (let x = 60; x <= 540; x += 12) puntos.push(puntoDelHaz(carril, x));
  return { carril, puntos };
});

// Opacidad de partida de cada grupo de puntos; al ordenarse, todos convergen
// en la misma. Agruparlos permite dibujar cada grupo como un único trazado.
export const OPACIDAD_POR_GRUPO = [0.24, 0.4, 0.6];
export const OPACIDAD_FINAL_PUNTOS = 0.5;

const azar = azarConSemilla(11);

// Polvo suelto: en el caos, repartido al azar; al ordenarse, cada punto viaja
// sobre una línea del haz, como una partícula dentro del flujo
const PUNTOS = Array.from({ length: 30 }, (_, i) => {
  const carril = CARRILES_DEL_HAZ[i % CARRILES_DEL_HAZ.length];
  return {
    caos: { x: 40 + azar() * 520, y: 46 + azar() * 348 },
    orden: puntoDelHaz(carril, 84 + ((i * 53) % 432)),
    radio: 1.4 + azar() * 1.2,
    grupo: Math.floor(azar() * OPACIDAD_POR_GRUPO.length),
  };
});

export const GRUPOS_DE_PUNTOS = OPACIDAD_POR_GRUPO.map((_, grupo) =>
  PUNTOS.filter((punto) => punto.grupo === grupo),
);

const n = (valor: number) => valor.toFixed(1);

// Curva suave que pasa por todos los puntos (Catmull-Rom convertida a
// Bézier). `tramo` dibuja solo el trozo entre el punto i y el siguiente.
function controles(puntos: Punto[], i: number) {
  const anterior = puntos[Math.max(i - 1, 0)];
  const desde = puntos[i];
  const hasta = puntos[i + 1];
  const siguiente = puntos[Math.min(i + 2, puntos.length - 1)];
  return `C${n(desde.x + (hasta.x - anterior.x) / 6)} ${n(desde.y + (hasta.y - anterior.y) / 6)} ${n(hasta.x - (siguiente.x - desde.x) / 6)} ${n(hasta.y - (siguiente.y - desde.y) / 6)} ${n(hasta.x)} ${n(hasta.y)}`;
}

export function tramo(puntos: Punto[], i: number) {
  return `M${n(puntos[i].x)} ${n(puntos[i].y)}${controles(puntos, i)}`;
}

export function curva(puntos: Punto[]) {
  let d = `M${n(puntos[0].x)} ${n(puntos[0].y)}`;
  for (let i = 0; i < puntos.length - 1; i += 1) d += controles(puntos, i);
  return d;
}

// Círculo como subtrazado: varios puntos caben en un solo <path>
export function circulo({ x, y }: Punto, radio: number) {
  return `M${n(x - radio)} ${n(y)}a${n(radio)} ${n(radio)} 0 1 0 ${n(2 * radio)} 0a${n(radio)} ${n(radio)} 0 1 0 ${n(-2 * radio)} 0`;
}
