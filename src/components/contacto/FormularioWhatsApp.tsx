"use client";

import { useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { enlaceWhatsApp } from "@/lib/sitio";

// Formulario corto que abre WhatsApp con el mensaje ya escrito: el visitante
// lo envía él y la página no guarda nada. La plantilla usa {campo}.
type Campo = {
  nombre: string;
  etiqueta: string;
  placeholder?: string;
  opciones?: string[];
  opcional?: boolean;
};

export function FormularioWhatsApp({
  campos,
  plantilla,
  boton,
  tono = "claro",
}: {
  campos: Campo[];
  plantilla: string;
  boton: string;
  tono?: "claro" | "noche";
}) {
  const [valores, setValores] = useState<Record<string, string>>(() =>
    Object.fromEntries(campos.map((c) => [c.nombre, c.opciones?.[0] ?? ""])),
  );
  const noche = tono === "noche";
  const claseCampo = `mt-1.5 block h-12 w-full rounded-xl border px-4 outline-none focus:border-brand ${
    noche ? "border-night-line bg-night-2 text-night-ink placeholder:text-night-muted/70" : "border-line bg-raised placeholder:text-muted/70"
  }`;

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    let texto = plantilla;
    for (const c of campos) texto = texto.replaceAll(`{${c.nombre}}`, valores[c.nombre]?.trim() || "—");
    window.open(enlaceWhatsApp(texto), "_blank", "noopener");
  }

  return (
    <form onSubmit={enviar} className="grid gap-4">
      {campos.map((c) => (
        <label key={c.nombre} className="block">
          <span className="text-[0.95rem] font-medium">
            {c.etiqueta}
            {c.opcional && <span className={noche ? "text-night-muted" : "text-muted"}> (opcional)</span>}
          </span>
          {c.opciones ? (
            <select
              value={valores[c.nombre]}
              onChange={(e) => setValores({ ...valores, [c.nombre]: e.target.value })}
              className={claseCampo}
            >
              {c.opciones.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          ) : (
            <input
              value={valores[c.nombre]}
              required={!c.opcional}
              maxLength={200}
              placeholder={c.placeholder}
              onChange={(e) => setValores({ ...valores, [c.nombre]: e.target.value })}
              className={claseCampo}
            />
          )}
        </label>
      ))}
      <button type="submit" className="boton boton-whatsapp mt-1">
        <Icono nombre="whatsapp" />
        {boton}
      </button>
      <p className={`text-sm ${noche ? "text-night-muted" : "text-muted"}`}>
        Se abre WhatsApp con el mensaje escrito; lo envías tú. Esta página no guarda nada.
      </p>
    </form>
  );
}
