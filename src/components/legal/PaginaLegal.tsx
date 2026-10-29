import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { cacheLife } from "next/cache";
import { EMPRESA } from "@/lib/empresa";
import styles from "./Legal.module.css";

export type DocumentoLegal = "aviso-legal" | "privacidad" | "cookies";

// Los textos legales viven en docs/legal/*.md. Se leen al compilar y quedan
// en caché: las páginas son estáticas.
async function leerDocumento(documento: DocumentoLegal) {
  "use cache";
  cacheLife("max");
  return readFile(path.join(process.cwd(), "docs", "legal", `${documento}.md`), "utf8");
}

// {{CLAVE}} → dato de src/lib/empresa.ts
const DATOS: Record<string, string> = {
  TITULAR: EMPRESA.titular,
  DENOMINACION: EMPRESA.denominacion,
  NOMBRE_COMERCIAL: EMPRESA.nombreComercial,
  NIF: EMPRESA.nif,
  DOMICILIO: EMPRESA.domicilio,
  DATOS_REGISTRALES: EMPRESA.datosRegistrales,
  EMAIL: EMPRESA.email,
  TELEFONO: EMPRESA.telefono,
  FECHA_ACTUALIZACION: EMPRESA.fechaActualizacion,
};

function aHtml(markdown: string) {
  const completo = markdown.replace(/\{\{(\w+)\}\}/g, (marca, clave: string) => {
    // Una marca mal escrita rompe la compilación en vez de llegar a la web
    if (!Object.hasOwn(DATOS, clave)) throw new Error(`Dato desconocido en docs/legal: ${marca}`);
    return DATOS[clave];
  });
  return (
    (marked.parse(completo, { async: false }) as string)
      // Las tablas de datos no llevan cabecera: se quita la fila vacía
      .replace(/<thead>\s*<tr>(\s*<th[^>]*>\s*<\/th>)+\s*<\/tr>\s*<\/thead>/g, "")
  );
}

export async function PaginaLegal({ documento }: { documento: DocumentoLegal }) {
  const html = aHtml(await leerDocumento(documento));
  return (
    <main id="contenido" className={styles.pagina}>
      <article
        className={`contenedor ${styles.texto}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </main>
  );
}
