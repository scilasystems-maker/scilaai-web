"use client";

import { useEffect, useRef } from "react";
import { LOGO_ALTO, LOGO_TRAZO } from "@/components/ui/logoTrazado";

// Placa n.º 1 de Scila AI: «Lo real no se copia» (30-12-2026). Dibujada con código (SVG)
// para que se vea nítida a cualquier tamaño: acero cepillado, bisel, cuatro tornillos y
// el texto grabado. El logo es el vector de logoTrazado.ts, con el degradado de la marca.
// Dos efectos (nunca con «reducir movimiento»):
//  - Un brillo cruza el metal una vez cuando la placa aparece en pantalla (y al pasar el ratón).
//  - En el ordenador, la placa se inclina un poco siguiendo el ratón, como si la tuvieras en la mano.
const W = 640;
const H = 440;

// Texto grabado: una línea clara debajo y el texto oscuro encima, como si estuviera hundido
function Grabado({ x, y, tam, peso = 700, anchura = 86, espaciado = 0, ancla = "start", children }: {
  x: number;
  y: number;
  tam: number;
  peso?: number;
  anchura?: number;
  espaciado?: number;
  ancla?: "start" | "end" | "middle";
  children: string;
}) {
  const estilo = {
    fontFamily: "var(--font-instrument), system-ui, sans-serif",
    fontSize: tam,
    fontWeight: peso,
    fontStretch: `${anchura}%`,
    letterSpacing: espaciado,
  };
  return (
    <g style={estilo} textAnchor={ancla}>
      <text x={x} y={y + 1.4} fill="#ffffff" fillOpacity={0.85}>
        {children}
      </text>
      <text x={x} y={y} fill="#1f1c36">
        {children}
      </text>
    </g>
  );
}

function Tornillo({ x, y, giro }: { x: number; y: number; giro: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={10.5} fill="#7c7f92" fillOpacity={0.35} transform="translate(0 1.2)" />
      <circle r={10} fill="url(#placa-tornillo)" stroke="#8b8ea1" strokeWidth={0.8} />
      <g transform={`rotate(${giro})`}>
        <rect x={-6.5} y={-1.2} width={13} height={2.4} rx={1} fill="#6b6e82" />
        <rect x={-6.5} y={0.6} width={13} height={0.8} rx={0.4} fill="#ffffff" fillOpacity={0.7} />
      </g>
    </g>
  );
}

