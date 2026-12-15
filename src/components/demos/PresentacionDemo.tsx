import Image from "next/image";
import Link from "next/link";
import { RedireccionAncla } from "@/components/demos/RedireccionAncla";
import { BandaFinal, Encabezado, JsonLd, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { DEMOS, demoPorSlug } from "@/content/demos";
import { URL_SITIO, enlaceWhatsApp, faqSchema, migas } from "@/lib/sitio";

// Presentación de una demo: qué es, qué hace y el botón que abre la
// aplicación (/<slug>/demo). La aplicación no se toca: es la misma de antes.
export function PresentacionDemo({ slug }: { slug: string }) {
  const d = demoPorSlug(slug);
  const app = `/${d.slug}/demo`;
  const otras = DEMOS.filter((x) => x.slug !== d.slug);
  const preguntasListas = (d.preguntas ?? []).filter((q) => !q.r.includes("["));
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
      // Solo las preguntas ya contestadas (sin marcadores [ … ])
      ...(preguntasListas.length ? [faqSchema(`/${d.slug}#preguntas`, preguntasListas)] : []),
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
        <Encabezado titulo={d.tituloFunciones ?? "Lo que vas a poder tocar."} entrada="Todo funciona en tu navegador con datos inventados. Ábrela en el ordenador para verla entera; en el móvil también se puede usar." />
        <Rejilla elementos={d.funciones} />
        <a href={app} className="boton boton-principal mt-14">
          <Icono nombre="ojo" />
          Abrir la demo
        </a>
      </Seccion>

      {d.comparativa && (
        <Seccion tono="gris">
          <Encabezado titulo={d.comparativa.titulo} entrada={d.comparativa.entrada} />
          {/* En el móvil cada fila pasa a ser una tarjeta con el nombre de la columna encima */}
          <table className="mt-10 block w-full text-left text-[0.95rem] md:table md:overflow-hidden md:rounded-[1.25rem] md:border md:border-line md:bg-raised">
            <thead className="hidden md:table-header-group">
              <tr>
                <th className="p-4" scope="col"><span className="sr-only">Qué se compara</span></th>
                {d.comparativa.columnas.map((c, i) => (
                  <th key={c} scope="col" className={`p-4 font-semibold ${i === d.comparativa!.columnas.length - 1 ? "bg-brand-soft" : "text-muted"}`}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="grid gap-3 md:table-row-group">
              {d.comparativa.filas.map((f) => (
                <tr key={f.fila} className="block overflow-hidden rounded-[1rem] border border-line bg-raised md:table-row md:rounded-none md:border-0 md:border-t">
                  <th scope="row" className="block bg-surface px-4 py-3 font-semibold md:table-cell md:bg-transparent md:p-4 md:align-top">{f.fila}</th>
                  {f.valores.map((v, i) => {
                    const nuestra = i === f.valores.length - 1;
                    return (
                      <td key={i} data-l={d.comparativa!.columnas[i]} className={`block px-4 py-2.5 before:block before:text-xs before:font-semibold before:content-[attr(data-l)] md:table-cell md:p-4 md:align-top md:before:hidden ${nuestra ? "bg-brand-soft before:text-brand-ink" : "text-muted before:text-muted"}`}>
                        {v}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Seccion>
      )}

      {d.preguntas && <Preguntas preguntas={d.preguntas} />}

      {d.precio && (
        <Seccion>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[1.5rem] border border-line bg-raised p-6 md:p-8">
            <div className="max-w-2xl">
              <h2 className="h3">Cuánto cuesta</h2>
              <p className="entrada mt-3">{d.precio}</p>
            </div>
            <a href={enlaceWhatsApp(`Hola, quiero saber el precio de «${d.nombre}» para mi empresa.`)} target="_blank" rel="noopener" className="boton boton-secundario">
              <Icono nombre="whatsapp" />
              Pedir precio para mi empresa
            </a>
          </div>
        </Seccion>
      )}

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
