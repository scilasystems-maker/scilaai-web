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

// Velos de luz dentro de la esfera, como en las referencias de cristal:
// bandas curvas que giran y respiran despacio. Se suman a la luz de debajo
// (mezcla aditiva) y no salen de la esfera.
const VELOS = [
  { desfase: 0.6, velocidad: 0.07, ancho: 0.34, tono: "azul" },
  { desfase: 3.4, velocidad: -0.05, ancho: 0.26, tono: "violeta" },
] as const;

function dibujarVelos(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  { cx, cy, radio, tiempo, energia }: EstadoNucleo,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radio * 0.985, 0, VUELTA);
  ctx.clip();
  ctx.globalCompositeOperation = "lighter";
  for (const velo of VELOS) {
    const angulo = velo.desfase + tiempo * velo.velocidad;
    const inicio = {
      x: cx + Math.cos(angulo) * radio,
      y: cy + Math.sin(angulo) * radio,
    };
    const dx = Math.cos(angulo + 2.7) * radio + cx - inicio.x;
    const dy = Math.sin(angulo + 2.7) * radio + cy - inicio.y;
    const largo = Math.hypot(dx, dy) || 1;
    const curva = Math.sin(tiempo * 0.35 + velo.desfase) * 0.3 * radio;
    const mitad = velo.ancho * radio * 0.5;
    // Punto a lo largo del velo (t de 0 a 1), desplazado en perpendicular
    const punto = (t: number, desplazamiento: number) => ({
      x: inicio.x + dx * t - (dy / largo) * desplazamiento,
      y: inicio.y + dy * t + (dx / largo) * desplazamiento,
    });
    const a1 = punto(0.3, curva + mitad);
    const a2 = punto(0.7, curva * 0.6 + mitad);
    const b1 = punto(0.3, curva - mitad);
    const b2 = punto(0.7, curva * 0.6 - mitad);
    const tono = paleta[velo.tono];
    const degradado = ctx.createLinearGradient(
      inicio.x,
      inicio.y,
      inicio.x + dx,
      inicio.y + dy,
    );
    degradado.addColorStop(0, color(tono, 0));
    degradado.addColorStop(0.45, color(tono, 0.26 * energia));
    degradado.addColorStop(0.75, color(paleta.blanco, 0.06 * energia));
    degradado.addColorStop(1, color(tono, 0));
    ctx.fillStyle = degradado;
    ctx.beginPath();
    ctx.moveTo(inicio.x, inicio.y);
    ctx.bezierCurveTo(a1.x, a1.y, a2.x, a2.y, inicio.x + dx, inicio.y + dy);
    ctx.bezierCurveTo(b2.x, b2.y, b1.x, b1.y, inicio.x, inicio.y);
    ctx.fill();
  }
  ctx.restore();
}

