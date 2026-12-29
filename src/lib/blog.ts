import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { Marked } from "marked";
import { z } from "zod";
import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { PLANES_SEO } from "@/content/seo";
import { EMPRESA } from "@/lib/empresa";
import { decimal, entero, numero } from "@/lib/formato";
import type { FichaArticulo } from "@/components/blog/ListaArticulos";
import { ILUSTRACIONES } from "@/components/blog/Ilustraciones";

// Blog: cada artículo es un archivo src/content/blog/<direccion>.md. El
// nombre del archivo es su dirección (/blog/<direccion>). Se leen al
// compilar: en el servidor de producción no hace falta la carpeta src.
//
// Arriba, entre dos líneas «---», la ficha del artículo:
//   titulo: Lo que sale como titular y en Google
//   descripcion: El resumen de Google y de la lista (hasta 170 letras)
//   fecha: 2026-12-14            (día de publicación)
//   actualizado: 2027-01-20      (opcional: si se revisa a fondo)
//   tema: whatsapp               (uno de TEMAS, abajo)
//   imagen: whatsapp             (su ilustración: components/blog/Ilustraciones.tsx)
//
// Los precios no se escriben a mano: {{PRECIO_HERMES_GO}} y compañía salen
// de src/content, así un precio se sigue cambiando en un solo sitio. Una
// marca mal escrita rompe la compilación en vez de llegar a la web.

const CARPETA = path.join(process.cwd(), "src", "content", "blog");

export const AUTOR = "Equipo Scila AI";

// Temas del blog. Cada uno lleva el servicio al que enlazan sus artículos
export const TEMAS = {
  whatsapp: {
    nombre: "WhatsApp",
    servicio: "Hermes, agente de WhatsApp",
    ruta: "/agente-whatsapp-ia",
    boton: "Ver Hermes y sus planes",
    resumen: "Contesta, da citas y recuerda las citas con tu mismo número.",
    whatsapp: "Hola, he leído vuestro blog y quiero saber cómo funcionaría Hermes en mi negocio.",
  },
  llamadas: {
    nombre: "Llamadas",
    servicio: "Agente de llamadas",
    ruta: "/agente-de-llamadas",
    boton: "Ver el agente de llamadas",
    resumen: "Coge el teléfono cuando tú no puedes y te deja la ficha hecha.",
    whatsapp: "Hola, he leído vuestro blog y quiero información del agente de llamadas.",
  },
  seo: {
    nombre: "SEO y Google",
    servicio: "Posicionamiento SEO",
    ruta: "/posicionamiento-seo",
    boton: "Ver los planes SEO",
    resumen: "Google, Google Maps y ChatGPT, con un informe cada mes.",
    whatsapp: "Hola, he leído vuestro blog y quiero mejorar cómo sale mi negocio en Google.",
  },
  redes: {
    nombre: "Redes sociales",
    servicio: "Gestión de redes sociales",
    ruta: "/gestion-de-redes-sociales",
    boton: "Ver la gestión de redes",
    resumen: "Publicamos por ti; tú apruebas el calendario.",
    whatsapp: "Hola, he leído vuestro blog y quiero información de la gestión de redes.",
  },
  webs: {
    nombre: "Páginas web",
    servicio: "Páginas web 3D",
    ruta: "/paginas-web-3d",
    boton: "Ver las webs 3D",
    resumen: "Webs con movimiento, rápidas y pensadas para vender.",
    whatsapp: "Hola, he leído vuestro blog y quiero información para una web.",
  },
  ia: {
    nombre: "IA para negocios",
    servicio: "Agentes a medida",
    ruta: "/optimizacion-de-procesos-con-ia",
    boton: "Ver los agentes a medida",
    resumen: "Presupuestos, facturas, albaranes y las tareas que se repiten.",
    whatsapp: "Hola, he leído vuestro blog y quiero ver qué podría hacer la IA en mi negocio.",
  },
} as const;

export type IdTema = keyof typeof TEMAS;

