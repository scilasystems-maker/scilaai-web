// Dónde trabajamos: anillos alrededor de Lorca. En persona en Lorca y en la
// Región de Murcia; en remoto en el resto de España y en otros países.
// Los colores salen de los tokens, así funciona en claro y en oscuro.

const C = 260;

const ANILLOS = [
  { r: 248, titulo: "Otros países", modo: "en remoto", relleno: "fill-surface", trazo: "stroke-line", discontinuo: true },
  { r: 192, titulo: "Toda España", modo: "en remoto", relleno: "fill-brand-soft/40", trazo: "stroke-line", discontinuo: false },
  { r: 134, titulo: "Región de Murcia", modo: "en persona", relleno: "fill-brand-soft", trazo: "stroke-brand/30", discontinuo: false },
];

// Pueblos de la Región de Murcia, en el anillo de «en persona»
const PUEBLOS = [
  { nombre: "Totana", angulo: 52 },
  { nombre: "Murcia", angulo: 80 },
  { nombre: "Cartagena", angulo: 112 },
  { nombre: "Águilas", angulo: 196 },
  { nombre: "Puerto Lumbreras", angulo: 248 },
];

function punto(angulo: number, r: number) {
  const a = (angulo * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
}

export function RadarZonas({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 520" role="img" aria-labelledby="radar-titulo" className={`h-auto w-full ${className}`}>
      <title id="radar-titulo">
        Dónde trabajamos: en persona en Lorca, sus pedanías y la Región de Murcia; en remoto en toda España y en otros países.
      </title>
      {ANILLOS.map((a) => (
        <circle
          key={a.titulo}
          cx={C}
          cy={C}
          r={a.r}
          className={`${a.relleno} ${a.trazo}`}
          strokeWidth="1.5"
          strokeDasharray={a.discontinuo ? "6 7" : undefined}
        />
      ))}
      {ANILLOS.map((a, i) => {
        const interior = i < ANILLOS.length - 1 ? ANILLOS[i + 1].r : 70;
        const y = C - a.r + (a.r - interior) / 2;
        return (
          <g key={`t-${a.titulo}`}>
            <text x={C} y={y - 2} textAnchor="middle" className="fill-ink text-[17px] font-semibold">
              {a.titulo}
            </text>
            <text x={C} y={y + 16} textAnchor="middle" className="fill-muted text-[13.5px]">
              {a.modo}
            </text>
          </g>
        );
      })}
      {PUEBLOS.map((p) => {
        const { x, y } = punto(p.angulo, 104);
        const derecha = p.angulo > 0 && p.angulo < 180;
        return (
          <g key={p.nombre}>
            <circle cx={x} cy={y} r="3.5" className="fill-brand" />
            <text
              x={derecha ? x + 8 : x - 8}
              y={y + 4}
              textAnchor={derecha ? "start" : "end"}
              className="fill-muted text-[13px]"
            >
              {p.nombre}
            </text>
          </g>
        );
      })}
      {/* Lorca, en el centro */}
      <circle cx={C} cy={C} r="70" className="fill-brand" />
      <circle cx={C} cy={C} r="70" className="fill-none stroke-brand/40" strokeWidth="10" />
      <path
        d={`M${C} ${C - 44}c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16z`}
        className="fill-white"
      />
      <circle cx={C} cy={C - 28} r="5.5" className="fill-brand" />
      <text x={C} y={C + 22} textAnchor="middle" className="fill-white text-[19px] font-semibold">
        Lorca
      </text>
      <text x={C} y={C + 39} textAnchor="middle" className="fill-white/80 text-[12.5px]">
        y pedanías
      </text>
    </svg>
  );
}
