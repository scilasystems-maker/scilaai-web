import type { Metadata } from "next";
import { ListaArticulos } from "@/components/blog/ListaArticulos";
import { BandaFinal, JsonLd, Seccion } from "@/components/secciones/Bloques";
import { AUTOR, articulos, fichaDe } from "@/lib/blog";
import { NOMBRE_SITIO, PROVEEDOR_SCHEMA, URL_SITIO, metadatosDePagina, migas } from "@/lib/sitio";

const RUTA = "/blog";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Blog: agentes de IA, WhatsApp y Google para negocios",
  descripcion:
    "Qué hace un agente de IA, cuándo merece la pena y cómo aparecer en Google, explicado sin jerga para negocios. Desde Lorca (Murcia), por el equipo de Scila AI.",
  ruta: RUTA,
  rss: true,
});

export default async function Blog() {
  const lista = await articulos();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${URL_SITIO}${RUTA}#blog`,
        name: `Blog de ${NOMBRE_SITIO}`,
        url: `${URL_SITIO}${RUTA}`,
        inLanguage: "es-ES",
        publisher: PROVEEDOR_SCHEMA,
        blogPost: lista.map((a) => ({
          "@type": "BlogPosting",
          headline: a.titulo,
          url: `${URL_SITIO}${RUTA}/${a.slug}`,
          datePublished: a.fecha,
          author: { "@type": "Organization", name: AUTOR },
        })),
      },
      migas({ nombre: "Blog", ruta: RUTA }),
    ],
  };

  return (
    <>
      <JsonLd datos={schema} />
      <section className="border-b border-line">
        <div className="contenedor py-14 md:py-20">
          <p className="rotulo mb-5">Blog</p>
          <h1 className="titular max-w-4xl text-[clamp(2.6rem,5.6vw,4.6rem)]">Agentes de IA, explicados sin jerga.</h1>
          <p className="entrada mt-6">
            Qué hacen, cuánto cuestan y cuándo merecen la pena en un negocio como el tuyo. Y cómo conseguir que te encuentren en Google.
          </p>
        </div>
      </section>
      <Seccion>
        {lista.length > 0 ? (
          <ListaArticulos articulos={lista.map(fichaDe)} />
        ) : (
          <p className="entrada">Muy pronto, el primer artículo.</p>
        )}
      </Seccion>
      <BandaFinal
        titulo="¿Prefieres preguntarlo directamente?"
        texto="Cuéntanos a qué te dedicas y te decimos qué haría un agente en tu negocio. Por WhatsApp te contesta Hermes, nuestro propio agente."
        mensajeWhatsApp="Hola, vengo del blog de Scila AI y tengo una pregunta."
      />
    </>
  );
}
