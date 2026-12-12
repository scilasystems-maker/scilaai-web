"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import type { CampoContacto, RespuestaContacto } from "@/lib/contacto/esquema";
import { LIMITES_CONTACTO } from "@/lib/contacto/limites";

// Formulario de contacto: lo valida el servidor (/api/contacto, Zod) y llega
// por correo a info@scilaai.com. Si el visitante viene de Scila Intelligence
// (?negocio=…&trabajo=…), el correo incluye lo que vio.

type Estado = { tipo: "listo" } | { tipo: "enviando" } | { tipo: "enviado" } | { tipo: "error"; texto: string };

export function FormularioContacto() {
  const [estado, setEstado] = useState<Estado>({ tipo: "listo" });
  const [errores, setErrores] = useState<Partial<Record<CampoContacto, string>>>({});
  const [demo, setDemo] = useState<{ negocio: string; trabajo: string } | null>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const inicio = useRef(0);

  useEffect(() => {
    inicio.current = Date.now();
    const q = new URLSearchParams(window.location.search);
    const negocio = q.get("negocio")?.slice(0, 120) ?? "";
    const trabajo = q.get("trabajo")?.slice(0, 120) ?? "";
    if (negocio || trabajo) {
      // Datos que llegan en la dirección: se rellenan después de pintar
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDemo({ negocio, trabajo });
      const f = formulario.current;
      if (f && negocio) (f.elements.namedItem("negocio") as HTMLInputElement).value = negocio;
      if (f && trabajo) (f.elements.namedItem("mensaje") as HTMLTextAreaElement).value = `Me interesa: ${trabajo.toLowerCase()}.`;
    }
  }, []);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErrores({});
    setEstado({ tipo: "enviando" });
    try {
      const r = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: String(f.get("nombre") ?? ""),
          negocio: String(f.get("negocio") ?? ""),
          contacto: String(f.get("contacto") ?? ""),
          mensaje: String(f.get("mensaje") ?? ""),
          privacidad: f.get("privacidad") === "on",
          demo: demo ? { negocio: demo.negocio, sector: "", trabajo: demo.trabajo, caso: "" } : null,
          sitioWeb: String(f.get("sitioWeb") ?? ""),
          segundos: (Date.now() - inicio.current) / 1000,
        }),
      });
      const datos = (await r.json()) as RespuestaContacto;
      if (datos.ok) {
        setEstado({ tipo: "enviado" });
        return;
      }
      if (datos.campos) {
        setErrores(Object.fromEntries(Object.entries(datos.campos).map(([k, v]) => [k, v?.[0] ?? ""])) as Partial<Record<CampoContacto, string>>);
      }
      setEstado({ tipo: "error", texto: datos.error });
    } catch {
      setEstado({ tipo: "error", texto: "No hemos podido enviar tu mensaje. Revisa tu conexión o escríbenos por WhatsApp." });
    }
  }

  if (estado.tipo === "enviado") {
    return (
      <div className="rounded-[1.5rem] border border-line bg-raised p-8" role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ok-soft text-ok"><Icono nombre="check" className="h-6 w-6" /></span>
        <h2 className="h3 mt-5">Mensaje enviado.</h2>
        <p className="mt-2 text-muted">Te contestamos lo antes posible. Si tienes prisa, escríbenos por WhatsApp y te atiende Hermes al momento.</p>
        <Link href="/" className="boton boton-secundario mt-6">Volver al inicio</Link>
      </div>
    );
  }

  const campo = "mt-1.5 block w-full rounded-xl border bg-raised px-4 outline-none focus:border-brand aria-[invalid=true]:border-[#c2410c]";
  return (
    <form ref={formulario} onSubmit={enviar} noValidate className="grid gap-5 rounded-[1.5rem] border border-line bg-raised p-6 md:p-8">
      {demo && (
        <p className="rounded-xl bg-brand-soft px-4 py-3 text-[0.95rem]">
          Vienes de Scila Intelligence: te contamos cómo sería <b>{demo.trabajo.toLowerCase() || "tu agente"}</b>
          {demo.negocio && <> en <b>{demo.negocio}</b></>}.
        </p>
      )}
      <Campo id="nombre" etiqueta="Tu nombre" error={errores.nombre}>
        <input id="nombre" name="nombre" autoComplete="name" required maxLength={LIMITES_CONTACTO.nombre} aria-invalid={Boolean(errores.nombre)} className={`${campo} h-12 border-line`} />
      </Campo>
      <Campo id="negocio" etiqueta="Tu negocio" error={errores.negocio}>
        <input id="negocio" name="negocio" autoComplete="organization" required maxLength={LIMITES_CONTACTO.negocio} placeholder="Peluquería Alba, Lorca" aria-invalid={Boolean(errores.negocio)} className={`${campo} h-12 border-line placeholder:text-muted/70`} />
      </Campo>
      <Campo id="contacto" etiqueta="Teléfono o correo" error={errores.contacto}>
        <input id="contacto" name="contacto" autoComplete="tel" required maxLength={LIMITES_CONTACTO.contacto} aria-invalid={Boolean(errores.contacto)} className={`${campo} h-12 border-line`} />
      </Campo>
      <Campo id="mensaje" etiqueta="¿Qué te gustaría que hiciera Scila?" opcional error={errores.mensaje}>
        <textarea id="mensaje" name="mensaje" rows={4} maxLength={LIMITES_CONTACTO.mensaje} placeholder="Que conteste los WhatsApp cuando estoy con un cliente…" className={`${campo} border-line py-3 placeholder:text-muted/70`} />
      </Campo>
      {/* Campo trampa: las personas no lo ven */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="sitioWeb">No rellenes este campo</label>
        <input id="sitioWeb" name="sitioWeb" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label className="flex items-start gap-3 text-[0.95rem]">
          <input type="checkbox" name="privacidad" required className="mt-1 h-5 w-5 shrink-0 accent-[var(--c-brand)]" aria-invalid={Boolean(errores.privacidad)} />
          <span>
            He leído la <Link href="/privacidad" className="enlace">política de privacidad</Link> y acepto que me contactéis.
          </span>
        </label>
        {errores.privacidad && <p className="mt-1.5 text-sm text-[#c2410c]">{errores.privacidad}</p>}
      </div>
      <button type="submit" disabled={estado.tipo === "enviando"} className="boton boton-principal w-full disabled:opacity-60 sm:w-fit">
        {estado.tipo === "enviando" ? "Enviando…" : "Enviar"}
      </button>
      {estado.tipo === "error" && (
        <p role="alert" className="rounded-xl bg-warn-soft px-4 py-3 text-[0.95rem] text-warn">{estado.texto}</p>
      )}
    </form>
  );
}

function Campo({ id, etiqueta, opcional, error, children }: { id: string; etiqueta: string; opcional?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {etiqueta}
        {opcional && <span className="text-muted"> (opcional)</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-[#c2410c]">{error}</p>}
    </div>
  );
}
