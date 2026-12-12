import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BandaFinal, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { DEMOS } from "@/content/demos";
import { metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Demos de agentes de IA para tocar",
  descripcion:
    "Prueba con datos de ejemplo lo que hacemos en Scila AI: restaurante inteligente, estudio de cocinas con IA, fichajes y nóminas, y el edificio de agentes.",
  ruta: "/demos",
});

export default function Demos() {
  return (
    <>
      <section className="border-b border-line">
        <div className="contenedor py-14 md:py-20">
          <p className="rotulo mb-5">Demos para tocar</p>
          <h1 className="titular max-w-4xl text-[clamp(2.6rem,5.6vw,4.6rem)]">No te lo contamos: tócalo.</h1>
          <p className="entrada mt-6">
            Cada demo funciona en tu navegador con un negocio inventado. Pulsa, cambia cosas y mira cómo trabajaría en el tuyo. Nada de lo que hagas se envía a nadie.
          </p>
        </div>
      </section>
      <Seccion>
        <div className="grid gap-8 md:grid-cols-2">
          {DEMOS.map((d) => (
            <article key={d.slug} className="group overflow-hidden rounded-[1.5rem] border border-line bg-raised">
              <Link href={`/${d.slug}`} className="block">
                <Image src={d.captura} alt={`Captura de la demo ${d.nombre}`} width={840} height={525} className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
              </Link>
              <div className="p-7">
                <p className="text-sm text-muted">{d.sector}</p>
                <h2 className="h3 mt-1">
                  <Link href={`/${d.slug}`} className="hover:underline">{d.nombre}</Link>
                </h2>
                <p className="mt-2 text-muted">{d.resumen}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={`/${d.slug}/demo`} className="boton boton-principal">
                    <Icono nombre="ojo" />
                    Abrir la demo
                  </a>
                  <Link href={`/${d.slug}`} className="boton boton-secundario">Qué hace</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="ejemplo mt-6">Capturas y demos con datos de ejemplo.</p>
      </Seccion>
      <Seccion tono="gris">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="h2">Y la demo más real: nuestro WhatsApp.</h2>
            <p className="entrada mt-5">
              Hermes, el agente que montamos para los negocios, contesta nuestro propio WhatsApp. Escríbele como lo haría uno de tus clientes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Link href="/agente-whatsapp-ia" className="boton boton-secundario">Ver planes de Hermes</Link>
            <Link href="/#scila-intelligence" className="boton boton-secundario">Probar Scila Intelligence</Link>
          </div>
        </div>
      </Seccion>
      <BandaFinal
        titulo="¿Quieres una demo con tu negocio?"
        texto="Cuéntanos a qué te dedicas y te la enseñamos con tus servicios, tus precios y tu forma de trabajar."
        mensajeWhatsApp="Hola, quiero ver una demo de Scila con mi negocio."
      />
    </>
  );
}