export function dibujarNucleo(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  particulas: Particula[],
  estado: EstadoNucleo,
) {
  const { cx, cy, radio, energia, tiempo, pulso } = estado;
  const { blanco, violeta, azul, magenta } = paleta;

  // Halo exterior: la esfera ilumina el espacio que la rodea
  const halo = ctx.createRadialGradient(cx, cy, radio * 0.85, cx, cy, radio * 1.8);
  halo.addColorStop(0, color(violeta, 0.22 * energia));
  halo.addColorStop(0.45, color(azul, 0.06 * energia));
  halo.addColorStop(1, color(azul, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, radio * 1.8, 0, VUELTA);
  ctx.fill();

  // Cuerpo de cristal: más luz cerca del borde que en el centro (Fresnel)
  const cuerpo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radio);
  cuerpo.addColorStop(0, color(azul, 0.05));
  cuerpo.addColorStop(0.6, color(violeta, 0.08 * energia));
  cuerpo.addColorStop(0.88, color(violeta, 0.2 * energia));
  cuerpo.addColorStop(0.98, color(blanco, 0.14 * energia));
  cuerpo.addColorStop(1, color(violeta, 0));
  ctx.fillStyle = cuerpo;
  ctx.beginPath();
  ctx.arc(cx, cy, radio, 0, VUELTA);
  ctx.fill();

  dibujarVelos(ctx, paleta, estado);
  dibujarAnillos(ctx, paleta, estado, "detras");

  // Las partículas crecen con la esfera, sin pasar de un tamaño fino
  const tamano = Math.min(Math.max(radio / 140, 0.5), 1.5);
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
    ctx.arc(p.x, p.y, (0.45 + 1.25 * cercania) * tamano, 0, VUELTA);
    ctx.fill();
  }

  // Borde de cristal, más luminoso arriba a la izquierda. Tres trazos de
  // grosor y opacidad distintos le dan brillo propio sin filtros.
  const borde = ctx.createLinearGradient(
    cx - radio,
    cy - radio,
    cx + radio,
    cy + radio,
  );
  borde.addColorStop(0, color(blanco, 0.95));
  borde.addColorStop(0.35, color(violeta, 0.7));
  borde.addColorStop(0.7, color(azul, 0.3));
  borde.addColorStop(1, color(violeta, 0.55));
  ctx.strokeStyle = borde;
  const grosorBorde = Math.max(radio / 120, 0.6);
  for (const [grosor, alfa] of [
    [9, 0.07],
    [3.5, 0.2],
    [1.2, 1],
  ]) {
    ctx.globalAlpha = alfa * Math.min(energia, 1.15);
    ctx.lineWidth = grosor * grosorBorde;
    ctx.beginPath();
    ctx.arc(cx, cy, radio, 0, VUELTA);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Un brillo recorre el borde muy despacio
  const inicioBrillo = -2.4 + Math.sin(tiempo * 0.12) * 0.5;
  ctx.strokeStyle = color(blanco, 0.55 * energia);
  ctx.lineWidth = 2.2 * grosorBorde;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, radio, inicioBrillo, inicioBrillo + 0.9);
  ctx.stroke();

  // Reflejo suave arriba a la izquierda, como en una esfera de cristal
  const reflejo = ctx.createRadialGradient(
    cx - radio * 0.42,
    cy - radio * 0.48,
    0,
    cx - radio * 0.42,
    cy - radio * 0.48,
    radio * 0.42,
  );
  reflejo.addColorStop(0, color(blanco, 0.16 * energia));
  reflejo.addColorStop(1, color(blanco, 0));
  ctx.fillStyle = reflejo;
  ctx.beginPath();
  ctx.arc(cx - radio * 0.42, cy - radio * 0.48, radio * 0.42, 0, VUELTA);
  ctx.fill();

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

// Versión móvil: una espina de luz baja del núcleo entre las dos columnas de
// temas y cada tema se engancha a ella con una rama corta. El tramo hasta el
// tema elegido se ilumina; el último, hasta «Otro proceso», es discontinuo.
export function dibujarEspina(
  ctx: CanvasRenderingContext2D,
  paleta: Paleta,
  origen: Punto,
  nodos: Punto[],
  activo: number,
) {
  const final = nodos[nodos.length - 1];
  const ultimaFila = nodos[nodos.length - 2].y;
  const linea = (
    desde: Punto,
    hasta: Punto,
    iluminada: boolean,
    discontinua = false,
  ) => {
    ctx.strokeStyle = iluminada
      ? color(paleta.violeta, 0.85)
      : color(paleta.azul, activo >= 0 ? 0.16 : 0.34);
    ctx.lineWidth = iluminada ? 1.3 : 1;
    ctx.setLineDash(discontinua ? [3, 6] : []);
    ctx.beginPath();
    ctx.moveTo(desde.x, desde.y);
    ctx.lineTo(hasta.x, hasta.y);
    ctx.stroke();
  };

  linea(origen, { x: origen.x, y: ultimaFila }, false);
  if (activo >= 0) {
    const hastaY = Math.min(nodos[activo].y, ultimaFila);
    linea(origen, { x: origen.x, y: hastaY }, true);
  }
  linea(
    { x: origen.x, y: ultimaFila },
    { x: final.x, y: final.y - 9 },
    activo === nodos.length - 1,
    true,
  );
  for (const [i, nodo] of nodos.slice(0, -1).entries()) {
    const lado = Math.sign(nodo.x - origen.x);
    linea(
      { x: origen.x, y: nodo.y },
      { x: nodo.x - lado * 9, y: nodo.y },
      i === activo,
    );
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
