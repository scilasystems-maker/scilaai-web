"use client";

import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { EJEMPLOS_WEB3D } from "@/content/webs3d";
import { enlaceWhatsApp } from "@/lib/sitio";

// Las cuatro webs de ejemplo (negocios inventados) en vivo, dentro de un
// marco de navegador. Solo /paginas-web-3d/ejemplos/* se deja enmarcar
// (next.config.ts). En el móvil se abren enteras en vez de en el marco.
export function VisorEjemplos() {
  const [activo, setActivo] = useState<(typeof EJEMPLOS_WEB3D)[number]["id"]>("restaurante");
  const [cargado, setCargado] = useState(false);
  const e = EJEMPLOS_WEB3D.find((x) => x.id === activo) ?? EJEMPLOS_WEB3D[0];
  const ruta = `/paginas-web-3d/ejemplos/${e.id}`;

  return (
    <div>
      <div role="tablist" aria-label="Webs de ejemplo" className="sin-barra -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        {EJEMPLOS_WEB3D.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={x.id === activo}
            onClick={() => {
              setActivo(x.id);
              setCargado(false);
            }}
            className="shrink-0 rounded-full border border-line px-4 py-2.5 font-semibold text-muted aria-selected:border-ink aria-selected:bg-ink aria-selected:text-bg"
          >
            {x.pestana}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_0.5fr]">
        <div className="hidden overflow-hidden rounded-2xl border border-line bg-raised shadow-[0_40px_80px_-45px_rgb(18_15_42/0.6)] md:block">
          <div className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
            </span>
            <span className="flex-1 truncate rounded-md bg-bg px-3 py-1 text-sm text-muted">scilaai.com{ruta}</span>
          </div>
          <div className="relative aspect-[16/10] bg-surface">
            {!cargado && <p className="absolute inset-0 grid place-items-center text-muted">Cargando la web de ejemplo…</p>}
            <iframe
              key={e.id}
              src={`${ruta}?vista`}
              title={`Web de ejemplo ${e.de}: ${e.nombre} (negocio inventado)`}
              loading="lazy"
              onLoad={() => setCargado(true)}
              className="absolute inset-0 h-full w-full"
            />
          </div>
        </div>
        <div>
          <p className="text-sm text-muted">Negocio inventado</p>
          <h3 className="h3 mt-1">{e.nombre}</h3>
          <p className="mt-3 text-muted">{e.texto}</p>
          <div className="mt-6 grid gap-3">
            <a href={ruta} target="_blank" rel="noopener" className="boton boton-secundario">
              <Icono nombre="externo" />
              Abrirla a pantalla completa
            </a>
            <a href={enlaceWhatsApp(`Hola, he visto la web de ejemplo ${e.de} y quiero una así para mi negocio.`)} target="_blank" rel="noopener" className="boton boton-principal">
              Quiero una así
            </a>
          </div>
        </div>
      </div>
      <p className="ejemplo mt-4">Negocios, precios y datos inventados: son ejemplos para que veas cómo quedaría la tuya. Fotos de Pexels.</p>
    </div>
  );
}
