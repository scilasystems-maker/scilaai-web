import type { Metadata } from "next";

// Dirección pública de la web, sin www: metadatos, sitemap, robots, datos
// estructurados y las reglas por host de next.config.ts salen de aquí
export const URL_SITIO = "https://scilaai.com";
export const HOST_SITIO = new URL(URL_SITIO).hostname;
export const NOMBRE_SITIO = "Scila AI";
export const TITULO_INICIO = "Scila AI — Agentes de IA para tu negocio";
export const DESCRIPCION_INICIO =
  "Scila contesta tu WhatsApp, coge tus llamadas y se encarga de las tareas que se repiten en tu negocio. Cuéntale a qué te dedicas y te enseña cómo lo haría.";

// Metadatos completos de una página. Open Graph y Twitter no se heredan a
// trozos del layout: si una página define los suyos, sustituyen a los del
// layout, así que se repiten aquí en un solo sitio.
export function metadatosDePagina({
  titulo,
  descripcion,
  ruta,
  locale = "es_ES",
  idiomas,
}: {
  titulo?: string;
  descripcion: string;
  ruta: string;
  // Para Open Graph: es_ES por defecto; en_GB en la política en inglés
  locale?: string;
  // Versiones en otros idiomas (hreflang), p. ej. { es: "/privacidad", en: "/en/privacy" }
  idiomas?: Record<string, string>;
}): Metadata {
  // Sin título propio (la portada), se usa el título de inicio
  const tituloCompartido = titulo ? `${titulo} — ${NOMBRE_SITIO}` : TITULO_INICIO;
  return {
    ...(titulo && { title: titulo }),
    description: descripcion,
    alternates: { canonical: ruta, ...(idiomas && { languages: idiomas }) },
    openGraph: {
      type: "website",
      locale,
      siteName: NOMBRE_SITIO,
      url: ruta,
      title: tituloCompartido,
      description: descripcion,
    },
    twitter: {
      card: "summary_large_image",
      title: tituloCompartido,
      description: descripcion,
    },
  };
}
