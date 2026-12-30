import type { Metadata } from "next";
import { EMPRESA } from "./empresa";

// Dirección pública de la web, sin www: metadatos, sitemap, robots, datos
// estructurados y las reglas por host de next.config.ts salen de aquí
export const URL_SITIO = "https://scilaai.com";
export const HOST_SITIO = new URL(URL_SITIO).hostname;
export const NOMBRE_SITIO = "Scila AI";
export const TITULO_INICIO = "Agentes de IA para empresas en Murcia y España — Scila AI";
// Google corta los títulos de más de unos 60 caracteres: « — Scila AI» solo
// se añade si cabe; si no, el título va solo (title.absolute)
const LARGO_MAX_TITULO = 60;
export const DESCRIPCION_INICIO =
  "Agencia de Lorca (Murcia) que crea agentes de IA: contestan tu WhatsApp, cogen tus llamadas y hacen las tareas que se repiten. Pruébalo con tu negocio.";

// Teléfono para enlaces: 34641429738
export const TELEFONO_INTERNACIONAL = `34${EMPRESA.telefono.replaceAll(" ", "")}`;

// Enlace a WhatsApp (Hermes contesta el número de la empresa) con el mensaje
// ya escrito. El visitante lo envía él: la web no manda nada.
export function enlaceWhatsApp(texto = "Hola, Hermes. Vengo de la web de Scila AI.") {
  return `https://wa.me/${TELEFONO_INTERNACIONAL}?text=${encodeURIComponent(texto)}`;
}

export const ENLACE_TELEFONO = `tel:+${TELEFONO_INTERNACIONAL}`;
export const ENLACE_CORREO = `mailto:${EMPRESA.email}`;
export const FICHA_GOOGLE = "https://www.google.com/maps?cid=10371347366928195483";
export const REDES_SOCIALES = [
  { nombre: "Instagram", url: "https://www.instagram.com/scilaai/" },
  { nombre: "Facebook", url: "https://www.facebook.com/scilaai" },
  { nombre: "TikTok", url: "https://www.tiktok.com/@scilaai" },
  { nombre: "YouTube", url: "https://www.youtube.com/@ScilaAI" },
  { nombre: "LinkedIn", url: "https://www.linkedin.com/in/scila-ai-56a18b3bb/" },
];

// Metadatos completos de una página. Open Graph y Twitter no se heredan a
// trozos del layout: si una página define los suyos, sustituyen a los del
// layout, así que se repiten aquí en un solo sitio.
export function metadatosDePagina({
  titulo,
  descripcion,
  ruta,
  locale = "es_ES",
  idiomas,
  indexar = true,
  imagen,
  articulo,
  rss,
}: {
  titulo?: string;
  descripcion: string;
  ruta: string;
  locale?: string;
  idiomas?: Record<string, string>;
  indexar?: boolean;
  // Imagen para compartir (1200×630). Sin ella, la general de la web; con
  // null, la que genera la propia página (su opengraph-image.tsx)
  imagen?: string | null;
  // Artículos del blog: fechas para Open Graph
  articulo?: { publicado: string; actualizado?: string; autor: string; tema: string };
  // Enlace al canal RSS del blog
  rss?: boolean;
}): Metadata {
  const tituloCompartido = titulo ? `${titulo} — ${NOMBRE_SITIO}` : TITULO_INICIO;
  // Con «images» puesto, aunque sea vacío, Next no usa la imagen de la página
  const imagenes =
    imagen === null ? {} : { images: [{ url: imagen ?? "/opengraph-image", width: 1200, height: 630 }] };
  return {
    ...(titulo && { title: tituloCompartido.length <= LARGO_MAX_TITULO ? titulo : { absolute: titulo } }),
    description: descripcion,
    alternates: {
      canonical: ruta,
      ...(idiomas && { languages: idiomas }),
      ...(rss && { types: { "application/rss+xml": [{ url: "/blog/rss.xml", title: `Blog de ${NOMBRE_SITIO}` }] } }),
    },
    ...(!indexar && { robots: { index: false, follow: true } }),
    openGraph: {
      ...(articulo
        ? {
            type: "article" as const,
            publishedTime: articulo.publicado,
            ...(articulo.actualizado && { modifiedTime: articulo.actualizado }),
            authors: [articulo.autor],
            section: articulo.tema,
          }
        : { type: "website" as const }),
      locale,
      siteName: NOMBRE_SITIO,
      url: ruta,
      title: tituloCompartido,
      description: descripcion,
      ...imagenes,
    },
    twitter: {
      card: "summary_large_image",
      title: tituloCompartido,
      description: descripcion,
      ...imagenes,
    },
  };
}

// Proveedor común de los datos estructurados de cada servicio
export const PROVEEDOR_SCHEMA = {
  "@type": "ProfessionalService",
  "@id": `${URL_SITIO}/#empresa`,
  name: NOMBRE_SITIO,
  url: URL_SITIO,
  telephone: `+34 ${EMPRESA.telefono}`,
  email: EMPRESA.email,
};

// Migas de pan para los datos estructurados
export function migas(...pasos: { nombre: string; ruta: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ nombre: "Inicio", ruta: "/" }, ...pasos].map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: p.nombre,
      item: `${URL_SITIO}${p.ruta}`,
    })),
  };
}

// Preguntas frecuentes visibles → FAQPage (solo las que se ven en la página)
export function faqSchema(id: string, preguntas: { p: string; r: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${URL_SITIO}${id}`,
    mainEntity: preguntas.map((q) => ({
      "@type": "Question",
      name: q.p,
      acceptedAnswer: { "@type": "Answer", text: q.r },
    })),
  };
}
