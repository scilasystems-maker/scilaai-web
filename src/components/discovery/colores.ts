// Colores de los tokens de globals.css (--color-*) en RGB, de 0 a 255, para
// dibujar con WebGL y canvas. Un lienzo 2D los traduce, estén escritos como
// estén.

export type Rgb = [number, number, number];

export function leerTokens<T extends string>(tokens: readonly T[]) {
  const estilo = getComputedStyle(document.documentElement);
  const contexto = document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  const colores = {} as Record<T, Rgb>;
  for (const token of tokens) {
    if (!contexto) {
      colores[token] = [255, 255, 255];
      continue;
    }
    contexto.clearRect(0, 0, 1, 1);
    contexto.fillStyle = estilo.getPropertyValue(`--color-${token}`).trim() || "#fff";
    contexto.fillRect(0, 0, 1, 1);
    const [r, g, b] = contexto.getImageData(0, 0, 1, 1).data;
    colores[token] = [r, g, b];
  }
  return colores;
}
