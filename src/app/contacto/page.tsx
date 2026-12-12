import type { Metadata } from "next";
import { FormularioContacto } from "@/components/contacto/FormularioContacto";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, FICHA_GOOGLE, enlaceWhatsApp, metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Contacto",
  descripcion:
    "Habla con Scila AI por WhatsApp, teléfono, correo o formulario. Agencia de agentes de IA en Lorca (Murcia) que trabaja con negocios de toda España.",
  ruta: "/contacto",
});

const CANALES = [
  { icono: "whatsapp", titulo: "WhatsApp", valor: EMPRESA.telefono, texto: "Te contesta Hermes al momento, a cualquier hora.", href: enlaceWhatsApp("Hola, quiero saber más sobre Scila AI."), externo: true },
  { icono: "telefono", titulo: "Teléfono", valor: EMPRESA.telefono, texto: "Llámanos y hablamos de tu caso.", href: ENLACE_TELEFONO },
  { icono: "correo", titulo: "Correo", valor: EMPRESA.email, texto: "Cuéntanos tu caso con calma.", href: ENLACE_CORREO },
];

export default function Contacto() {
  return (
    <section className="py-14 md:py-20">
      <div className="contenedor grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="rotulo mb-5">Contacto</p>
          <h1 className="titular text-[clamp(2.6rem,5.6vw,4.6rem)]">Hablemos de tu negocio.</h1>
          <p className="entrada mt-6">
            Cuéntanos qué te quita tiempo y te decimos qué podría hacer un agente por ti. Sin compromiso y sin tecnicismos.
          </p>
          <ul className="mt-10 grid gap-3">
            {CANALES.map((c) => (
              <li key={c.titulo}>
                <a
                  href={c.href}
                  {...(c.externo && { target: "_blank", rel: "noopener" })}
                  className="flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-ink/40"
                >
                  <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${c.icono === "whatsapp" ? "bg-wa text-wa-ink" : "bg-brand-soft text-brand-ink dark:text-brand-strong"}`}>
                    <Icono nombre={c.icono} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{c.titulo} · <span className="num">{c.valor}</span></span>
                    <span className="block text-[0.95rem] text-muted">{c.texto}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-8 rounded-2xl bg-surface p-5">
            <p className="font-semibold">¿Tienes una duda rápida?</p>
            <p className="mt-1 text-muted">Scila, nuestra asistente de IA, te contesta aquí mismo sobre precios, planes y cómo trabajamos.</p>
            <BotonPreguntar className="boton boton-secundario mt-4">
              <Icono nombre="chat" />
              Pregúntale a Scila
            </BotonPreguntar>
          </div>
          <p className="mt-8 flex items-start gap-2.5 text-muted">
            <Icono nombre="ubicacion" className="mt-0.5 h-5 w-5 shrink-0" />
            <span>
              Estamos en Lorca (Murcia). En Lorca y la Región de Murcia podemos vernos en persona; con el resto de España y otros países trabajamos en remoto.{" "}
              <a href={FICHA_GOOGLE} target="_blank" rel="noopener" className="enlace">Ver en Google Maps</a>
            </span>
          </p>
        </div>
        <div>
          <FormularioContacto />
        </div>
      </div>
    </section>
  );
}