const FICHA = z.object({
  titulo: z.string().min(10).max(110),
  descripcion: z.string().min(50).max(170),
  fecha: z.iso.date(),
  actualizado: z.iso.date().optional(),
  tema: z.enum(Object.keys(TEMAS) as [IdTema, ...IdTema[]]),
  imagen: z.enum(ILUSTRACIONES),
});

// {{CLAVE}} → dato de src/content o de la empresa
const plan = <T extends { id: string }>(lista: T[], id: string) => {
  const encontrado = lista.find((p) => p.id === id);
  if (!encontrado) throw new Error(`Plan desconocido: ${id}`);
  return encontrado;
};
const DATOS: Record<string, string> = {
  PRECIO_HERMES_GO: entero(plan(PLANES_HERMES, "go").precioMes),
  PRECIO_HERMES_PRO: entero(plan(PLANES_HERMES, "pro").precioMes),
  PRECIO_HERMES_MAX: entero(plan(PLANES_HERMES, "max").precioMes),
  DIAS_PRUEBA_HERMES: entero(HERMES_TARIFAS.diasPrueba),
  PUESTA_EN_MARCHA_HERMES: entero(HERMES_TARIFAS.puestaEnMarcha),
  MENSAJES_HERMES_GO: entero(plan(PLANES_HERMES, "go").mensajes),
  MENSAJES_HERMES_PRO: entero(plan(PLANES_HERMES, "pro").mensajes),
  MENSAJES_HERMES_MAX: entero(plan(PLANES_HERMES, "max").mensajes),
  CONVERSACIONES_HERMES_GO: plan(PLANES_HERMES, "go").conversaciones,
  CONVERSACIONES_HERMES_PRO: plan(PLANES_HERMES, "pro").conversaciones,
  CONVERSACIONES_HERMES_MAX: plan(PLANES_HERMES, "max").conversaciones,
  CENTIMOS_MENSAJE_EXTRA_HERMES: entero(HERMES_TARIFAS.mensajeExtra * 100),
  INSTAGRAM_HERMES: entero(HERMES_TARIFAS.instagramMes),
  LINEA_NUEVA_HERMES: entero(HERMES_TARIFAS.lineaNueva),
  META_RESPUESTAS_GRATIS: entero(HERMES_TARIFAS.metaGratis),
  META_PRECIO_RESPUESTA: numero(HERMES_TARIFAS.metaPorRespuesta),
  META_PRECIO_PROMOCION: numero(HERMES_TARIFAS.metaPromocion),
  // Cuentas de los ejemplos de «cuánto cuesta», hechas con las tarifas de arriba
  EJ_META_150_RECORDATORIOS: decimal(150 * HERMES_TARIFAS.metaPorRespuesta),
  EJ_META_600_RECORDATORIOS: decimal(600 * HERMES_TARIFAS.metaPorRespuesta),
  EJ_META_500_RESPUESTAS: decimal(500 * HERMES_TARIFAS.metaPorRespuesta),
  EJ_META_500_PROMOCIONES: decimal(500 * HERMES_TARIFAS.metaPromocion),
  PRECIO_SEO_ESSENTIAL: entero(plan(PLANES_SEO, "essential").precio),
  PRECIO_SEO_LOCAL: entero(plan(PLANES_SEO, "local").precio),
  PRECIO_SEO_BUSINESS: entero(plan(PLANES_SEO, "business").precio),
  PRECIO_SEO_ADVANCED: entero(plan(PLANES_SEO, "advanced").precio),
  TELEFONO: EMPRESA.telefono,
};

function completar(texto: string, archivo: string) {
  return texto.replace(/\{\{(\w+)\}\}/g, (marca, clave: string) => {
    if (!Object.hasOwn(DATOS, clave)) throw new Error(`Dato desconocido en ${archivo}: ${marca}`);
    return DATOS[clave];
  });
}

