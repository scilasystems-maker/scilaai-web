import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { anioActual } from "@/lib/anio";
import { EMPRESA } from "@/lib/empresa";

// privacy-en es la política de privacidad en inglés (/en/privacy)
export type DocumentoLegal = "aviso-legal" | "privacidad" | "cookies" | "privacy-en";
type Idioma = "es" | "en";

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

// En inglés cambian solo los datos que van en un idioma
const DATOS: Record<Idioma, Record<string, string>> = {
  es: DATOS_ES,
  en: {
    ...DATOS_ES,
    DATOS_REGISTRALES: EMPRESA.datosRegistralesEn,
    FECHA_PRIVACIDAD: EMPRESA.fechaPrivacidadEn,
    TRANSFERENCIAS: EMPRESA.transferenciasEn,
  },
};

// Textos de la cabecera y el pie de cada idioma. En inglés solo existe la
// política de privacidad: el aviso legal y las cookies enlazan a las páginas
// en español y lo dicen.
const TEXTOS = {
  es: {
    saltar: "Saltar al contenido",
    inicio: "Scila AI, ir al inicio",
    volver: "Volver a la web",
    pie: [
      { href: "/aviso-legal", texto: "Aviso legal" },
      { href: "/privacidad", texto: "Privacidad" },
      { href: "/cookies", texto: "Cookies" },
    ],
  },
  en: {
    saltar: "Skip to content",
    inicio: "Scila AI, go to the home page",
    volver: "Back to the website",
    pie: [
      { href: "/aviso-legal", texto: "Legal notice (in Spanish)" },
      { href: "/en/privacy", texto: "Privacy" },
      { href: "/cookies", texto: "Cookies (in Spanish)" },
    ],
  },
} as const;

function aHtml(markdown: string, idioma: Idioma) {
  const completo = markdown.replace(/\{\{(\w+)\}\}/g, (marca, clave: string) => {
    // Una marca mal escrita rompe la compilación en vez de llegar a la web
    const datos = DATOS[idioma];
    if (!Object.hasOwn(datos, clave)) throw new Error(`Dato desconocido en docs/legal: ${marca}`);
    return datos[clave];
  });
  return marked.parse(completo, { async: false }) as string;
}

// El logo de Scila AI: se pinta con CSS (.brand-mark) para que cambie con el tema
const LOGO = <span className="brand-mark" aria-hidden="true"></span>;

// Cabecera y pie propios: las páginas legales no llevan el motor de Scila.
// Al volver a la portada, el motor de Scila arranca con la página.
export async function PaginaLegal({ documento }: { documento: DocumentoLegal }) {
  const idioma: Idioma = documento === "privacy-en" ? "en" : "es";
  const t = TEXTOS[idioma];
  const html = aHtml(await leerDocumento(documento), idioma);
  const anio = await anioActual();
  // El <html> de la web es lang="es": la página en inglés lo indica en cada parte
  const lang = idioma === "en" ? "en" : undefined;
  return (
    <>
      <a className="skiplink" href="#contenido" lang={lang}>{t.saltar}</a>
      <header className="top" lang={lang}>
        <Link className="brand" href="/" aria-label={t.inicio}>
          {LOGO}Scila AI
        </Link>
        <span />
        <div className="right">
          <Link className="hablemos" href="/">{t.volver}</Link>
        </div>
      </header>
      <main id="contenido" className="legal" lang={lang}>
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </main>
      <footer className="legal-foot" lang={lang}>
        {t.pie.map((e) => (
          <a key={e.href} href={e.href}>{e.texto}</a>
        ))}
        <span>© {anio} Scila AI</span>
      </footer>
    </>
  );
}
