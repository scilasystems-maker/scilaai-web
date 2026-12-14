import { ANCHO, ALTO, COLOR, ciudad, estrellas, serie } from "./noche";

// Murcia de noche: la torre de la catedral, la fachada y la cúpula, el río
// Segura con un puente de piedra, palmeras y la ciudad con ventanas
// encendidas. Ilustración propia y decorativa (aria-hidden), sin movimiento.

const SUELO = 238;
const RIO = "#100d2e";
const { casas, ventanas } = ciudad({ semilla: 30001, suelo: SUELO, bajoDesde: 600, bajoHasta: 930 });
const cielo = estrellas(968);
const reflejos = (() => {
  const azar = serie(4410);
  return Array.from({ length: 26 }, () => ({ x: Math.round(azar() * ANCHO), y: 244 + Math.round(azar() * 12), ancho: 8 + Math.round(azar() * 14) }));
})();

function palmera(x: number, alto: number) {
  const tx = x + 6;
  const ty = SUELO - alto;
  return (
    <g key={x} fill="none" stroke={COLOR.casa} strokeLinecap="round">
      <path d={`M${x} ${SUELO}Q${x - 2} ${SUELO - alto / 2} ${tx} ${ty}`} strokeWidth="5" />
      <path
        d={`M${tx} ${ty}q-22 -8 -40 10M${tx} ${ty}q-14 -18 -34 -16M${tx} ${ty}q2 -20 -8 -32M${tx} ${ty}q16 -16 34 -12M${tx} ${ty}q24 -4 38 14`}
        strokeWidth="4"
      />
    </g>
  );
}

const ARCOS = [970, 1040, 1110, 1180];

export function SiluetaMurcia({ className = "" }: { className?: string }) {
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
      <circle cx="1200" cy="74" r="36" fill={COLOR.estrella} opacity="0.08" />
      <circle cx="1200" cy="74" r="20" fill={COLOR.luna} opacity="0.9" />

      {/* La catedral: nave, fachada y cúpula */}
      <path d="M700 238V150H900V238Z" fill={COLOR.lejos} />
      <path d="M738 238V130Q790 92 842 130V238Z" fill={COLOR.torre} />
      <path d="M770 238V176Q790 160 810 176V238Z" fill={COLOR.casa} opacity="0.6" />
      <rect x="784" y="128" width="12" height="18" rx="6" fill={COLOR.luz} opacity="0.85" />
      <path d="M862 162V140H898V162Z" fill={COLOR.torre} />
      <path d="M858 142Q880 102 902 142Z" fill={COLOR.torre} />
      <rect x="876" y="98" width="8" height="12" fill={COLOR.torre} />
      {/* La torre, por cuerpos */}
      <path d="M640 238V128H700V238Z" fill={COLOR.torre} />
      <path d="M646 128V96H694V128Z" fill={COLOR.torre} />
      <path d="M652 96V76H688V96Z" fill={COLOR.torre} />
      <path d="M652 77Q670 46 688 77Z" fill={COLOR.torre} />
      <rect x="666" y="40" width="8" height="12" fill={COLOR.torre} />
      <path d="M670 40V31M665 35H675" stroke={COLOR.torre} strokeWidth="2" />
      <rect x="664" y="103" width="12" height="18" rx="6" fill={COLOR.luz} opacity="0.85" />
      <rect x="662" y="146" width="16" height="24" rx="8" fill={COLOR.ventana} />

      {/* La ciudad */}
      {casas.map((c) => (
        <rect key={c.x} x={c.x} y={SUELO - c.alto} width={c.ancho} height={c.alto} fill={COLOR.casa} />
      ))}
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
      {[palmera(120, 96), palmera(196, 78), palmera(1330, 92), palmera(1398, 74)]}

      {/* El río y el puente */}
      <rect x="0" y={SUELO} width={ANCHO} height={ALTO - SUELO} fill={RIO} />
      {reflejos.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.ancho} height="2" rx="1" fill={COLOR.luz} opacity="0.22" />
      ))}
      <path d="M956 260V224H1246V260Z" fill={COLOR.lejos} />
      {ARCOS.map((x) => (
        <path key={x} d={`M${x} 260V248A26 20 0 0 1 ${x + 52} 248V260Z`} fill={RIO} />
      ))}
    </svg>
  );
}
