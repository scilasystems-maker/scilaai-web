"use client";

import { useEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { SECTORES_APP, type SectorApp } from "@/content/apps";

// La app del visitante en un móvil (CSS 3D, sin WebGL), con su icono en la
// pantalla de inicio y el panel del negocio al lado. Se puede tocar: reservar
// un hueco en el móvil lo apunta en el panel y saca el aviso arriba.
// Escribe su negocio y elige sector y color, y la app se redibuja al momento.
// Lo que escribe el visitante va siempre como texto (React lo escapa).
// En el móvil no se inclina: el panel va debajo del teléfono.

const COLORES = ["#5a16e8", "#0f766e", "#b45309", "#be123c", "#1d4ed8"];
type Pestana = "inicio" | "accion" | "tercera";

export function MaquetaApp() {
  const [negocio, setNegocio] = useState("");
  const [sector, setSector] = useState<SectorApp>("rest");
  const [color, setColor] = useState(COLORES[0]);
  const [pestana, setPestana] = useState<Pestana>("inicio");
  const [elegido, setElegido] = useState<string | null>(null);
  const [nuevos, setNuevos] = useState<string[]>([]);
  const [aviso, setAviso] = useState(false);
  const [giro, setGiro] = useState({ x: 6, y: -12 });
  const escena = useRef<HTMLDivElement>(null);
  const s = SECTORES_APP[sector];
  const nombre = negocio.trim() || "Tu negocio";
  const inicial = nombre.charAt(0).toUpperCase();
  const fondo = `linear-gradient(140deg, ${color}, color-mix(in oklab, ${color} 55%, #000))`;

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(false), 3800);
    return () => clearTimeout(t);
  }, [aviso]);

  function cambiarSector(id: SectorApp) {
    setSector(id);
    setPestana("inicio");
    setElegido(null);
    setNuevos([]);
    setAviso(false);
  }

  function elegir(h: string) {
    setElegido(h);
    setNuevos((n) => [s.aviso.replace("{h}", h), ...n].slice(0, 2));
    setAviso(true);
  }

  function mover(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = escena.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    setGiro({ x: 6 - y * 8, y: -12 + x * 16 });
  }

  return (
    <div>
      <div ref={escena} onPointerMove={mover} onPointerLeave={() => setGiro({ x: 6, y: -12 })} className="relative [perspective:1400px]">
        <div
          className="relative transition-transform duration-300 ease-out sm:[transform-style:preserve-3d] sm:[transform:rotateX(var(--rx))_rotateY(var(--ry))]"
          style={{ "--rx": `${giro.x}deg`, "--ry": `${giro.y}deg` } as React.CSSProperties}
        >
          {/* El móvil con la app */}
          <div
            role="group"
            aria-label={`Ejemplo de la app de ${nombre}`}
            className="relative mx-auto w-[15.5rem] rounded-[2.2rem] border-[7px] border-[#1c1a33] bg-[#1c1a33] shadow-[0_40px_80px_-30px_rgb(18_15_42/0.65)]"
          >
            <div className="relative flex aspect-[9/18.4] flex-col overflow-hidden rounded-[1.7rem] bg-white text-[#120f2a]">
              {/* Barra de estado */}
              <div className="flex items-center justify-between px-5 pt-2 text-[0.62rem] font-semibold">
                <span className="num">9:41</span>
                <span className="h-4 w-16 rounded-full bg-[#1c1a33]" aria-hidden="true" />
                <span className="flex gap-0.5" aria-hidden="true">
                  <i className="h-1.5 w-1.5 rounded-full bg-[#120f2a]" />
                  <i className="h-1.5 w-1.5 rounded-full bg-[#120f2a]" />
                  <i className="h-1.5 w-3 rounded-full bg-[#120f2a]" />
                </span>
              </div>

              {/* Aviso en el móvil */}
              {aviso && elegido && (
                <div className="aparece absolute inset-x-2 top-7 z-10 rounded-2xl bg-white/95 p-2.5 text-[0.66rem] shadow-[0_10px_30px_-8px_rgb(18_15_42/0.45)] ring-1 ring-black/5 backdrop-blur" role="status">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <span className="grid h-4 w-4 place-items-center rounded-[0.3rem] text-[0.5rem] text-white" style={{ background: fondo }}>{inicial}</span>
                    {nombre}
                    <span className="ml-auto font-normal text-[#5b5775]">ahora</span>
                  </p>
                  <p className="mt-1 leading-snug">Hecho: {s.hecho.replace("{h}", elegido)}.</p>
                </div>
              )}

              {/* Cabecera de la app */}
              <div className="flex items-center gap-2 px-3.5 pb-2 pt-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[0.6rem] text-sm font-bold text-white" style={{ background: fondo }}>{inicial}</span>
                <span className="min-w-0 truncate text-[0.82rem] font-bold" style={{ color }}>{nombre}</span>
                <Icono nombre="campana" className="ml-auto h-4 w-4 text-[#5b5775]" />
              </div>

              {/* Pantallas */}
              <div className="min-h-0 flex-1 overflow-hidden px-3">
                {pestana === "inicio" && (
                  <div key={`i-${sector}`} className="aparece">
                    <div className="rounded-2xl p-3.5 text-white" style={{ background: fondo }}>
                      <p className="text-[0.95rem] font-bold leading-tight">{s.saludo}</p>
                      <p className="mt-1 text-[0.66rem] leading-snug opacity-90">{s.sub}</p>
                      <button
                        type="button"
                        onClick={() => setPestana("accion")}
                        className="mt-2.5 inline-flex h-8 items-center rounded-full bg-white px-3 text-[0.7rem] font-semibold"
                        style={{ color }}
                      >
                        {s.accion}
                      </button>
                    </div>
                    <ul className="mt-2.5 grid gap-1.5">
                      {s.tarjetas.map(([t, x]) => (
                        <li key={t} className="rounded-xl bg-[#f4f3fa] px-3 py-2">
                          <p className="text-[0.68rem] font-semibold">{t}</p>
                          <p className="text-[0.62rem] text-[#5b5775]">{x}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {pestana === "accion" && !elegido && (
                  <div key={`a-${sector}`} className="aparece">
                    <p className="pt-1 text-[0.8rem] font-semibold leading-snug">{s.pregunta}</p>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      {s.huecos.map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => elegir(h)}
                          className="h-11 rounded-xl border border-[#e4e1f0] px-1 text-[0.7rem] font-semibold transition-colors hover:border-current"
                          style={{ color }}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                    <p className="mt-2.5 text-[0.6rem] text-[#5b5775]">Toca una opción.</p>
                  </div>
                )}

                {pestana === "accion" && elegido && (
                  <div key={`h-${elegido}`} className="aparece pt-3 text-center">
                    <span className="sello text-[0.85rem]" style={{ color }}>{s.sello}</span>
                    <p className="mt-4 text-[0.82rem] font-semibold leading-snug">{s.hecho.replace("{h}", elegido)}</p>
                    <p className="mt-1 text-[0.62rem] text-[#5b5775]">Ya está en el panel de {nombre}.</p>
                    <button
                      type="button"
                      onClick={() => setElegido(null)}
                      className="mt-3 h-9 rounded-full px-3.5 text-[0.68rem] font-semibold text-white"
                      style={{ background: color }}
                    >
                      Hacer otra
                    </button>
                  </div>
                )}

                {pestana === "tercera" && (
                  <div key={`t-${sector}`} className="aparece pt-1">
                    <p className="text-[0.8rem] font-semibold">{s.tercera}</p>
                    <div className="mt-2.5 rounded-2xl p-3.5 text-white" style={{ background: fondo }}>
                      <p className="text-[0.7rem] font-semibold">{nombre}</p>
                      <div className="mt-3 flex gap-1" aria-hidden="true">
                        {Array.from({ length: 8 }, (_, i) => (
                          <span key={i} className={`h-2 flex-1 rounded-full ${i < 6 ? "bg-white" : "bg-white/30"}`} />
                        ))}
                      </div>
                      <p className="mt-3 text-[0.66rem] leading-snug opacity-95">{s.tarjeta}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Barra de pestañas */}
              <nav aria-label="Pestañas de la app de ejemplo" className="grid grid-cols-3 border-t border-[#ecebf3] px-1 pb-2.5 pt-0.5">
                {([
                  ["inicio", "Inicio", "chispa"],
                  ["accion", s.accion, "agenda"],
                  ["tercera", s.tercera, "estrella"],
                ] as const).map(([id, texto, icono]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={pestana === id}
                    onClick={() => setPestana(id)}
                    className="flex h-11 flex-col items-center justify-center gap-0.5 text-[0.58rem] font-semibold text-[#8b87a3]"
                    style={pestana === id ? { color } : undefined}
                  >
                    <Icono nombre={icono} className="h-4 w-4" />
                    {texto}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* El panel del negocio */}
          <div className="mt-5 rounded-2xl bg-raised p-4 shadow-[0_24px_60px_-24px_rgb(18_15_42/0.45)] ring-1 ring-line sm:absolute sm:-right-4 sm:top-[54%] sm:mt-0 sm:w-[12.75rem] sm:[transform:translateZ(90px)]">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Icono nombre="tabla" className="h-4 w-4 text-brand-ink dark:text-brand-strong" />
              Tu panel
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{nombre} · hoy</p>
            <ul className="mt-3 grid gap-1.5 text-[0.8rem]">
              {nuevos.map((n) => (
                <li key={n} className="aparece flex items-center justify-between gap-2 rounded-lg bg-brand-soft px-2.5 py-1.5">
                  <span className="min-w-0 truncate">{n}</span>
                  <span className="shrink-0 text-[0.65rem] font-semibold text-brand-ink dark:text-brand-strong">Nuevo</span>
                </li>
              ))}
              {s.panel.slice(0, 3 - nuevos.length).map((n) => (
                <li key={n} className="truncate rounded-lg bg-surface px-2.5 py-1.5 text-muted">{n}</li>
              ))}
            </ul>
          </div>

          {/* El icono en la pantalla de inicio */}
          <div className="hidden rounded-2xl bg-raised p-3.5 shadow-[0_24px_60px_-24px_rgb(18_15_42/0.45)] ring-1 ring-line sm:absolute sm:bottom-[16%] sm:left-0 sm:block sm:[transform:translateZ(120px)]">
            <div className="grid grid-cols-3 gap-2.5" aria-hidden="true">
              {["#e9e6f5", "#e9e6f5", "", "#e9e6f5", "#e9e6f5", "#e9e6f5"].map((c, i) =>
                c ? (
                  <span key={i} className="h-9 w-9 rounded-[0.65rem] dark:opacity-40" style={{ background: c }} />
                ) : (
                  <span key={i} className="grid h-9 w-9 place-items-center rounded-[0.65rem] text-sm font-bold text-white ring-2 ring-white" style={{ background: fondo }}>
                    {inicial}
                  </span>
                ),
              )}
            </div>
            <p className="mt-2 max-w-[8.5rem] truncate text-center text-[0.7rem] font-semibold">{nombre}</p>
            <p className="text-center text-[0.62rem] text-muted">en su móvil</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-line bg-raised p-4">
        <label className="block">
          <span className="text-sm font-semibold">Tu negocio</span>
          <input
            value={negocio}
            maxLength={28}
            onChange={(e) => setNegocio(e.target.value)}
            placeholder="Tu negocio"
            className="mt-1.5 block h-11 w-full rounded-xl border border-line bg-bg px-3.5 outline-none focus:border-brand"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(SECTORES_APP) as SectorApp[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={sector === id}
              onClick={() => cambiarSector(id)}
              className="min-h-11 rounded-full border border-line px-3.5 text-sm font-medium aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:text-night"
            >
              {SECTORES_APP[id].l}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold">Color</span>
          {COLORES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={color === c}
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              className="h-8 w-8 rounded-full ring-offset-2 ring-offset-raised aria-pressed:ring-2 aria-pressed:ring-ink"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>
      <p className="ejemplo mt-3">Ejemplo con datos inventados: tu app se diseña a medida, con tu marca y lo que necesite tu negocio.</p>
    </div>
  );
}
