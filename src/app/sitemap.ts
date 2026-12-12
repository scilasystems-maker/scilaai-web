import type { MetadataRoute } from "next";
import { DEMOS } from "@/content/demos";
import { MENU } from "@/content/navegacion";
import { URL_SITIO } from "@/lib/sitio";

// Todas las páginas del menú, más las demos, contacto y los textos legales.
// Las aplicaciones de las demos (/<demo>/demo) y las webs de ejemplo de
// negocios inventados no van: llevan noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  const delMenu = new Set(MENU.flatMap((g) => g.enlaces.map((e) => e.href)));
  for (const d of DEMOS) delMenu.add(`/${d.slug}`);
  return [
    { url: `${URL_SITIO}/`, changeFrequency: "monthly", priority: 1 },
    ...[...delMenu].map((ruta) => ({
      url: `${URL_SITIO}${ruta}`,
      changeFrequency: "monthly" as const,
      priority: ruta === "/agente-whatsapp-ia" ? 0.9 : 0.8,
    })),
    { url: `${URL_SITIO}/demos`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${URL_SITIO}/contacto`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${URL_SITIO}/privacidad`, changeFrequency: "yearly", priority: 0.3, alternates: { languages: { en: `${URL_SITIO}/en/privacy` } } },
    { url: `${URL_SITIO}/en/privacy`, changeFrequency: "yearly", priority: 0.3, alternates: { languages: { es: `${URL_SITIO}/privacidad` } } },
    { url: `${URL_SITIO}/aviso-legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${URL_SITIO}/cookies`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
