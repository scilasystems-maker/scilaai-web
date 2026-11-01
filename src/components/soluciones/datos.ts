// Palabras del tambor del titular. La última es con la que se lee la frase al
// llegar: «La tecnología debe adaptarse a ti».
export const PALABRAS = ["tu empresa", "tus procesos", "tu equipo", "ti"];

// Recorrido de la escena fija, en pantallas de scroll. Los pasos se reparten en
// TRAMO (así cada uno dura lo mismo que en la referencia). DESCANSO se añade
// antes y después y alarga el primer paso y el último: sin él, la sección se
// suelta nada más formarse «Automatizamos» y, al subir, «Detectamos».
// RECORRIDO llega al CSS en el HTML (QueHacemos.tsx), así que ajustar DESCANSO
// aquí basta: el alto de .pasos sale de este valor.
export const TRAMO = 2.6;
export const DESCANSO = 0.6;
export const RECORRIDO = TRAMO + 2 * DESCANSO;

// Pasos de la escena. `haz` y `nucleo` son el color de las dos capas de luz
// (--c1 y --c2): los mismos que los pasos 1 a 3 de la referencia.
export const PASOS = [
  {
    titulo: "Detectamos",
    texto:
      "Identificamos tareas repetitivas y procesos que consumen recursos.",
    haz: "rgba(120, 101, 255, 0.55)",
    nucleo: "rgba(111, 227, 255, 0.45)",
  },
  {
    titulo: "Diseñamos",
    texto:
      "Creamos una solución de inteligencia artificial adaptada a las necesidades reales del negocio.",
    haz: "rgba(79, 107, 255, 0.55)",
    nucleo: "rgba(205, 189, 255, 0.45)",
  },
  {
    titulo: "Automatizamos",
    texto:
      "Conectamos la solución con el proceso de trabajo para que pueda funcionar de forma automatizada.",
    haz: "rgba(80, 140, 255, 0.5)",
    nucleo: "rgba(111, 227, 255, 0.55)",
  },
];
