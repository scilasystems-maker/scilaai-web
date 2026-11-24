import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { anioActual } from "@/lib/anio";
import { EMPRESA } from "@/lib/empresa";

export type DocumentoLegal = "aviso-legal" | "privacidad" | "cookies";

// Los textos legales viven en docs/legal/*.md. Se leen al compilar y quedan
// en caché: las páginas son estáticas.
async function leerDocumento(documento: DocumentoLegal) {
  "use cache";
  cacheLife("max");
  return readFile(path.join(process.cwd(), "docs", "legal", `${documento}.md`), "utf8");
}

// Lo que aún falta se ve marcado en violeta, nunca inventado
const pendiente = (texto: string) => `<span class="ph">${texto}</span>`;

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
  FECHA_PRIVACIDAD: EMPRESA.fechaPrivacidad,
  PROVEEDOR_IA: EMPRESA.proveedorIA || pendiente("PROVEEDOR DE IA (pendiente de elegir)"),
  TRANSFERENCIAS: EMPRESA.proveedorIA
    ? EMPRESA.transferencias
    : `${EMPRESA.transferencias} ${pendiente("REVISAR al elegir el proveedor de IA")}`,
};

function aHtml(markdown: string) {
  const completo = markdown.replace(/\{\{(\w+)\}\}/g, (marca, clave: string) => {
    // Una marca mal escrita rompe la compilación en vez de llegar a la web
    if (!Object.hasOwn(DATOS, clave)) throw new Error(`Dato desconocido en docs/legal: ${marca}`);
    return DATOS[clave];
  });
  return marked.parse(completo, { async: false }) as string;
}

// El logo de Scila AI: se pinta con CSS (.brand-mark) para que cambie con el tema
const LOGO = <span className="brand-mark" aria-hidden="true"></span>;

// Cabecera y pie propios: las páginas legales no llevan el motor de Scila.
// Al volver a la portada, el motor de Scila arranca con la página.
export async function PaginaLegal({ documento }: { documento: DocumentoLegal }) {
  const html = aHtml(await leerDocumento(documento));
  const anio = await anioActual();
  return (
    <>
      <a className="skiplink" href="#contenido">Saltar al contenido</a>
      <header className="top">
        <Link className="brand" href="/" aria-label="Scila AI, ir al inicio">
          {LOGO}Scila AI
        </Link>
        <span />
        <div className="right">
          <Link className="hablemos" href="/">Volver a la web</Link>
        </div>
      </header>
      <main id="contenido" className="legal">
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <footer className="legal-foot">
        <a href="/aviso-legal">Aviso legal</a>
        <a href="/privacidad">Privacidad</a>
        <a href="/cookies">Cookies</a>
        <span>© {anio} Scila AI</span>
      </footer>
    </>
  );
}
