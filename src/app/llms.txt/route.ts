import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { MENU, ZONAS } from "@/content/navegacion";
import { PLANES_REDES } from "@/content/redes";
import { PLANES_SEO } from "@/content/seo";
import { articulos } from "@/lib/blog";
import { EMPRESA } from "@/lib/empresa";
import { entero, numero } from "@/lib/formato";
import { DESCRIPCION_INICIO, NOMBRE_SITIO, URL_SITIO } from "@/lib/sitio";

// /llms.txt: resumen de Scila AI para ChatGPT, Gemini, Perplexity y demás
// asistentes (formato de llmstxt.org). Se genera al compilar con los mismos
// datos que la web: un precio cambiado en src/content cambia también aquí.
export const dynamic = "force-static";

export async function GET() {
  const blog = await articulos();
  const enlaces = MENU.map(
    (g) => `## ${g.titulo}\n\n${g.enlaces.map((e) => `- [${e.titulo}](${URL_SITIO}${e.href}): ${e.texto}`).join("\n")}`,
  ).join("\n\n");

  const texto = `# ${NOMBRE_SITIO}

> ${DESCRIPCION_INICIO}

${NOMBRE_SITIO} es una agencia de inteligencia artificial de Lorca (Región de Murcia, España). Crea agentes de IA para negocios: Hermes, el agente de WhatsApp; un agente que atiende llamadas; y agentes a medida para tareas que se repiten. También hace posicionamiento SEO y GEO, gestión de redes sociales, páginas web 3D y apps. Va en persona a negocios de Lorca y de la Región de Murcia y trabaja en remoto con el resto de España y con otros países. No tiene oficina abierta al público.

- Teléfono y WhatsApp: ${EMPRESA.telefono} (+34)
- Correo: ${EMPRESA.email}
- Sociedad: ${EMPRESA.titular}

## Precios publicados (sin IVA)

- Hermes, agente de WhatsApp: ${PLANES_HERMES.map((p) => `${p.nombre} ${entero(p.precioMes)} €/mes (${entero(p.mensajes)} mensajes)`).join("; ")}. Sin permanencia, ${entero(HERMES_TARIFAS.diasPrueba)} días de prueba gratis, mensaje de más a ${numero(HERMES_TARIFAS.mensajeExtra)} €. Meta cobra aparte sus mensajes de WhatsApp: ${entero(HERMES_TARIFAS.metaGratis)} respuestas gratis al mes y después ${numero(HERMES_TARIFAS.metaPorRespuesta)} € cada una (tarifa de España).
- Posicionamiento SEO: ${PLANES_SEO.map((p) => `${p.nombre} ${entero(p.precio)} €/mes`).join("; ")}.
- Gestión de redes sociales: ${PLANES_REDES.map((p) => `${p.nombre} ${entero(p.precio)} €/mes`).join("; ")}.
- Agente de llamadas, agentes a medida, páginas web 3D y apps: presupuesto según el caso.

${enlaces}

## Dónde trabajamos

${ZONAS.map((z) => `- [${z.titulo}](${URL_SITIO}${z.href})`).join("\n")}

## Blog

${blog.map((a) => `- [${a.titulo}](${URL_SITIO}/blog/${a.slug}): ${a.descripcion}`).join("\n")}

## Otras páginas

- [Todas las demos](${URL_SITIO}/demos): demos de cada agente con datos de ejemplo
- [Contacto](${URL_SITIO}/contacto)
- [Política de privacidad](${URL_SITIO}/privacidad)
`;
  return new Response(texto, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
