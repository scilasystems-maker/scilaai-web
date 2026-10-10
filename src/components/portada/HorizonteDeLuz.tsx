import styles from "./HorizonteDeLuz.module.css";
import { ParalajeRaton } from "./ParalajeRaton";

type Estrella = {
  x: string;
  y: string;
  r: string;
  opacidad: string;
  soloAncho: boolean;
};

// Generador pseudoaleatorio con semilla (mulberry32): las estrellas salen
// siempre en el mismo sitio y se dibujan en el servidor, sin JavaScript.
function azarConSemilla(semilla: number) {
  let estado = semilla;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function crearEstrellas(
  cantidad: number,
  semilla: number,
  [radioMin, radioMax]: [number, number],
  [opacidadMin, opacidadMax]: [number, number],
): Estrella[] {
  const azar = azarConSemilla(semilla);
  return Array.from({ length: cantidad }, (_, i) => ({
    x: `${(azar() * 100).toFixed(2)}%`,
    // Más densas arriba; cerca del horizonte las tapa la luz
    y: `${(azar() ** 1.5 * 80).toFixed(2)}%`,
    r: (radioMin + azar() * (radioMax - radioMin)).toFixed(2),
    opacidad: (opacidadMin + azar() * (opacidadMax - opacidadMin)).toFixed(2),
    // En móvil se muestran menos para mantener la misma densidad
    soloAncho: i % 3 !== 0,
  }));
}

const capasDeEstrellas = [
  { estrellas: crearEstrellas(72, 7, [0.4, 0.8], [0.12, 0.4]), clase: "" },
  {
    estrellas: crearEstrellas(32, 21, [0.6, 1.1], [0.3, 0.6]),
    clase: styles.titileoLento,
  },
  {
    estrellas: crearEstrellas(8, 42, [0.9, 1.3], [0.5, 0.85]),
    clase: styles.titileoRapido,
  },
];

export function HorizonteDeLuz() {
  return (
    <ParalajeRaton className={styles.escena}>
      <div className={styles.estrellas}>
        {capasDeEstrellas.map(({ estrellas, clase }, capa) => (
          <svg key={capa} className={`${styles.capaEstrellas} ${clase}`}>
            {estrellas.map((estrella, i) => (
              <circle
                key={i}
                cx={estrella.x}
                cy={estrella.y}
                r={estrella.r}
                opacity={estrella.opacidad}
                className={estrella.soloAncho ? styles.soloAncho : undefined}
              />
            ))}
          </svg>
        ))}
      </div>

      <div className={styles.luz}>
        <div className={styles.luzAzul} />
        <div className={styles.luzVioleta} />
        <div className={styles.luzMagenta} />
      </div>
      <div className={styles.nucleo} />

      <div className={styles.planeta} />
      <div className={styles.horizonte}>
        <div className={styles.atmosfera} />
        <div className={styles.borde} />
      </div>
      <div className={styles.destello} />
    </ParalajeRaton>
  );
}
