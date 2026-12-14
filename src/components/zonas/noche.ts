// Piezas comunes de las ciudades de noche (SiluetaLorca, SiluetaMurcia):
// una serie de números fija, para que el dibujo sea siempre el mismo en el
// servidor y en el navegador, las casas con sus ventanas y las estrellas.

export const ANCHO = 1440;
export const ALTO = 260;

export const COLOR = {
  cerro: "#1b1747",
  lejos: "#26205e",
  torre: "#2c2570",
  casa: "#120f33",
  ventana: "#241f52",
  luz: "#f2b66b",
  estrella: "#c8bbff",
  luna: "#ece6ff",
};

export function serie(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export type Casa = { x: number; ancho: number; alto: number };
export type Ventana = { x: number; y: number; encendida: boolean };

// Casas de izquierda a derecha sobre la línea «suelo». Entre «bajoDesde» y
// «bajoHasta» son más bajas, para que se vea lo que hay detrás.
export function ciudad({
  semilla,
  suelo = ALTO,
  bajoDesde = -1,
  bajoHasta = -1,
}: {
  semilla: number;
  suelo?: number;
  bajoDesde?: number;
  bajoHasta?: number;
}) {
  const azar = serie(semilla);
  const casas: Casa[] = [];
  const ventanas: Ventana[] = [];
  let x = -10;
  while (x < ANCHO + 10) {
    const ancho = 34 + Math.round(azar() * 46);
    const bajo = x > bajoDesde && x < bajoHasta;
    const alto = Math.round((bajo ? 34 : 46) + azar() * (bajo ? 34 : 70));
    casas.push({ x, ancho, alto });
    for (let vy = suelo - alto + 12; vy < suelo - 14; vy += 16) {
      for (let vx = x + 8; vx < x + ancho - 10; vx += 13) {
        const r = azar();
        if (r < 0.5) ventanas.push({ x: vx, y: vy, encendida: r < 0.16 });
      }
    }
    x += ancho + Math.round(azar() * 4);
  }
  return { casas, ventanas };
}

export function estrellas(semilla: number, cuantas = 34) {
  const azar = serie(semilla);
  return Array.from({ length: cuantas }, () => ({
    x: Math.round(azar() * ANCHO),
    y: Math.round(azar() * 120),
    r: azar() < 0.2 ? 1.6 : 1,
  }));
}

// Almenas a lo largo de un tramo de muralla
export function almenas(x1: number, x2: number, y: number) {
  const trozos: string[] = [];
  for (let x = x1; x < x2 - 6; x += 14) trozos.push(`M${x} ${y}h7v-7h-7z`);
  return trozos.join("");
}
