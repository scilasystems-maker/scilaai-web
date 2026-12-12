import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { EMPRESA } from "@/lib/empresa";

// privacy-en es la política de privacidad en inglés (/en/privacy)
export type DocumentoLegal = "aviso-legal" | "privacidad" | "cookies" | "privacy-en";
type Idioma = "es" | "en";

// Los textos legales viven en docs/legal/*.md y se leen al compilar
async function leerDocumento(documento: DocumentoLegal) {
  return readFile(path.join(process.cwd(), "docs", "legal", `${documento}.md`), "utf8");
}

// Lo que aún falta se ve marcado, nunca inventado
const pendiente = (texto: string) => `<span class="ph">${texto}</span>`;

// {{CLAVE}} → dato de src/lib/empresa.ts
const DATOS_ES: Record<string, string> = {
  TITULAR: EMPRESA.titular,
  DENOMINACION: EMPRESA.denominacion,
  NOMBRE_COMERCIAL: EMPRESA.nombreComercial,
  NIF: EMPRESA.nif,
  DOMICILIO: EMPRESA.domicilio,
  DATOS_REGISTRALES: EMPRESA.datosRegistrales,
  EMAIL: EMPRESA.email,
  TELEFONO: EMPRESA.telefono,
  FECHA_ACTUALIZACION: EMPRESA.fechaActualizacion,
  FECHA_PRIVACIDAD: EMPRESA.fechaPrivacidad,
  PROVEEDOR_IA: EMPRESA.proveedorIA || pendiente("PROVEEDOR DE IA (pendiente de elegir)"),
  TRANSFERENCIAS: EMPRESA.proveedorIA
    ? EMPRESA.transferencias
    : `${EMPRESA.transferencias} ${pendiente("REVISAR al elegir el proveedor de IA")}`,
};

const DATOS: Record<Idioma, Record<string, string>> = {
  es: DATOS_ES,
  en: {
    ...DATOS_ES,
    DATOS_REGISTRALES: EMPRESA.datosRegistralesEn,
    FECHA_PRIVACIDAD: EMPRESA.fechaPrivacidadEn,
    TRANSFERENCIAS: EMPRESA.transferenciasEn,
  },
};

function aHtml(markdown: string, idioma: Idioma) {
  const completo = markdown.replace(/\{\{(\w+)\}\}/g, (marca, clave: string) => {
    // Una marca mal escrita rompe la compilación en vez de llegar a la web
    const datos = DATOS[idioma];
    if (!Object.hasOwn(datos, clave)) throw new Error(`Dato desconocido en docs/legal: ${marca}`);
    return datos[clave];
  });
  return marked.parse(completo, { async: false }) as string;
}

// Mismo texto que antes; ahora con la cabecera y el pie de toda la web
export async function PaginaLegal({ documento }: { documento: DocumentoLegal }) {
  const idioma: Idioma = documento === "privacy-en" ? "en" : "es";
  const html = aHtml(await leerDocumento(documento), idioma);
  return (
    <div className="contenedor py-14 md:py-20" lang={idioma === "en" ? "en" : undefined}>
      <article className="legal mx-auto max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
