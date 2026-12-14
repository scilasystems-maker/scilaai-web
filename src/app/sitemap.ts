import type { MetadataRoute } from "next";
import { DEMOS } from "@/content/demos";
import { articulos } from "@/lib/blog";
import { MENU, ZONAS } from "@/content/navegacion";
import { URL_SITIO } from "@/lib/sitio";

// Todas las páginas del menú y de ZONAS, más las demos, el blog, contacto y los textos legales.
// Las aplicaciones de las demos (/<demo>/demo) y las webs de ejemplo de
// negocios inventados no van: llevan noindex.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const delMenu = new Set(MENU.flatMap((g) => g.enlaces.map((e) => e.href)));
  for (const d of DEMOS) delMenu.add(`/${d.slug}`);
  for (const z of ZONAS) delMenu.add(z.href);
  const blog = await articulos();
  return [
    { url: `${URL_SITIO}/`, changeFrequency: "monthly", priority: 1 },
    ...[...delMenu].map((ruta) => ({
      url: `${URL_SITIO}${ruta}`,
      changeFrequency: "monthly" as const,
      priority: ruta === "/agente-whatsapp-ia" ? 0.9 : 0.8,
    })),
    { url: `${URL_SITIO}/demos`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${URL_SITIO}/blog`, changeFrequency: "weekly", priority: 0.7 },
    ...blog.map((a) => ({
      url: `${URL_SITIO}/blog/${a.slug}`,
      lastModified: a.actualizado ?? a.fecha,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    { url: `${URL_SITIO}/contacto`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${URL_SITIO}/privacidad`, changeFrequency: "yearly", priority: 0.3, alternates: { languages: { en: `${URL_SITIO}/en/privacy` } } },
    { url: `${URL_SITIO}/en/privacy`, changeFrequency: "yearly", priority: 0.3, alternates: { languages: { es: `${URL_SITIO}/privacidad` } } },
    { url: `${URL_SITIO}/aviso-legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${URL_SITIO}/cookies`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