export function PlacaPorque() {
  const marco = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = marco.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Brillo al aparecer
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.brillo = "";
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(el);

    // Inclinación con el ratón (solo con ratón de verdad)
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => io.disconnect();
    let marcoAnim = 0;
    let rx = 0;
    let ry = 0;
    const aplicar = () => {
      marcoAnim = 0;
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    };
    const mover = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width - 0.5;
      const py = (ev.clientY - r.top) / r.height - 0.5;
      ry = px * 10;
      rx = -py * 8;
      if (!marcoAnim) marcoAnim = requestAnimationFrame(aplicar);
    };
    const salir = () => {
      rx = 0;
      ry = 0;
      if (!marcoAnim) marcoAnim = requestAnimationFrame(aplicar);
    };
    const entrar = () => {
      // vuelve a pasar el brillo
      delete el.dataset.brillo;
      void el.offsetWidth;
      el.dataset.brillo = "";
    };
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerleave", salir);
    el.addEventListener("pointerenter", entrar);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerleave", salir);
      el.removeEventListener("pointerenter", entrar);
      if (marcoAnim) cancelAnimationFrame(marcoAnim);
    };
  }, []);

  const escalaLogo = 92 / LOGO_ALTO;

  return (
    <div ref={marco} className="placa-porque">
      <div className="placa-porque-cuerpo">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Placa número 1 de Scila AI, con el logo y la frase «Lo real no se copia»" className="block h-auto w-full">
          <defs>
            {/* Bisel: claro arriba a la izquierda, oscuro abajo a la derecha */}
            <linearGradient id="placa-bisel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.45" stopColor="#c3c6d3" />
              <stop offset="1" stopColor="#7f8296" />
            </linearGradient>
            {/* Acero */}
            <linearGradient id="placa-acero" x1="0" y1="0" x2="0.25" y2="1">
              <stop offset="0" stopColor="#eef0f5" />
              <stop offset="0.38" stopColor="#d3d6e0" />
              <stop offset="0.58" stopColor="#f3f4f8" />
              <stop offset="1" stopColor="#c2c5d1" />
            </linearGradient>
            {/* Cepillado: rayas finas horizontales */}
            <filter id="placa-cepillado" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.9" numOctaves="2" seed="7" />
              <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.36  0 0 0 0 0.45  0 0 0 0.22 0" />
            </filter>
            <radialGradient id="placa-tornillo" cx="0.38" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.55" stopColor="#c9ccd8" />
              <stop offset="1" stopColor="#8f92a5" />
            </radialGradient>
            <linearGradient id="placa-marca" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8a2bf0" />
              <stop offset="0.45" stopColor="#5a16e8" />
              <stop offset="1" stopColor="#1a10d6" />
            </linearGradient>
            <linearGradient id="placa-luz" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <clipPath id="placa-forma">
              <rect x="9" y="9" width={W - 18} height={H - 18} rx="16" />
            </clipPath>
          </defs>

          {/* Bisel y cara de acero */}
          <rect x="0" y="0" width={W} height={H} rx="24" fill="url(#placa-bisel)" />
          <rect x="9" y="9" width={W - 18} height={H - 18} rx="16" fill="url(#placa-acero)" />
          <rect x="9" y="9" width={W - 18} height={H - 18} rx="16" filter="url(#placa-cepillado)" />
          <rect x="9.5" y="9.5" width={W - 19} height={H - 19} rx="15.5" fill="none" stroke="#ffffff" strokeOpacity="0.7" />

          {/* Filete grabado por dentro */}
          <rect x="35" y="35" width={W - 70} height={H - 70} rx="10" fill="none" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="1.4" transform="translate(0 1.2)" />
          <rect x="35" y="35" width={W - 70} height={H - 70} rx="10" fill="none" stroke="#3a3756" strokeOpacity="0.45" strokeWidth="1.4" />

          {/* Logo */}
          <g transform={`translate(74 68) scale(${escalaLogo})`}>
            <path d={LOGO_TRAZO} fill="#ffffff" fillOpacity="0.9" transform={`translate(0 ${1.6 / escalaLogo})`} />
            <path d={LOGO_TRAZO} fill="url(#placa-marca)" />
          </g>

          {/* N.º 1 */}
          <Grabado x={W - 74} y={142} tam={60} peso={700} anchura={88} espaciado={-1} ancla="end">
            N.º 1
          </Grabado>

          {/* Raya */}
          <line x1="74" y1="196" x2={W - 74} y2="196" stroke="#ffffff" strokeOpacity="0.85" strokeWidth="1.4" transform="translate(0 1.2)" />
          <line x1="74" y1="196" x2={W - 74} y2="196" stroke="#3a3756" strokeOpacity="0.4" strokeWidth="1.4" />

          {/* La frase */}
          <Grabado x={72} y={286} tam={78} espaciado={-2}>
            Lo real
          </Grabado>
          <Grabado x={72} y={366} tam={78} espaciado={-2}>
            no se copia
          </Grabado>

          {/* Tornillos */}
          <Tornillo x={58} y={58} giro={28} />
          <Tornillo x={W - 58} y={58} giro={-62} />
          <Tornillo x={58} y={H - 58} giro={-14} />
          <Tornillo x={W - 58} y={H - 58} giro={47} />

          {/* Brillo que cruza el metal */}
          <g clipPath="url(#placa-forma)">
            <rect className="placa-porque-luz" x="-260" y="-80" width="220" height={H + 160} fill="url(#placa-luz)" transform="skewX(-18)" />
          </g>
        </svg>
      </div>
    </div>
  );
}
