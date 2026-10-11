// Dibujo del núcleo de Scila Discovery en canvas 2D: una esfera de
// partículas que gira, anillos orbitales, un borde de cristal que capta la
// luz y un corazón brillante. Todas las medidas van en píxeles CSS (el
// contexto ya está escalado a la densidad de la pantalla).

export type Rgb = [number, number, number];

export type Paleta = {
  blanco: Rgb;
  violeta: Rgb;
  azul: Rgb;
  magenta: Rgb;
};

export type Punto = { x: number; y: number };

// Los colores salen de los tokens de CSS: se definen una sola vez
export function leerPaleta(elemento: Element): Paleta {
  const estilos = getComputedStyle(elemento);
  const rgb = (variable: string): Rgb => {
    const hex = estilos.getPropertyValue(variable).trim().replace("#", "");
    const valor = parseInt(hex, 16);
    return [(valor >> 16) & 255, (valor >> 8) & 255, valor & 255];
  };
  return {
    blanco: rgb("--color-blanco"),
    violeta: rgb("--color-violeta"),
    azul: rgb("--color-azul"),
    magenta: rgb("--color-magenta"),
  };
}

const color = ([r, g, b]: Rgb, alfa: number) =>
  `rgb(${r} ${g} ${b} / ${Math.max(0, Math.min(alfa, 1)).toFixed(3)})`;

const VUELTA = Math.PI * 2;

// Partículas repartidas por la superficie de la esfera (espiral de
// Fibonacci). Casi todas blancas, algunas azules y muy pocas magenta: el
// único toque de magenta de la sección.
export type Particula = { x: number; y: number; z: number; tono: 0 | 1 | 2 };

export function crearParticulas(cantidad: number): Particula[] {
  const anguloAureo = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: cantidad }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / cantidad;
    const radio = Math.sqrt(1 - y * y);
    const angulo = i * anguloAureo;
    const tono = i % 37 === 0 ? 2 : i % 5 === 0 ? 1 : 0;
    return { x: Math.cos(angulo) * radio, y, z: Math.sin(angulo) * radio, tono };
  });
}

// Anillos: dos casi horizontales, como los de un planeta, y un meridiano
// sobre la propia esfera. Radio relativo a la esfera, inclinación del plano
// (0 = horizontal) y velocidad de giro relativa.
const ANILLOS = [
  { radio: 1.24, inclinacion: 0.2, desfase: 0.4, velocidad: 0.5 },
  { radio: 1.42, inclinacion: -0.32, desfase: 2.1, velocidad: -0.3 },
  { radio: 1, inclinacion: 1.2, desfase: 4, velocidad: 0.8 },
];

const PUNTOS_POR_ANILLO = 96;
const INCLINACION_ESFERA = 0.38;

export type EstadoNucleo = {
  cx: number;
  cy: number;
  radio: number;
  tiempo: number; // segundos
  giro: number; // rotación acumulada, en radianes
  energia: number; // 1 en reposo; sube cuando el visitante elige
  pulso: number | null; // 0 → 1 durante la reacción
};

// Rotación común: giro sobre el eje vertical y después la inclinación fija
// de la esfera. Devuelve la posición en pantalla y la profundidad (-1 detrás,
// 1 delante).
function proyectar(
  x: number,
  y: number,
  z: number,
  giro: number,
  { cx, cy, radio }: EstadoNucleo,
) {
  const cosG = Math.cos(giro);
  const sinG = Math.sin(giro);
  const xr = x * cosG + z * sinG;
  const zr = -x * sinG + z * cosG;
  const cosI = Math.cos(INCLINACION_ESFERA);
  const sinI = Math.sin(INCLINACION_ESFERA);
  const yr = y * cosI - zr * sinI;
  const profundidad = y * sinI + zr * cosI;
  const escala = radio * (1 + profundidad * 0.07);
  return { x: cx + xr * escala, y: cy + yr * escala, profundidad };
}

