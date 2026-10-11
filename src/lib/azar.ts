// Generador pseudoaleatorio con semilla (mulberry32): con la misma semilla
// devuelve siempre la misma secuencia, así que lo que se dibuja con él sale
// igual en el servidor y en el navegador.
export function azarConSemilla(semilla: number) {
  let estado = semilla;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
