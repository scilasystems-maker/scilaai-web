import Link from "next/link";
import { Fragment, type ReactNode } from "react";

// Pinta las respuestas del chat sin HTML: solo texto, **negrita**, viñetas
// («- ») y enlaces [texto](ruta) a nuestras páginas, WhatsApp, teléfono o
// correo. Cualquier otra cosa se queda como texto: la IA nunca mete HTML.

const ENLACE = /\[([^\]]{1,80})\]\(([^)\s]{1,300})\)|\*\*([^*]{1,120})\*\*/g;

function permitido(href: string) {
  return (
    /^\/[a-z0-9\-/#?=&]*$/i.test(href) ||
    href.startsWith("https://wa.me/") ||
    href.startsWith("tel:") ||
    href.startsWith("mailto:") ||
    href.startsWith("https://scilaai.com/")
  );
}

function enLinea(texto: string, clave: string): ReactNode[] {
  const partes: ReactNode[] = [];
  let ultimo = 0;
  let i = 0;
  for (const m of texto.matchAll(ENLACE)) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    if (m[3]) {
      partes.push(<strong key={`${clave}-b${i}`} className="font-semibold">{m[3]}</strong>);
    } else {
      const [, etiqueta, hrefCrudo] = m;
      const href = hrefCrudo.replace("https://scilaai.com", "") || "/";
      if (!permitido(hrefCrudo)) partes.push(etiqueta);
      else if (href.startsWith("/"))
        partes.push(
          <Link key={`${clave}-l${i}`} href={href} className="enlace font-medium">
            {etiqueta}
          </Link>,
        );
      else
        partes.push(
          <a key={`${clave}-l${i}`} href={href} target="_blank" rel="noopener" className="enlace font-medium">
            {etiqueta}
          </a>,
        );
    }
    ultimo = m.index + m[0].length;
    i++;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

export function TextoChat({ texto }: { texto: string }) {
  const bloques = texto.trim().split(/\n{2,}/);
  return (
    <>
      {bloques.map((bloque, b) => {
        const lineas = bloque.split("\n");
        const esLista = lineas.every((l) => /^\s*[-•*]\s+/.test(l));
        if (esLista)
          return (
            <ul key={b} className="my-1 list-disc space-y-1 pl-5">
              {lineas.map((l, i) => (
                <li key={i}>{enLinea(l.replace(/^\s*[-•*]\s+/, ""), `${b}-${i}`)}</li>
              ))}
            </ul>
          );
        return (
          <p key={b} className="[&+p]:mt-2">
            {lineas.map((l, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {enLinea(l, `${b}-${i}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}
