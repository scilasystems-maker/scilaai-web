import Image from "next/image";
import Link from "next/link";
import { RedireccionAncla } from "@/components/demos/RedireccionAncla";
import { BandaFinal, Encabezado, JsonLd, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { DEMOS, demoPorSlug } from "@/content/demos";
import { URL_SITIO, migas } from "@/lib/sitio";

// Presentación de una demo: qué es, qué hace y el botón que abre la
// aplicación (/<slug>/demo). La aplicación no se toca: es la misma de antes.
export function PresentacionDemo({ slug }: { slug: string }) {
  const d = demoPorSlug(slug);
  const app = `/${d.slug}/demo`;
  const otras = DEMOS.filter((x) => x.slug !== d.slug);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${URL_SITIO}/${d.slug}#pagina`,
        name: d.tituloSeo,
        description: d.descripcionSeo,
        url: `${URL_SITIO}/${d.slug}`,
        isPartOf: { "@id": `${URL_SITIO}/#empresa` },
      },
      migas({ nombre: "Demos", ruta: "/demos" }, { nombre: d.nombre, ruta: `/${d.slug}` }),
    ],
  };

  return (
    <>
      <JsonLd datos={schema} />
      {d.anclas && <RedireccionAncla anclas={d.anclas} destino={app} />}

      <section className="border-b border-line">
        <div className="contenedor py-14 md:py-20">
          <nav aria-label="Migas" className="text-sm text-muted">
            <Link href="/demos" className="hover:text-ink">Demos</Link> <span aria-hidden="true">/</span> {d.sector}
          </nav>
          <div className="mt-6 grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="rotulo mb-5">Demo para tocar · {d.nombre}</p>
              <h1 className="titular text-[clamp(2.5rem,5.2vw,4.3rem)]">{d.titulo}</h1>
              <p className="entrada mt-6">{d.entrada}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={app} className="boton boton-principal">
                  <Icono nombre="ojo" />
                  Abrir la demo
                </a>
                <BotonPreguntar pregunta={`¿Cómo quedaría «${d.nombre}» en mi negocio?`} className="boton boton-secundario">
                  <Icono nombre="chat" />
                  Pregúntale a Scila
                </BotonPreguntar>
              </div>
              <p className="mt-6 max-w-xl text-sm text-muted">{d.simulado}</p>
            </div>
            <a href={app} className="group block">
              <figure className="relative overflow-hidden rounded-[1.5rem] border border-line shadow-[0_40px_80px_-45px_rgb(18_15_42/0.6)]">
                <Image src={d.captura} alt={`Captura de la demo ${d.nombre}`} width={840} height={525} className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" priority />
                <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-night/90 px-4 py-2 text-sm font-semibold text-night-ink backdrop-blur">
                  <Icono nombre="ojo" className="h-4 w-4" />
                  Datos de ejemplo · Abrir
                </span>
              </figure>
            </a>
          </div>
        </div>
      </section>

      <Seccion>
        <Encabezado titulo="Lo que vas a poder tocar." entrada="Todo funciona en tu navegador con datos inventados. Ábrela en el ordenador para verla entera; en el móvil también se puede usar." />
        <Rejilla elementos={d.funciones} />
        <a href={app} className="boton boton-principal mt-14">
          <Icono nombre="ojo" />
          Abrir la demo
        </a>
      </Seccion>

      <Seccion tono="gris">
        <h2 className="h3">Otras demos</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {otras.map((o) => (
            <Link key={o.slug} href={`/${o.slug}`} className="group overflow-hidden rounded-[1.25rem] border border-line bg-raised">
              <Image src={o.captura} alt="" width={840} height={525} className="aspect-[16/10] h-auto w-full object-cover" />
              <div className="p-5">
                <p className="text-sm text-muted">{o.sector}</p>
                <p className="mt-0.5 font-semibold group-hover:underline">{o.nombre}</p>
              </div>
            </Link>
          ))}
        </div>
      </Seccion>

      <BandaFinal
        titulo="¿Lo quieres en tu negocio?"
        texto="Lo montamos con tus datos, tus precios y tu forma de trabajar. Cuéntanos cómo trabajas y te decimos cómo quedaría."
        mensajeWhatsApp={d.whatsapp}
      />
    </>
  );
}