function dibujarAnillos(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  estado: EstadoNucleo,
  mitad: "detras" | "delante",
) {
  ctx.lineWidth = 1;
  for (const [i, anillo] of ANILLOS.entries()) {
    const cosA = Math.cos(anillo.inclinacion);
    const sinA = Math.sin(anillo.inclinacion);
    const giro = estado.giro * anillo.velocidad + anillo.desfase;
    ctx.beginPath();
    let trazando = false;
    for (let k = 0; k <= PUNTOS_POR_ANILLO; k += 1) {
      const t = (k / PUNTOS_POR_ANILLO) * VUELTA;
      // Círculo en su plano, inclinado sobre el eje X
      const x = Math.cos(t) * anillo.radio;
      const y = Math.sin(t) * anillo.radio * sinA;
      const z = Math.sin(t) * anillo.radio * cosA;
      const p = proyectar(x, y, z, giro, estado);
      const visible =
        mitad === "delante" ? p.profundidad > 0 : p.profundidad <= 0;
      if (visible) {
        if (trazando) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
        trazando = true;
      } else {
        trazando = false;
      }
    }
    const tono = i === 1 ? paleta.azul : paleta.violeta;
    const alfa = (mitad === "delante" ? 0.4 : 0.07) * estado.energia;
    ctx.strokeStyle = color(tono, alfa);
    ctx.stroke();
  }
}

export function dibujarNucleo(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  particulas: Particula[],
  estado: EstadoNucleo,
) {
  const { cx, cy, radio, energia, tiempo, pulso } = estado;
  const { blanco, violeta, azul, magenta } = paleta;

  // Halo exterior y luz difusa dentro de la esfera
  const halo = ctx.createRadialGradient(cx, cy, radio * 0.8, cx, cy, radio * 1.8);
  halo.addColorStop(0, color(violeta, 0.14 * energia));
  halo.addColorStop(1, color(violeta, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radio * 1.8, 0, VUELTA);
  ctx.fill();

  const interior = ctx.createRadialGradient(
    cx - radio * 0.3,
    cy - radio * 0.35,
    0,
    cx,
    cy,
    radio,
  );
  interior.addColorStop(0, color(violeta, 0.2 * energia));
  interior.addColorStop(0.65, color(azul, 0.07 * energia));
  interior.addColorStop(1, color(azul, 0.03));
  ctx.fillStyle = interior;
  ctx.beginPath();
  ctx.arc(cx, cy, radio, 0, VUELTA);
  ctx.fill();

  dibujarAnillos(ctx, paleta, estado, "detras");

  for (const particula of particulas) {
    const p = proyectar(
      particula.x * 0.92,
      particula.y * 0.92,
      particula.z * 0.92,
      estado.giro,
      estado,
    );
    const cercania = (p.profundidad + 1) / 2;
    const tono =
      particula.tono === 2 ? magenta : particula.tono === 1 ? azul : blanco;
    const alfa = (0.1 + 0.9 * cercania ** 1.6) * energia;
    ctx.fillStyle = color(tono, particula.tono === 2 ? alfa * 0.6 : alfa);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.45 + 1.25 * cercania, 0, VUELTA);
    ctx.fill();
  }

  // Borde de cristal, más luminoso arriba a la izquierda, y un brillo que lo
  // recorre muy despacio
  const borde = ctx.createLinearGradient(
    cx - radio,
    cy - radio,
    cx + radio,
    cy + radio,
  );
  borde.addColorStop(0, color(blanco, 0.85));
  borde.addColorStop(0.35, color(violeta, 0.55));
  borde.addColorStop(0.7, color(azul, 0.18));
  borde.addColorStop(1, color(violeta, 0.4));
  ctx.strokeStyle = borde;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radio, 0, VUELTA);
  ctx.stroke();

  const inicioBrillo = -2.4 + Math.sin(tiempo * 0.12) * 0.5;
  ctx.strokeStyle = color(blanco, 0.45 * energia);
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, radio, inicioBrillo, inicioBrillo + 0.9);
  ctx.stroke();

  dibujarAnillos(ctx, paleta, estado, "delante");

  // Corazón: late muy despacio
  const latido = 0.85 + Math.sin(tiempo * 1.3) * 0.15;
  const corazon = ctx.createRadialGradient(cx, cy, 0, cx, cy, radio * 0.55);
  corazon.addColorStop(0, color(blanco, 0.42 * energia * latido));
  corazon.addColorStop(0.35, color(violeta, 0.22 * energia));
  corazon.addColorStop(1, color(violeta, 0));
  ctx.fillStyle = corazon;
  ctx.beginPath();
  ctx.arc(cx, cy, radio * 0.55, 0, VUELTA);
  ctx.fill();

  // Reacción al elegir: una onda que se expande y se apaga
  if (pulso !== null) {
    const avance = 1 - (1 - pulso) ** 3;
    ctx.strokeStyle = color(violeta, 0.6 * (1 - pulso));
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radio * (1 + 0.9 * avance), 0, VUELTA);
    ctx.stroke();
  }
}

