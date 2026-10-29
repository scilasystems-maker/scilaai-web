import type { Mapa } from "./esquema";

// Disposición del escenario de Scila Intelligent, en píxeles del escenario.
// - lado (≥ 1160 px): mapa vertical a la izquierda (el camino alternativo, a
//   la izquierda del tronco) y la escena a la derecha.
// - pila (< 1160 px): el mapa en una franja compacta arriba y la escena
//   debajo.

export type Modo = "lado" | "pila";
export type Punto = { x: number; y: number };
export type Caja = Punto & { w: number; h: number };

export const ANCHO_LADO = 1160;

export type Medidas = {
  modo: Modo;
  // Alto en reposo (el eclipse y nada más) y con el mapa
  reposo: number;
  conMapa: number;
  // Radio de la bola del eclipse (su centro es el del escenario en reposo)
  // y partículas de tinta. Como en la referencia: en móvil (menos de
  // 620 px), bola de 74 px y la mitad de partículas.
  radio: number;
  particulas: number;
};

export function medir(ancho: number, altoVentana: number): Medidas {
  const modo: Modo = ancho < ANCHO_LADO ? "pila" : "lado";
  const reposo = modo === "pila" ? 470 : Math.round(Math.max(500, Math.min(600, altoVentana * 0.64)));
  const movil = ancho < 620;
  return {
    modo,
    reposo,
    conMapa: modo === "pila" ? 800 : 690,
    radio: movil ? 74 : Math.min(112, Math.max(92, reposo * 0.2)),
    particulas: movil ? 28000 : 55000,
  };
}

export type NodoDispuesto = Punto & { nivel: number; alternativo: boolean };

export type Disposicion = {
  modo: Modo;
  // Diámetro de los nodos y ancho de su texto
  d: number;
  tw: number;
  // Zona donde ocurre la escena y sitio del rótulo inferior
  zona: Caja;
  mando: Punto & { w: number };
  nodos: Record<string, NodoDispuesto>;
  maxNivel: number;
};

// Nivel de cada nodo: su distancia (en pasos) desde el inicio
export function niveles(mapa: Mapa) {
  const nivel: Record<string, number> = {};
  for (const nodo of mapa.nodos) nivel[nodo.id] = 0;
  for (let k = 0; k < mapa.nodos.length; k++) {
    for (const { desde, hasta } of mapa.enlaces) nivel[hasta] = Math.max(nivel[hasta], nivel[desde] + 1);
  }
  return nivel;
}

export function disponer(mapa: Mapa, ancho: number, alto: number, modo: Modo): Disposicion {
  const nivel = niveles(mapa);
  const maxNivel = Math.max(...Object.values(nivel));
  const nodos: Record<string, NodoDispuesto> = {};

  if (modo === "lado") {
    // Escena continua: mapa a la izquierda y, sin ninguna división, el
    // espacio donde ocurre el proceso
    const d = 58;
    const g = 12;
    const tw = 140;
    const alt = 130;
    const izq = alt + d / 2 + g + tw;
    const der = d / 2 + g + tw + 18 + 200;
    const zw = Math.max(400, Math.min(560, ancho - izq - der - 16 - 48));
    const x0 = Math.max(16, (ancho - izq - der - 16 - zw) / 2);
    const tronco = x0 + izq;
    const paso = Math.min(112, (alto - 110) / Math.max(1, maxNivel));
    const arriba = (alto - 40 - paso * maxNivel) / 2 + 6;
    for (const n of mapa.nodos) {
      nodos[n.id] = {
        x: tronco - (n.alternativo ? alt : 0),
        y: arriba + nivel[n.id] * paso,
        nivel: nivel[n.id],
        alternativo: Boolean(n.alternativo),
      };
    }
    const zx = tronco + der + 16;
    return {
      modo,
      d,
      tw,
      zona: { x: zx, y: 34, w: zw, h: alto - 34 - 110 },
      mando: { x: zx, y: alto - 70, w: zw },
      nodos,
      maxNivel,
    };
  }

  // Los nodos de los extremos quedan a 16 px del borde
  const d = 38;
  const izq = 35;
  const der = ancho - 35;
  for (const n of mapa.nodos) {
    const f = maxNivel ? nivel[n.id] / maxNivel : 0.5;
    nodos[n.id] = {
      x: izq + f * (der - izq),
      y: n.alternativo ? 104 : 50,
      nivel: nivel[n.id],
      alternativo: Boolean(n.alternativo),
    };
  }
  const zw = Math.min(560, ancho - 32);
  const zx = (ancho - zw) / 2;
  return {
    modo,
    d,
    tw: 0,
    zona: { x: zx, y: 178, w: zw, h: alto - 178 - 112 },
    mando: { x: zx, y: alto - 74, w: zw },
    nodos,
    maxNivel,
  };
}

// Curva entre dos nodos: vertical en escritorio, horizontal en la franja
export function curva(a: Punto, b: Punto, modo: Modo) {
  if (modo === "lado") {
    const dy = (b.y - a.y) * 0.55;
    return `M${a.x},${a.y} C${a.x},${a.y + dy} ${b.x},${b.y - dy} ${b.x},${b.y}`;
  }
  const dx = (b.x - a.x) * 0.55;
  return `M${a.x},${a.y} C${a.x + dx},${a.y} ${b.x - dx},${b.y} ${b.x},${b.y}`;
}
