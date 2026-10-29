// Partículas de tinta de Scila Intelligent: los datos de cada una, sin
// Three.js (los dibuja escena3d.ts con VERTICES_PARTICULAS). Cada partícula
// tiene su sitio en el mapa real del proceso: un anillo alrededor del orbe
// de un nodo o un punto de la curva de una conexión. Un 20 % son de
// ambiente: se alejan y se apagan.
//
// Coordenadas: en píxeles, con la y hacia arriba y el origen en el centro
// del sistema de partículas (al terminar, el centro del mapa).

export type Destinos = {
  // Centro de cada nodo y su nivel en el flujo (orden de aterrizaje)
  nodos: { x: number; y: number; nivel: number }[];
  radioNodo: number;
  // Cada conexión: puntos de su curva a intervalos iguales (x, y, x, y…) y
  // el nivel mayor de sus dos nodos
  enlaces: { puntos: Float32Array; nivel: number }[];
  // Hasta dónde se alejan las de ambiente: el lado mayor del escenario
  alcance: number;
};

export type DatosParticulas = {
  cantidad: number;
  aS: Float32Array;
  aTgt: Float32Array;
  aG: Float32Array;
};

const TAU = Math.PI * 2;

// Aterrizaje: cada nivel del flujo, 0,3 s después del anterior, con hasta
// 0,35 s de desfase entre partículas; cada una tarda 1,9 s en posarse
const ATERRIZA_NODO = 4.6;
const ATERRIZA_ENLACE = 4.8;
const POR_NIVEL = 0.3;
const DESFASE = 0.35;
const POSARSE = 1.9;

// Cuándo termina de posarse la tinta de un nodo: entonces aparece su botón
export const tNodo = (nivel: number) => ATERRIZA_NODO + nivel * POR_NIVEL + DESFASE + POSARSE;

// Números al azar con semilla (mulberry32): las mismas partículas cada vez
function aleatorio(semilla: number) {
  return () => {
    semilla |= 0;
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function construirParticulas(destinos: Destinos, cantidad: number): DatosParticulas {
  const { nodos, radioNodo, enlaces, alcance } = destinos;
  const r = aleatorio(77);
  const aS = new Float32Array(cantidad * 4);
  const aTgt = new Float32Array(cantidad * 3);
  const aG = new Float32Array(cantidad * 2);
  for (let i = 0; i < cantidad; i++) {
    for (let k = 0; k < 4; k++) aS[i * 4 + k] = r();
    const desfase = r() * DESFASE;
    const tipo = r();
    let x: number;
    let y: number;
    let z = 0;
    if (tipo < 0.2) {
      // De ambiente: lejos, fuera del escenario
      const a = r() * TAU;
      const distancia = alcance * (1.1 + r() * 0.9);
      x = Math.cos(a) * distancia;
      y = Math.sin(a) * distancia;
      z = -200 + r() * 400;
      aG[i * 2] = 4.2 + r() * 1.6;
      aG[i * 2 + 1] = 1;
    } else if (tipo < 0.52) {
      // Anillo alrededor del orbe de un nodo
      const nodo = nodos[(r() * nodos.length) | 0];
      const a = r() * TAU;
      const radio = radioNodo * (0.55 + r() * 0.75);
      x = nodo.x + Math.cos(a) * radio;
      y = nodo.y + Math.sin(a) * radio;
      aG[i * 2] = ATERRIZA_NODO + nodo.nivel * POR_NIVEL + desfase;
    } else {
      // Sobre la curva de una conexión
      const enlace = enlaces[(r() * enlaces.length) | 0];
      const p = enlace.puntos;
      const tramos = p.length / 2 - 1;
      const u = r() * tramos;
      const j = Math.min(tramos - 1, Math.floor(u));
      const f = u - j;
      x = p[j * 2] + (p[j * 2 + 2] - p[j * 2]) * f + (r() - 0.5) * 3;
      y = p[j * 2 + 1] + (p[j * 2 + 3] - p[j * 2 + 1]) * f + (r() - 0.5) * 3;
      aG[i * 2] = ATERRIZA_ENLACE + enlace.nivel * POR_NIVEL + desfase;
    }
    aTgt[i * 3] = x;
    aTgt[i * 3 + 1] = y;
    aTgt[i * 3 + 2] = z;
  }
  return { cantidad, aS, aTgt, aG };
}
