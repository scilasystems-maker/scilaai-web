import type { ReactNode } from "react";
import { Icono } from "@/components/ui/Icono";

// Escenas de ejemplo (estáticas): un WhatsApp, una llamada con su ficha y una
// hoja que el agente rellena. Todas llevan su marca de «datos inventados».

export type LineaChat = { de: "cliente" | "agente"; texto: string; hora?: string };

export function MovilChat({
  negocio,
  iniciales,
  lineas,
  sello,
  className = "",
}: {
  negocio: string;
  iniciales: string;
  lineas: LineaChat[];
  sello?: string;
  className?: string;
}) {
  return (
    <div className={`w-full max-w-[20rem] rounded-[2.25rem] bg-[#0b141a] p-2 shadow-[0_40px_70px_-35px_rgb(18_15_42/0.7)] ring-1 ring-black/10 ${className}`}>
      <div className="overflow-hidden rounded-[1.8rem]">
        <div className="flex items-center gap-2.5 bg-[#1f2c34] px-3.5 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#c4b5fd] text-sm font-bold text-[#1e1350]">{iniciales}</span>
          <div className="leading-tight">
            <p className="text-[0.95rem] font-semibold text-white">{negocio}</p>
            <p className="text-[0.75rem] text-[#8696a0]">Asistente · responde al momento</p>
          </div>
        </div>
        <div className="space-y-2 bg-[#0b141a] px-3 py-4 text-[0.875rem] leading-snug text-[#e9edef]">
          {lineas.map((l, i) => (
            <div
              key={i}
              className={`w-fit max-w-[86%] rounded-lg px-2.5 pb-1 pt-1.5 ${
                l.de === "cliente" ? "rounded-tl-none bg-[#202c33]" : "ml-auto rounded-tr-none bg-[#005c4b]"
              }`}
            >
              {l.texto}
              {l.hora && <span className="num ml-2 inline-block translate-y-0.5 text-[0.65rem] text-[#aebac1]">{l.hora}</span>}
            </div>
          ))}
          {sello && (
            <p className="pt-2 text-center">
              <span className="sello text-[#4fd1a1]">{sello}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function LlamadaConFicha({
  negocio,
  quien,
  frases,
  ficha,
  sello = "FICHA HECHA",
}: {
  negocio: string;
  quien: string;
  frases: { de: "cliente" | "agente"; texto: string }[];
  ficha: [string, string][];
  sello?: string;
}) {
  return (
    <div className="relative grid gap-4 sm:grid-cols-[1fr_1fr] sm:items-start">
      <div className="rounded-[2rem] bg-night p-6 text-night-ink ring-1 ring-black/5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#5a16e8]/30 text-[#c8bbff]">
            <Icono nombre="telefono" />
          </span>
          <div className="leading-tight">
            <p className="font-semibold">{negocio}</p>
            <p className="num text-sm text-night-muted">En llamada · 01:12 · {quien}</p>
          </div>
        </div>
        <div className="my-5 flex h-8 items-center gap-1" aria-hidden="true">
          {[6, 14, 22, 12, 26, 18, 9, 20, 28, 15, 8, 18, 24, 11, 6, 16, 22, 10].map((h, i) => (
            <span key={i} className="w-1.5 rounded-full bg-[#8f73ff]" style={{ height: h }} />
          ))}
        </div>
        <div className="space-y-3 text-[0.95rem]">
          {frases.map((f, i) => (
            <p key={i} className={f.de === "cliente" ? "text-night-muted" : "text-night-ink"}>
              <span className="mr-1.5 text-[0.8rem] font-semibold text-[#b9a8ff]">
                {f.de === "cliente" ? "Cliente" : "Agente"}
              </span>
              {f.texto}
            </p>
          ))}
        </div>
      </div>
      <div className="panel relative p-5 sm:mt-10">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <p className="font-semibold">Ficha de llamada</p>
          <span className="text-sm text-muted">hoy</span>
        </div>
        <dl className="mt-3 divide-y divide-line text-[0.95rem]">
          {ficha.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5">
              <dt className="text-muted">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <span className="sello absolute -bottom-3 right-4 bg-raised text-brand">{sello}</span>
      </div>
    </div>
  );
}

export function HojaAgente({
  titulo,
  meta,
  columnas,
  filas,
  sello,
  nota,
}: {
  titulo: string;
  meta: string;
  columnas: string[];
  filas: { celdas: string[]; estilo?: "nueva" | "aviso" | "total" }[];
  sello?: string;
  nota?: ReactNode;
}) {
  return (
    <div className="relative">
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3.5">
          <p className="inline-flex items-center gap-2 font-semibold">
            <Icono nombre="tabla" className="h-5 w-5 text-ok" />
            {titulo}
          </p>
          <span className="text-sm text-muted">{meta}</span>
        </div>
        <table className="w-full text-left text-[0.92rem]">
          <thead>
            <tr className="text-muted">
              {columnas.map((c, i) => (
                <th key={c} className={`px-5 py-2.5 font-medium ${i === columnas.length - 1 ? "text-right" : ""}`}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr
                key={i}
                className={`border-t border-line ${f.estilo === "nueva" ? "bg-brand-soft" : f.estilo === "aviso" ? "bg-warn-soft" : ""} ${f.estilo === "total" ? "font-semibold" : ""}`}
              >
                {f.celdas.map((c, j) => (
                  <td key={j} className={`px-5 py-2.5 ${j === f.celdas.length - 1 ? "num text-right" : ""}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sello && <span className="sello absolute -top-3 right-5 bg-raised text-brand">{sello}</span>}
      {nota && (
        <div className="relative z-10 -mt-4 ml-auto w-[min(18rem,90%)] -rotate-1 rounded-2xl bg-[#ece6ff] p-4 text-[#1e1350] shadow-[0_18px_40px_-20px_rgb(18_15_42/0.5)]">
          <p className="text-[0.75rem] font-semibold text-[#5a16e8]">Para ti · Scila</p>
          <p className="mt-1 text-[0.95rem] leading-snug">{nota}</p>
        </div>
      )}
    </div>
  );
}
