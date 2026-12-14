import { ALTO, ANCHO, COLOR, almenas, ciudad, estrellas } from "./noche";

// Lorca de noche: el cerro del castillo con sus dos torres, la ciudad debajo y
// algunas ventanas encendidas. Ilustración propia y decorativa (aria-hidden),
// sin movimiento.

const { casas, ventanas } = ciudad({ semilla: 30800, bajoDesde: 560, bajoHasta: 1120 });
const cielo = estrellas(1460);

export function SiluetaLorca({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className={`block w-full ${className}`}
    >
      {cielo.map((e, i) => (
        <circle key={i} cx={e.x} cy={e.y} r={e.r} fill={COLOR.estrella} opacity={0.5} />
      ))}
      {/* Luna */}
      <circle cx="170" cy="88" r="36" fill={COLOR.estrella} opacity="0.08" />
      <circle cx="170" cy="88" r="20" fill={COLOR.luna} opacity="0.9" />

      {/* El cerro del castillo */}
      <path d="M360 260C480 214 560 150 660 116C720 96 760 92 820 90L1010 86C1080 88 1150 128 1230 184C1290 226 1340 248 1400 260Z" fill={COLOR.cerro} />
      {/* Muralla con almenas sobre el cerro */}
      <path d="M690 112L700 100H1000L1030 110V118H690Z" fill={COLOR.lejos} />
      <path d={almenas(700, 1000, 100)} fill={COLOR.lejos} />
      {/* Torre del Espolón (a la izquierda) */}
      <path d="M716 100V62H756V100Z" fill={COLOR.torre} />
      <path d={almenas(716, 762, 62)} fill={COLOR.torre} />
      {/* Torre Alfonsina (la grande) */}
      <path d="M896 100V22H962V100Z" fill={COLOR.torre} />
      <path d={almenas(896, 968, 22)} fill={COLOR.torre} />
      <rect x="924" y="44" width="8" height="14" rx="4" fill={COLOR.luz} opacity="0.85" />

      {/* La ciudad */}
      {casas.map((c) => (
        <rect key={c.x} x={c.x} y={ALTO - c.alto} width={c.ancho} height={c.alto} fill={COLOR.casa} />
      ))}
      {/* Dos campanarios con cúpula */}
      <path d="M286 260V150H318V260Z M282 150H322L302 128Z" fill={COLOR.casa} />
      <circle cx="302" cy="124" r="5" fill={COLOR.casa} />
      <path d="M1236 260V136H1268V260Z M1232 136Q1252 104 1272 136Z" fill={COLOR.casa} />
      <rect x="1247" y="150" width="10" height="16" rx="5" fill={COLOR.luz} opacity="0.8" />
      {ventanas.map((v, i) => (
        <rect
          key={i}
          x={v.x}
          y={v.y}
          width="5"
          height="7"
          rx="1"
          fill={v.encendida ? COLOR.luz : COLOR.ventana}
          opacity={v.encendida ? 0.9 : 0.7}
        />
      ))}
    </svg>
  );
}