// Versión en lista (móvil): una curva baja del núcleo al primer tema y una
// línea vertical une los demás. El tramo hasta el tema elegido se ilumina; el
// último, hasta «Otro proceso», es discontinuo.
export function dibujarTronco(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  origen: Punto,
  nodos: Punto[],
  activo: number,
) {
  const hueco = 9; // separación alrededor de cada punto
  for (const [i, hasta] of nodos.entries()) {
    const desde = i === 0 ? origen : nodos[i - 1];
    const iluminado = activo >= 0 && i <= activo;
    ctx.strokeStyle = iluminado
      ? color(paleta.violeta, 0.8)
      : color(paleta.azul, activo >= 0 ? 0.14 : 0.3);
    ctx.lineWidth = iluminado ? 1.3 : 1;
    ctx.setLineDash(i === nodos.length - 1 ? [3, 6] : []);
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(desde.x, desde.y);
      ctx.bezierCurveTo(
        desde.x,
        desde.y + 36,
        hasta.x,
        hasta.y - 44,
        hasta.x,
        hasta.y - hueco,
      );
    } else {
      ctx.moveTo(desde.x, desde.y + hueco);
      ctx.lineTo(hasta.x, hasta.y - hueco);
    }
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

export type Conexion = {
  desde: Punto;
  hasta: Punto;
  intensidad: number; // 1 normal; menos si el tema está atenuado
  discontinua: boolean;
  activa: boolean;
};

// Líneas finas del núcleo a cada tema. La del tema elegido brilla más y por
// ella viaja un destello.
export function dibujarConexiones(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  conexiones: Conexion[],
  tiempo: number,
) {
  for (const { desde, hasta, intensidad, discontinua, activa } of conexiones) {
    const degradado = ctx.createLinearGradient(desde.x, desde.y, hasta.x, hasta.y);
    degradado.addColorStop(0, color(paleta.violeta, (activa ? 0.9 : 0.5) * intensidad));
    degradado.addColorStop(1, color(paleta.azul, (activa ? 0.6 : 0.16) * intensidad));
    ctx.strokeStyle = degradado;
    ctx.lineWidth = activa ? 1.3 : 1;
    ctx.setLineDash(discontinua ? [3, 6] : []);
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    ctx.lineTo(hasta.x, hasta.y);
    ctx.stroke();

    if (activa) {
      const f = (tiempo / 2.4) % 1;
      const x = desde.x + (hasta.x - desde.x) * f;
      const y = desde.y + (hasta.y - desde.y) * f;
      const destello = ctx.createRadialGradient(x, y, 0, x, y, 9);
      destello.addColorStop(0, color(paleta.blanco, 0.9 * Math.sin(f * Math.PI)));
      destello.addColorStop(1, color(paleta.violeta, 0));
      ctx.fillStyle = destello;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, VUELTA);
      ctx.fill();
    }
  }
  ctx.setLineDash([]);
}
