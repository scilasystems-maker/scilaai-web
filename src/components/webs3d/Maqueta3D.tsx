"use client";

import { useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { SECTORES_WEB3D, type SectorWeb3d } from "@/content/webs3d";

// La web del visitante en un portátil y un móvil con profundidad (CSS 3D,
// sin WebGL): se inclina siguiendo el ratón. Escribe su negocio y elige
// sector y color, y la web se redibuja al momento.

const COLORES = ["#5a16e8", "#0f766e", "#b45309", "#be123c", "#1d4ed8"];

export function Maqueta3D() {
  const [negocio, setNegocio] = useState("");
  const [sector, setSector] = useState<SectorWeb3d>("rest");
  const [color, setColor] = useState(COLORES[0]);
  const [giro, setGiro] = useState({ x: 8, y: -14 });
  const escena = useRef<HTMLDivElement>(null);
  const s = SECTORES_WEB3D[sector];
  const nombre = negocio.trim() || "Tu negocio";

  function mover(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = escena.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setGiro({ x: 8 - y * 10, y: -14 + x * 18 });
  }

  return (
    <div>
      <div
        ref={escena}
        onPointerMove={mover}
        onPointerLeave={() => setGiro({ x: 8, y: -14 })}
        className="relative h-[22rem] sm:h-[26rem] [perspective:1400px]"
      >
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out [transform-style:preserve-3d]"
          style={{ transform: `rotateX(${giro.x}deg) rotateY(${giro.y}deg)` }}
        >
          {/* Portátil */}
          <div className="absolute left-[4%] top-[6%] w-[80%] [transform:translateZ(0px)]">
            <div className="rounded-t-xl border-[6px] border-[#1c1a33] bg-[#1c1a33] shadow-[0_40px_80px_-30px_rgb(18_15_42/0.6)]">
              <Pantalla nombre={nombre} s={s} color={color} />
            </div>
            <div className="mx-[-4%] h-3 rounded-b-xl bg-[#2d2a4a]" />
          </div>
          {/* Móvil, más cerca */}
          <div className="absolute bottom-[4%] right-[2%] w-[26%] min-w-[7.5rem] rounded-[1.4rem] border-[5px] border-[#1c1a33] bg-[#1c1a33] shadow-[0_30px_60px_-20px_rgb(18_15_42/0.7)] [transform:translateZ(80px)]">
            <Pantalla nombre={nombre} s={s} color={color} movil />
          </div>
          {/* Etiquetas flotantes */}
          <span className="absolute left-0 top-[58%] rounded-full bg-raised px-3 py-1.5 text-xs font-semibold shadow-lg ring-1 ring-line [transform:translateZ(120px)]">
            Botón de WhatsApp
          </span>
          <span className="absolute right-[10%] top-0 rounded-full bg-raised px-3 py-1.5 text-xs font-semibold shadow-lg ring-1 ring-line [transform:translateZ(100px)]">
            Lista para Google
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 rounded-2xl border border-line bg-raised p-4">
        <label className="block">
          <span className="text-sm font-semibold">Tu negocio</span>
          <input value={negocio} maxLength={32} onChange={(e) => setNegocio(e.target.value)} placeholder="Tu negocio" className="mt-1.5 block h-11 w-full rounded-xl border border-line bg-bg px-3.5 outline-none focus:border-brand" />
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SECTORES_WEB3D) as SectorWeb3d[]).map((id) => (
            <button key={id} type="button" aria-pressed={sector === id} onClick={() => setSector(id)} className="rounded-full border border-line px-3 py-1.5 text-sm font-medium aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:text-night">
              {SECTORES_WEB3D[id].l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold">Color</span>
          {COLORES.map((c) => (
            <button key={c} type="button" aria-pressed={color === c} aria-label={`Color ${c}`} onClick={() => setColor(c)} className="h-7 w-7 rounded-full ring-offset-2 ring-offset-raised aria-pressed:ring-2 aria-pressed:ring-ink" style={{ background: c }} />
          ))}
        </div>
      </div>
      <p className="ejemplo mt-3">Ejemplo con textos de muestra: tu web se diseña a medida, con tus fotos y tu marca.</p>
    </div>
  );
}

function Pantalla({
  nombre,
  s,
  color,
  movil = false,
}: {
  nombre: string;
  s: (typeof SECTORES_WEB3D)[SectorWeb3d];
  color: string;
  movil?: boolean;
}) {
  return (
    <div className={`overflow-hidden bg-white text-[#120f2a] ${movil ? "aspect-[9/17] rounded-[1rem]" : "aspect-[16/10]"}`}>
      <div className={`flex items-center justify-between ${movil ? "px-2 py-1.5" : "px-4 py-2.5"}`}>
        <span className={`font-bold ${movil ? "text-[0.55rem]" : "text-[0.8rem]"}`} style={{ color }}>{nombre}</span>
        {!movil && (
          <span className="flex gap-3 text-[0.6rem] text-[#5b5775]">
            {s.menu.map((m) => <span key={m}>{m}</span>)}
          </span>
        )}
      </div>
      <div
        className={`mx-2 rounded-lg text-white ${movil ? "px-2 py-3" : "px-5 py-6"}`}
        style={{ background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 50%, #000))` }}
      >
        <p className={`font-bold leading-tight ${movil ? "text-[0.6rem]" : "text-[1.05rem]"}`}>{s.titular}</p>
        {!movil && <p className="mt-1 text-[0.6rem] opacity-85">{s.sub}</p>}
        <span className={`mt-2 inline-flex items-center gap-1 rounded-full bg-white font-semibold ${movil ? "px-1.5 py-0.5 text-[0.45rem]" : "px-2.5 py-1 text-[0.55rem]"}`} style={{ color }}>
          {s.cta}
        </span>
      </div>
      <div className={`grid gap-1.5 ${movil ? "grid-cols-1 p-2" : "grid-cols-3 p-2"}`}>
        {s.bloques.slice(0, movil ? 2 : 3).map(([t, x]) => (
          <div key={t} className="rounded-md bg-[#f6f5fb] p-1.5">
            <p className={`font-semibold ${movil ? "text-[0.45rem]" : "text-[0.6rem]"}`}>{t}</p>
            <p className={`text-[#5b5775] ${movil ? "text-[0.4rem]" : "text-[0.5rem]"}`}>{x}</p>
          </div>
        ))}
      </div>
      {movil && (
        <span className="mx-2 mt-1 flex items-center justify-center gap-1 rounded-full bg-[#25d366] py-1 text-[0.45rem] font-semibold text-[#05361b]">
          <Icono nombre="whatsapp" className="h-2.5 w-2.5" />
          WhatsApp
        </span>
      )}
    </div>
  );
}
