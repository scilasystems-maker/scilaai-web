"use client";

import { useId, useState } from "react";
import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { decimal, entero } from "@/lib/formato";

// Lo que pagarías al mes con cada plan, contando los mensajes de más y lo que
// cobra Meta aparte (aproximado: una respuesta por mensaje).
const eur = decimal;

export function CalculadoraHermes() {
  const [mensajes, setMensajes] = useState(1200);
  const id = useId();

  const meta = Math.max(0, mensajes - HERMES_TARIFAS.metaGratis) * HERMES_TARIFAS.metaPorRespuesta;
  const filas = PLANES_HERMES.map((p) => {
    const extra = Math.max(0, mensajes - p.mensajes) * HERMES_TARIFAS.mensajeExtra;
    return { ...p, extra, total: p.precioMes + extra + meta };
  });
  const mejor = filas.reduce((a, b) => (b.total < a.total ? b : a));

  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      <div>
        <label htmlFor={id} className="font-semibold">Mensajes de clientes al mes</label>
        <div className="mt-3 flex items-baseline gap-3">
          <output htmlFor={id} className="text-[3rem] font-semibold leading-none tracking-tight [font-stretch:80%]">
            {entero(mensajes)}
          </output>
          <span className="text-muted">≈ {entero(Math.round(mensajes / 5))} conversaciones</span>
        </div>
        <input
          id={id}
          type="range"
          min={100}
          max={6000}
          step={100}
          value={mensajes}
          onChange={(e) => setMensajes(Number(e.target.value))}
          className="mt-6 w-full accent-[var(--c-brand)]"
        />
        <div className="mt-1 flex justify-between text-sm text-muted">
          <span>100</span>
          <span>6.000</span>
        </div>
        <p className="mt-6 text-sm text-muted">
          Precios sin IVA. Lo de Meta es aproximado: las primeras 1.000 respuestas del mes son gratis y después, 0,0166 € cada una. No incluye recordatorios (0,0166 € cada uno, gratis si el cliente te escribió en las últimas 24 horas), peticiones de reseña (entre 0,0166 y 0,0585 €) ni promociones (0,0585 € por persona).
        </p>
      </div>
      <ul className="grid gap-3" aria-live="polite">
        {filas.map((f) => (
          <li
            key={f.id}
            className={`rounded-2xl border p-5 ${f.id === mejor.id ? "border-brand bg-brand-soft/60" : "border-line bg-raised"}`}
          >
            <div className="flex items-center justify-between gap-4">
              <p className="font-semibold">
                {f.nombre}
                {f.id === mejor.id && <span className="ml-2 rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-white dark:text-night">Te sale mejor</span>}
              </p>
              <p className="num text-2xl font-semibold">{eur(f.total)} €</p>
            </div>
            <p className="mt-1 text-sm text-muted">
              Cuota {f.precioMes} € · mensajes de más {eur(f.extra)} € · Meta {eur(meta)} €
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
