"use client";

import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { PLANES_HERMES } from "@/content/hermes";
import { enlaceWhatsApp } from "@/lib/sitio";
import { entero } from "@/lib/formato";

const eur = entero;

export function PlanesHermes() {
  const [anual, setAnual] = useState(false);
  return (
    <div>
      <div role="radiogroup" aria-label="Forma de pago" className="inline-flex rounded-full border border-line bg-raised p-1">
        {[
          { v: false, t: "Al mes" },
          { v: true, t: "Al año" },
        ].map((o) => (
          <button
            key={o.t}
            type="button"
            role="radio"
            aria-checked={anual === o.v}
            onClick={() => setAnual(o.v)}
            className="rounded-full px-5 py-2 text-sm font-semibold text-muted transition-colors aria-checked:bg-ink aria-checked:text-bg"
          >
            {o.t}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {PLANES_HERMES.map((p) => {
          const destacado = Boolean(p.recomendado);
          return (
            <article
              key={p.id}
              className={`flex flex-col rounded-[1.5rem] p-7 ${destacado ? "bg-night text-night-ink ring-2 ring-brand" : "border border-line bg-raised"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold">{p.nombre}</h3>
                  <p className={`mt-1 ${destacado ? "text-night-muted" : "text-muted"}`}>{p.lema}</p>
                </div>
                {p.recomendado && (
                  <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">{p.recomendado}</span>
                )}
              </div>
              <p className="mt-7 flex items-baseline gap-1.5">
                <span className="num text-[3.25rem] font-semibold leading-none tracking-tight [font-stretch:80%]">
                  {eur(anual ? p.precioAnio : p.precioMes)} €
                </span>
                <span className={destacado ? "text-night-muted" : "text-muted"}>{anual ? "al año" : "al mes"}</span>
              </p>
              <p className={`mt-2 text-sm ${destacado ? "text-night-muted" : "text-muted"}`}>
                {anual ? `Equivale a ${p.precioMes} € al mes` : `o ${eur(p.precioAnio)} € al año`} · sin IVA
              </p>
              <p className={`mt-6 rounded-xl px-4 py-3 text-[0.95rem] ${destacado ? "bg-white/8" : "bg-surface"}`}>
                <b className="num">{eur(p.mensajes)} mensajes al mes</b>
                <span className={`block text-sm ${destacado ? "text-night-muted" : "text-muted"}`}>Más o menos, {p.conversaciones}</span>
              </p>
              <ul className="mt-6 grid flex-1 content-start gap-3">
                {p.incluye.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <Icono nombre="check" className={`mt-1 h-4.5 w-4.5 shrink-0 ${destacado ? "text-[#4fd1a1]" : "text-ok"}`} />
                    {i}
                  </li>
                ))}
              </ul>
              <a
                href={enlaceWhatsApp(`Hola, me interesa ${p.nombre}.`)}
                target="_blank"
                rel="noopener"
                className={`boton mt-8 ${destacado ? "boton-claro" : "boton-secundario"}`}
              >
                Quiero {p.nombre}
              </a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
