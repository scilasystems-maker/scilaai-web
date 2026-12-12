"use client";

import { useEffect, useState } from "react";
import { ConGlosario } from "@/components/planes/Termino";
import { Icono } from "@/components/ui/Icono";
import { enlaceWhatsApp } from "@/lib/sitio";

// Piezas comunes de las páginas con planes (SEO y redes): el selector «¿Qué
// plan es para ti?», el explorador de planes y la calculadora de clientes.

export type PlanVista = {
  id: string;
  nombre: string;
  corto?: string;
  precio: number;
  lema: string;
  idealPara: string;
  alEmpezar?: string;
  base?: string;
  incluye: string[];
  noIncluye?: string;
  nota?: string;
  etiqueta?: string;
  cifras?: { valor: string; etiqueta: string }[];
};

const PLAN_ELEGIDO = "scila:plan";

// Elegir un plan desde el selector lo abre en el explorador
function elegirPlan(id: string) {
  window.dispatchEvent(new CustomEvent(PLAN_ELEGIDO, { detail: id }));
  document.getElementById("planes")?.scrollIntoView({ behavior: "smooth" });
}

export function ElegirPlan({
  opciones,
  planes,
}: {
  opciones: readonly { titulo: string; texto: string; plan: string }[];
  planes: PlanVista[];
}) {
  const [elegida, setElegida] = useState(1);
  const plan = planes.find((p) => p.id === opciones[elegida].plan) ?? planes[0];
  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <div role="radiogroup" aria-label="Lo que más se parece a tu negocio" className="grid gap-2.5">
        {opciones.map((o, i) => (
          <button
            key={o.titulo}
            type="button"
            role="radio"
            aria-checked={elegida === i}
            onClick={() => setElegida(i)}
            className="flex items-start gap-4 rounded-2xl border border-line bg-raised p-4 text-left transition-colors hover:border-ink/40 aria-checked:border-brand aria-checked:shadow-[inset_0_0_0_1px_var(--c-brand)]"
          >
            <span className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${elegida === i ? "border-brand" : "border-line"}`}>
              {elegida === i && <span className="h-2.5 w-2.5 rounded-full bg-brand" />}
            </span>
            <span>
              <span className="block font-semibold">{o.titulo}</span>
              <span className="block text-[0.95rem] text-muted">{o.texto}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="rounded-[1.5rem] bg-night p-7 text-night-ink lg:sticky lg:top-24" aria-live="polite">
        <p className="text-sm text-night-muted">Te recomendamos</p>
        <p className="mt-1 text-2xl font-semibold">{plan.nombre}</p>
        <p className="mt-4">
          <span className="num text-[3rem] font-semibold leading-none tracking-tight [font-stretch:80%]">{plan.precio} €</span>
          <span className="ml-1.5 text-night-muted">/mes + IVA</span>
        </p>
        <p className="mt-4 text-night-muted">{plan.lema}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={() => elegirPlan(plan.id)} className="boton boton-claro">
            Ver qué incluye
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExploradorPlanes({
  planes,
  glosario,
  mensaje,
  pie,
  inicial,
}: {
  planes: PlanVista[];
  glosario: Record<string, string>;
  // Mensaje de WhatsApp; {plan} se cambia por el nombre del plan
  mensaje: string;
  pie?: string;
  inicial?: string;
}) {
  const [activo, setActivo] = useState(inicial ?? planes[0].id);
  useEffect(() => {
    const alElegir = (e: Event) => setActivo((e as CustomEvent<string>).detail);
    window.addEventListener(PLAN_ELEGIDO, alElegir);
    return () => window.removeEventListener(PLAN_ELEGIDO, alElegir);
  }, []);
  const plan = planes.find((p) => p.id === activo) ?? planes[0];

  return (
    <div>
      <div role="tablist" aria-label="Planes" className="sin-barra -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:mx-0 sm:grid sm:px-0" style={{ gridTemplateColumns: `repeat(${planes.length}, minmax(0, 1fr))` }}>
        {planes.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            id={`plan-${p.id}`}
            aria-selected={p.id === plan.id}
            aria-controls="detalle-plan"
            onClick={() => setActivo(p.id)}
            className="relative min-w-[10.5rem] snap-start rounded-2xl border border-line bg-raised p-4 text-left transition-colors hover:border-ink/40 aria-selected:border-ink aria-selected:bg-ink aria-selected:text-bg"
          >
            {p.etiqueta && (
              <span className="absolute -top-2.5 left-4 rounded-full bg-brand px-2.5 py-0.5 text-[0.7rem] font-semibold text-white">{p.etiqueta}</span>
            )}
            <span className="block font-semibold">{p.corto ?? p.nombre}</span>
            <span className="num mt-2 block text-[1.9rem] font-semibold leading-none tracking-tight [font-stretch:82%]">{p.precio} €</span>
            <span className="mt-1 block text-sm opacity-70">al mes + IVA</span>
          </button>
        ))}
      </div>

      <div id="detalle-plan" role="tabpanel" aria-labelledby={`plan-${plan.id}`} className="mt-6 rounded-[1.5rem] border border-line bg-raised p-6 md:p-10">
        <div key={plan.id} className="aparece grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h3 className="titular text-[2.2rem]">{plan.nombre}</h3>
            <p className="mt-3 text-[1.1rem] text-muted">{plan.lema}</p>
            {plan.cifras && (
              <dl className="mt-6 flex flex-wrap gap-6">
                {plan.cifras.map((c) => (
                  <div key={c.etiqueta}>
                    <dt className="sr-only">{c.etiqueta}</dt>
                    <dd className="num text-[1.8rem] font-semibold leading-none">{c.valor}</dd>
                    <p className="mt-1 text-sm text-muted">{c.etiqueta}</p>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-7 rounded-xl bg-surface p-4">
              <p className="text-sm font-semibold">Ideal para</p>
              <p className="mt-1 text-[0.95rem] text-muted">{plan.idealPara}</p>
              {plan.alEmpezar && (
                <>
                  <p className="mt-3 text-sm font-semibold">Al empezar</p>
                  <p className="mt-1 text-[0.95rem] text-muted">{plan.alEmpezar}</p>
                </>
              )}
            </div>
            {plan.nota && <p className="mt-4 text-sm text-muted">{plan.nota}</p>}
            <a href={enlaceWhatsApp(mensaje.replace("{plan}", plan.nombre))} target="_blank" rel="noopener" className="boton boton-principal mt-7">
              <Icono nombre="whatsapp" />
              Quiero {plan.nombre}
            </a>
          </div>
          <div>
            <p className="font-semibold">{plan.base ?? "Qué incluye"}</p>
            <ul className="mt-4 grid gap-3">
              {plan.incluye.map((i) => (
                <li key={i} className="flex gap-3">
                  <Icono nombre="check" className="mt-1 h-4.5 w-4.5 shrink-0 text-ok" />
                  <span><ConGlosario texto={i} glosario={glosario} /></span>
                </li>
              ))}
            </ul>
            {plan.noIncluye && <p className="mt-5 text-[0.95rem] text-muted">{plan.noIncluye}</p>}
          </div>
        </div>
      </div>
      {pie && <p className="mt-4 text-sm text-muted">{pie}</p>}
    </div>
  );
}

export function CalculadoraClientes({ planes }: { planes: { nombre: string; precio: number }[] }) {
  const [beneficio, setBeneficio] = useState(50);
  return (
    <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
      <div>
        <label htmlFor="beneficio" className="font-semibold">Lo que te deja un cliente nuevo</label>
        <p className="mt-3 flex items-baseline gap-2">
          <output htmlFor="beneficio" className="text-[3rem] font-semibold leading-none tracking-tight [font-stretch:80%]">{beneficio} €</output>
          <span className="text-muted">de beneficio por cliente</span>
        </p>
        <input
          id="beneficio"
          type="range"
          min={10}
          max={500}
          step={5}
          value={beneficio}
          onChange={(e) => setBeneficio(Number(e.target.value))}
          className="mt-6 w-full accent-[var(--c-brand)]"
        />
        <p className="mt-5 text-sm text-muted">
          Cuenta orientativa: no te promete clientes, te dice cuántos harían falta para cubrir el plan. Y si el cliente repite, cuenta más de una vez.
        </p>
      </div>
      <ul className="grid gap-2.5" aria-live="polite">
        {planes.map((p) => {
          const n = Math.ceil(p.precio / beneficio);
          return (
            <li key={p.nombre} className="flex items-center justify-between rounded-2xl border border-line bg-raised px-5 py-4">
              <span>
                <span className="font-semibold">{p.nombre}</span>
                <span className="block text-sm text-muted">{p.precio} €/mes</span>
              </span>
              <span className="text-right">
                <span className="num text-[1.8rem] font-semibold leading-none">{n}</span>
                <span className="block text-sm text-muted">{n === 1 ? "cliente al mes" : "clientes al mes"}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