// Ficha entre las dos primeras líneas «---»: «clave: valor», una por línea
function separar(contenido: string, archivo: string) {
  const partes = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(contenido);
  if (!partes) throw new Error(`${archivo}: falta la ficha entre «---» al principio`);
  const ficha: Record<string, string> = {};
  for (const linea of partes[1].split(/\r?\n/)) {
    if (!linea.trim()) continue;
    const dos = linea.indexOf(":");
    if (dos < 1) throw new Error(`${archivo}: línea de la ficha sin «clave: valor»: ${linea}`);
    ficha[linea.slice(0, dos).trim()] = linea.slice(dos + 1).trim();
  }
  const valida = FICHA.safeParse(ficha);
  if (!valida.success) {
    throw new Error(`${archivo}: ficha incorrecta\n${z.prettifyError(valida.error)}`);
  }
  return { ficha: valida.data, cuerpo: partes[2] };
}

// «Qué hace un agente» → «que-hace-un-agente»
function ancla(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// El texto del índice va como texto, no como HTML
function textoPlano(html: string) {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function aHtml(cuerpo: string) {
  const indice: { id: string; texto: string }[] = [];
  const usados = new Set<string>();
  const marked = new Marked({
    renderer: {
      // El titular del artículo es el h1 de la página: en el texto, «##» y «###»
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const nivel = Math.max(2, depth);
        let id = ancla(textoPlano(html)) || "apartado";
        while (usados.has(id)) id += "-2";
        usados.add(id);
        if (nivel === 2) indice.push({ id, texto: textoPlano(html) });
        return `<h${nivel} id="${id}">${html}</h${nivel}>\n`;
      },
      // Los enlaces de fuera se abren aparte; los nuestros, en la misma pestaña
      link({ href, title, tokens }) {
        const texto = this.parser.parseInline(tokens);
        const fuera = /^https?:\/\//.test(href);
        const titulo = title ? ` title="${title}"` : "";
        return fuera
          ? `<a href="${href}"${titulo} target="_blank" rel="noopener">${texto}</a>`
          : `<a href="${href}"${titulo}>${texto}</a>`;
      },
    },
  });
  const html = marked.parse(cuerpo, { async: false }) as string;
  return { html, indice };
}

const PALABRAS_POR_MINUTO = 200;

const FECHA_LARGA = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const fechaLarga = (iso: string) => FECHA_LARGA.format(new Date(`${iso}T00:00:00Z`));

export type Articulo = {
  slug: string;
  titulo: string;
  descripcion: string;
  fecha: string;
  actualizado?: string;
  tema: IdTema;
  imagen: (typeof ILUSTRACIONES)[number];
  minutos: number;
  html: string;
  indice: { id: string; texto: string }[];
};

async function leer(archivo: string): Promise<Articulo> {
  const slug = archivo.replace(/\.md$/, "");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`src/content/blog/${archivo}: el nombre solo puede llevar minúsculas sin tildes, números y guiones`);
  }
  const contenido = await readFile(path.join(CARPETA, archivo), "utf8");
  const { ficha, cuerpo } = separar(contenido, archivo);
  const completo = completar(cuerpo, archivo);
  const palabras = completo.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    ...ficha,
    minutos: Math.max(1, Math.round(palabras / PALABRAS_POR_MINUTO)),
    ...aHtml(completo),
  };
}

// Todos los artículos, del más reciente al más antiguo
export async function articulos(): Promise<Articulo[]> {
  const archivos = (await readdir(CARPETA)).filter((a) => a.endsWith(".md")).sort();
  const lista = await Promise.all(archivos.map(leer));
  // El mismo día, en el orden de los temas (WhatsApp primero)
  const ordenTema = Object.keys(TEMAS);
  return lista.sort(
    (a, b) =>
      b.fecha.localeCompare(a.fecha) ||
      ordenTema.indexOf(a.tema) - ordenTema.indexOf(b.tema) ||
      a.titulo.localeCompare(b.titulo, "es"),
  );
}

export async function articulo(slug: string) {
  return (await articulos()).find((a) => a.slug === slug);
}

// Lo que necesita la lista del blog de cada artículo (sin el texto entero)
export function fichaDe(a: Articulo): FichaArticulo {
  return {
    slug: a.slug,
    titulo: a.titulo,
    descripcion: a.descripcion,
    tema: a.tema,
    nombreTema: TEMAS[a.tema].nombre,
    imagen: a.imagen,
    fecha: a.fecha,
    fechaTexto: fechaLarga(a.fecha),
    minutos: a.minutos,
  };
}
