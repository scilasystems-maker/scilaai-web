import { AUTOR, TEMAS, articulos } from "@/lib/blog";
import { EMPRESA } from "@/lib/empresa";
import { NOMBRE_SITIO, URL_SITIO } from "@/lib/sitio";

// Canal RSS del blog (/blog/rss.xml), generado al compilar
export const dynamic = "force-static";

const escapar = (texto: string) =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const fechaRss = (iso: string) => new Date(`${iso}T08:00:00Z`).toUTCString();

export async function GET() {
  const lista = await articulos();
  const elementos = lista
    .map((a) => {
      const url = `${URL_SITIO}/blog/${a.slug}`;
      return `    <item>
      <title>${escapar(a.titulo)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapar(a.descripcion)}</description>
      <category>${escapar(TEMAS[a.tema].nombre)}</category>
      <dc:creator>${escapar(AUTOR)}</dc:creator>
      <pubDate>${fechaRss(a.fecha)}</pubDate>
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Blog de ${escapar(NOMBRE_SITIO)}</title>
    <link>${URL_SITIO}/blog</link>
    <atom:link href="${URL_SITIO}/blog/rss.xml" rel="self" type="application/rss+xml" />
    <description>Agentes de IA, WhatsApp y Google para negocios, explicados sin jerga.</description>
    <language>es-ES</language>
    <copyright>${escapar(EMPRESA.titular)}</copyright>
${lista[0] ? `    <lastBuildDate>${fechaRss(lista[0].actualizado ?? lista[0].fecha)}</lastBuildDate>\n` : ""}${elementos}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
