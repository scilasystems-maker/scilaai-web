// Lorca de noche: el cerro del castillo con sus dos torres, la ciudad debajo y
// algunas ventanas encendidas. Ilustración propia y decorativa (aria-hidden),
// sin movimiento. Las casas salen de una serie fija, así que el dibujo es
// siempre el mismo en el servidor y en el navegador.

const ANCHO = 1440;
const ALTO = 260;

// Generador de números fijo (siempre la misma serie)
function serie(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Casa = { x: number; ancho: number; alto: number };
type Ventana = { x: number; y: number; encendida: boolean };

function ciudad() {
  const azar = serie(30800);
  const casas: Casa[] = [];
  const ventanas: Ventana[] = [];
  let x = -10;
  while (x < ANCHO + 10) {
    const ancho = 34 + Math.round(azar() * 46);
    // Más bajas al pie del cerro, para que se vea el castillo
    const bajoCerro = x > 560 && x < 1120;
    const alto = Math.round((bajoCerro ? 34 : 46) + azar() * (bajoCerro ? 34 : 70));
    casas.push({ x, ancho, alto });
    for (let vy = ALTO - alto + 12; vy < ALTO - 14; vy += 16) {
      for (let vx = x + 8; vx < x + ancho - 10; vx += 13) {
        const r = azar();
        if (r < 0.5) ventanas.push({ x: vx, y: vy, encendida: r < 0.16 });
      }
    }
    x += ancho + Math.round(azar() * 4);
  }
  return { casas, ventanas };
}

const { casas, ventanas } = ciudad();

// Almenas a lo largo de un tramo de muralla
function almenas(x1: number, x2: number, y: number) {
  const trozos: string[] = [];
  for (let x = x1; x < x2 - 6; x += 14) trozos.push(`M${x} ${y}h7v-7h-7z`);
  return trozos.join("");
}

export function SiluetaLorca({ className = "" }: { className?: string }) {
  const azar = serie(1460);
  const estrellas = Array.from({ length: 34 }, () => ({
    x: Math.round(azar() * ANCHO),
    y: Math.round(azar() * 120),
    r: azar() < 0.2 ? 1.6 : 1,
  }));
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={`block w-full ${className}`}
    >
      {estrellas.map((e, i) => (
        <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#c8bbff" opacity={0.5} />
      ))}
      {/* Luna */}
      <circle cx="170" cy="88" r="36" fill="#c8bbff" opacity="0.08" />
      <circle cx="170" cy="88" r="20" fill="#ece6ff" opacity="0.9" />

      {/* El cerro del castillo */}
      <path d="M360 260C480 214 560 150 660 116C720 96 760 92 820 90L1010 86C1080 88 1150 128 1230 184C1290 226 1340 248 1400 260Z" fill="#1b1747" />
      {/* Muralla con almenas sobre el cerro */}
      <path d="M690 112L700 100H1000L1030 110V118H690Z" fill="#26205e" />
      <path d={almenas(700, 1000, 100)} fill="#26205e" />
      {/* Torre del Espolón (a la izquierda) */}
      <path d="M716 100V62H756V100Z" fill="#2c2570" />
      <path d={almenas(716, 762, 62)} fill="#2c2570" />
      {/* Torre Alfonsina (la grande) */}
      <path d="M896 100V22H962V100Z" fill="#2c2570" />
      <path d={almenas(896, 968, 22)} fill="#2c2570" />
      <rect x="924" y="44" width="8" height="14" rx="4" fill="#f2b66b" opacity="0.85" />

      {/* La ciudad */}
      {casas.map((c) => (
        <rect key={c.x} x={c.x} y={ALTO - c.alto} width={c.ancho} height={c.alto} fill="#120f33" />
      ))}
      {/* Dos campanarios con cúpula */}
      <path d="M286 260V150H318V260Z M282 150H322L302 128Z" fill="#120f33" />
      <circle cx="302" cy="124" r="5" fill="#120f33" />
      <path d="M1236 260V136H1268V260Z M1232 136Q1252 104 1272 136Z" fill="#120f33" />
      <rect x="1247" y="150" width="10" height="16" rx="5" fill="#f2b66b" opacity="0.8" />
      {ventanas.map((v, i) => (
        <rect
          key={i}
          x={v.x}
          y={v.y}
          width="5"
          height="7"
          rx="1"
          fill={v.encendida ? "#f2b66b" : "#241f52"}
          opacity={v.encendida ? 0.9 : 0.7}
        />
      ))}
    </svg>
  );
}
