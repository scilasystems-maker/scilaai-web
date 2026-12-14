import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Ilustracion } from "@/components/blog/Ilustraciones";
import { ListaArticulos } from "@/components/blog/ListaArticulos";
import { BandaFinal, JsonLd, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { AUTOR, TEMAS, articulo, articulos, fechaLarga, fichaDe, type Articulo } from "@/lib/blog";
import { PROVEEDOR_SCHEMA, URL_SITIO, metadatosDePagina, migas } from "@/lib/sitio";

// Cada artículo se genera al compilar; una dirección que no existe da 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await articulos()).map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await articulo((await params).slug);
  if (!a) return {};
  return metadatosDePagina({
    titulo: a.titulo,
    descripcion: a.descripcion,
    ruta: `/blog/${a.slug}`,
    imagen: null,
    articulo: { publicado: a.fecha, actualizado: a.actualizado, autor: AUTOR, tema: TEMAS[a.tema].nombre },
    rss: true,
  });
}

// Índice del artículo («En este artículo»): solo si tiene varios apartados
function Indice({ a }: { a: Articulo }) {
  return (
    <ol className="mt-4 grid gap-2.5 text-[0.95rem]">
      {a.indice.map((h) => (
        <li key={h.id}>
          <a href={`#${h.id}`} className="text-muted transition-colors hover:text-ink">
            {h.texto}
          </a>
        </li>
      ))}
    </ol>
  );
}

// El servicio del que habla el artículo
function Servicio({ a }: { a: Articulo }) {
  const tema = TEMAS[a.tema];
  return (
    <div className="rounded-[1.25rem] border border-line bg-raised p-6">
      <p className="text-sm text-muted">De esto nos encargamos</p>
      <p className="mt-1 text-[1.15rem] font-semibold leading-snug">{tema.servicio}</p>
      <p className="mt-2 text-[0.95rem] text-muted">{tema.resumen}</p>
      <div className="mt-5 grid gap-2.5">
        <Link href={tema.ruta} className="boton boton-secundario">
          {tema.boton}
        </Link>
        <BotonPreguntar pregunta={`Sobre el artículo «${a.titulo}»: `} className="boton boton-secundario">
          <Icono nombre="chat" />
          Pregúntale a Scila
        </BotonPreguntar>
      </div>
    </div>
  );
}

export default async function PaginaArticulo({ params }: Props) {
  const { slug } = await params;
  const a = await articulo(slug);
  if (!a) notFound();
  const tema = TEMAS[a.tema];
  const ruta = `/blog/${a.slug}`;
  const conIndice = a.indice.length >= 3;

  // Más artículos: primero los del mismo tema, después los más recientes
  const otros = (await articulos())
    .filter((o) => o.slug !== a.slug)
    .sort((x, y) => Number(y.tema === a.tema) - Number(x.tema === a.tema))
    .slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${URL_SITIO}${ruta}#articulo`,
        headline: a.titulo,
        description: a.descripcion,
        datePublished: a.fecha,
        dateModified: a.actualizado ?? a.fecha,
        inLanguage: "es-ES",
        articleSection: tema.nombre,
        image: `${URL_SITIO}${ruta}/opengraph-image`,
        url: `${URL_SITIO}${ruta}`,
        mainEntityOfPage: `${URL_SITIO}${ruta}`,
        author: { "@type": "Organization", name: AUTOR, url: URL_SITIO },
        publisher: PROVEEDOR_SCHEMA,
        isPartOf: { "@id": `${URL_SITIO}/blog#blog` },
      },
      migas({ nombre: "Blog", ruta: "/blog" }, { nombre: a.titulo, ruta }),
    ],
  };

  return (
    <>
      <JsonLd datos={schema} />
      <article>
        <header>
          <div className="contenedor pt-14 md:pt-20">
            <p className="mb-5 flex flex-wrap items-center gap-x-2 text-[0.9375rem] font-medium">
              <Link href="/blog" className="text-muted hover:text-ink">Blog</Link>
              <Icono nombre="chevron-derecha" className="h-4 w-4 text-muted" />
              <span className="text-brand-ink dark:text-brand-strong">{tema.nombre}</span>
            </p>
            <h1 className="titular max-w-4xl text-[clamp(2.4rem,5vw,4.2rem)]">{a.titulo}</h1>
            <p className="entrada mt-6">{a.descripcion}</p>
            <p className="mt-7 flex flex-wrap gap-x-5 gap-y-1 text-[0.95rem] text-muted">
              <span>{AUTOR}</span>
              <time dateTime={a.fecha}>{fechaLarga(a.fecha)}</time>
              {a.actualizado && (
                <span>
                  Revisado el <time dateTime={a.actualizado}>{fechaLarga(a.actualizado)}</time>
                </span>
              )}
              <span className="num">{a.minutos} min de lectura</span>
            </p>
            <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-line md:mt-14">
              <Ilustracion id={a.imagen} className="block h-auto w-full" />
            </div>
          </div>
        </header>

        <div className="contenedor grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-20">
          <div className="min-w-0">
            {conIndice && (
              <details className="group mb-10 rounded-[1.25rem] border border-line p-5 lg:hidden">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                  En este artículo
                  <Icono nombre="chevron" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <Indice a={a} />
              </details>
            )}
            <div className="articulo" dangerouslySetInnerHTML={{ __html: a.html }} />
            <div className="mt-14 lg:hidden">
              <Servicio a={a} />
            </div>
          </div>
          <aside className="hidden lg:block">
            <div className="sticky top-28 grid gap-10">
              {conIndice && (
                <nav aria-label="En este artículo">
                  <h2 className="text-sm font-semibold">En este artículo</h2>
                  <Indice a={a} />
                </nav>
              )}
              <Servicio a={a} />
            </div>
          </aside>
        </div>
      </article>

      {otros.length > 0 && (
        <Seccion tono="gris" etiqueta="Más artículos">
          <h2 className="h2 mb-10">Sigue leyendo</h2>
          <ListaArticulos articulos={otros.map(fichaDe)} encabezado="h3" />
          <p className="mt-12">
            <Link href="/blog" className="enlace">Todos los artículos</Link>
          </p>
        </Seccion>
      )}

      <BandaFinal
        titulo="¿Cómo sería en tu negocio?"
        texto="Cuéntanos a qué te dedicas y te lo explicamos con tus servicios y tu forma de trabajar. Por WhatsApp te contesta Hermes, nuestro propio agente."
        mensajeWhatsApp={tema.whatsapp}
      />
    </>
  );
}
