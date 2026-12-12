"use client";

import { useMemo, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import DEMO from "@/content/redes-demo.json";
import { enlaceWhatsApp } from "@/lib/sitio";

// «Mira cómo quedarían tus redes»: un perfil con seis publicaciones hechas
// con plantilla del color elegido. Textos de muestra por sector; lo que
// escribe el visitante se pinta siempre como texto.

type IdSector = keyof typeof DEMO;
const SECTORES: Record<IdSector, string> = {
  cafe: "Cafetería",
  pelu: "Peluquería",
  taller: "Taller",
  dental: "Clínica dental",
  ropa: "Tienda de ropa",
  inmo: "Inmobiliaria",
};
const COLORES = ["#5a16e8", "#0f766e", "#b45309", "#be123c", "#1d4ed8", "#111827"];
const CUANDO = ["Lunes · 9:00", "Martes · 13:00", "Miércoles · 19:30", "Jueves · 13:00", "Viernes · 18:00", "Sábado · 10:30"];
const TIPO: Record<string, string> = { p: "Publicación", c: "Carrusel", r: "Reel" };

export function DemoRedes() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [sector, setSector] = useState<IdSector>("cafe");
  const [color, setColor] = useState(COLORES[0]);
  const [abierta, setAbierta] = useState(0);

  const negocio = nombre.trim() || "Tu negocio";
  const lugar = ciudad.trim() || "Lorca";
  const usuario = `@${negocio.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 22) || "tunegocio"}`;
  const iniciales = negocio.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "TN";
  const datos = DEMO[sector];
  const poner = (t: string) => t.replaceAll("{N}", negocio).replaceAll("{C}", lugar);
  const posts = useMemo(() => datos.p.map(([tipo, titulo, texto, tag]) => ({ tipo, titulo, texto, tag })), [datos]);
  const post = posts[abierta];

  return (
    <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="grid content-start gap-5">
        <label className="block">
          <span className="font-semibold">Nombre de tu negocio</span>
          <input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} placeholder="Tu negocio" className="mt-2 block h-12 w-full rounded-xl border border-line bg-raised px-4 outline-none focus:border-brand" />
        </label>
        <label className="block">
          <span className="font-semibold">Ciudad</span>
          <input value={ciudad} maxLength={30} onChange={(e) => setCiudad(e.target.value)} placeholder="Lorca" className="mt-2 block h-12 w-full rounded-xl border border-line bg-raised px-4 outline-none focus:border-brand" />
        </label>
        <fieldset>
          <legend className="font-semibold">A qué te dedicas</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(SECTORES) as IdSector[]).map((s) => (
              <button key={s} type="button" aria-pressed={sector === s} onClick={() => { setSector(s); setAbierta(0); }} className="rounded-full border border-line px-3.5 py-2 text-[0.95rem] font-medium aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white dark:aria-pressed:text-night">
                {SECTORES[s]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="font-semibold">Tu color de marca</legend>
          <div className="mt-2 flex gap-2.5">
            {COLORES.map((c) => (
              <button key={c} type="button" aria-pressed={color === c} aria-label={`Color ${c}`} onClick={() => setColor(c)} className="h-9 w-9 rounded-full ring-offset-2 ring-offset-bg aria-pressed:ring-2 aria-pressed:ring-ink" style={{ background: c }} />
            ))}
          </div>
        </fieldset>
        <a href={enlaceWhatsApp(`Hola, quiero que llevéis las redes de mi negocio. Mi negocio es: ${negocio} (${SECTORES[sector].toLowerCase()}, ${lugar}).`)} target="_blank" rel="noopener" className="boton boton-principal mt-2 w-fit">
          <Icono nombre="whatsapp" />
          Quiero mis redes así
        </a>
      </div>

      <figure>
        <div className="rounded-[1.5rem] border border-line bg-raised p-5 md:p-6">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-lg font-bold text-white ring-4 ring-brand-soft" style={{ background: color }}>{iniciales}</span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{negocio}</p>
              <p className="text-sm text-muted">{usuario}</p>
              <p className="mt-1 text-[0.9rem]">{poner(datos.bio)}</p>
            </div>
          </div>
          <div className="sin-barra mt-4 flex gap-3 overflow-x-auto pb-1">
            {datos.st.map((s) => (
              <span key={s} className="flex shrink-0 flex-col items-center gap-1 text-[0.75rem] text-muted">
                <span className="h-12 w-12 rounded-full p-[2px]" style={{ background: `linear-gradient(135deg, ${color}, #f59e0b)` }}>
                  <span className="block h-full w-full rounded-full border-2 border-raised bg-surface" />
                </span>
                {s}
              </span>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-1.5">
            {posts.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={abierta === i}
                onClick={() => setAbierta(i)}
                className="relative aspect-square overflow-hidden rounded-lg p-2.5 text-left text-white ring-offset-2 ring-offset-raised aria-pressed:ring-2 aria-pressed:ring-ink"
                style={{ background: `linear-gradient(150deg, ${color}, color-mix(in oklab, ${color} 55%, #000))` }}
              >
                <span className="text-[0.62rem] font-semibold opacity-80">{TIPO[p.tipo]}</span>
                <span className="mt-1 block text-[0.8rem] font-semibold leading-tight sm:text-[0.95rem]">{poner(p.titulo)}</span>
                {p.tipo === "r" && <Icono nombre="ojo" className="absolute bottom-2 right-2 h-4 w-4 opacity-80" />}
              </button>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-surface p-4" aria-live="polite">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              <span className="font-semibold text-ink">{TIPO[post.tipo]}</span>
              <span>Programada: {CUANDO[abierta]}</span>
              <span className="inline-flex items-center gap-1 text-ok"><Icono nombre="check" className="h-4 w-4" />Revisada por el equipo</span>
            </p>
            <p className="mt-2">{poner(post.texto)}</p>
            <p className="mt-2 text-sm text-brand-ink dark:text-brand-strong">#{post.tag.replaceAll(" ", " #")} #{lugar.toLowerCase().replace(/\s+/g, "")}</p>
          </div>
        </div>
        <figcaption className="ejemplo mt-3">
          Ejemplo con textos de muestra. En tus redes, las publicaciones se hacen con tus fotos y vídeos y una persona del equipo las revisa antes de publicar.
        </figcaption>
      </figure>
    </div>
  );
}
