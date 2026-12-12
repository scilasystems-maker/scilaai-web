import Link from "next/link";
import type { ReactNode } from "react";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { enlaceWhatsApp } from "@/lib/sitio";

// Piezas comunes de todas las páginas. Ritmo: bandas blancas y grises
// alternas; la noche (fondo índigo) solo en la portada y en el cierre.

type Tono = "blanco" | "gris" | "noche";

const TONOS: Record<Tono, string> = {
  blanco: "bg-bg",
  gris: "bg-surface",
  noche: "bg-night text-night-ink",
};

export function Seccion({
  id,
  tono = "blanco",
  className = "",
  children,
  etiqueta,
}: {
  id?: string;
  tono?: Tono;
  className?: string;
  children: ReactNode;
  etiqueta?: string;
}) {
  return (
    <section id={id} aria-label={etiqueta} className={`${TONOS[tono]} py-20 md:py-28 ${className}`}>
      <div className="contenedor">{children}</div>
    </section>
  );
}

export function Encabezado({
  titulo,
  entrada,
  rotulo,
  id,
  className = "",
  children,
}: {
  titulo: ReactNode;
  entrada?: ReactNode;
  rotulo?: string;
  id?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`max-w-3xl ${className}`}>
      {rotulo && <p className="rotulo mb-4">{rotulo}</p>}
      <h2 id={id} className="h2">{titulo}</h2>
      {entrada && <p className="entrada mt-5">{entrada}</p>}
      {children}
    </div>
  );
}

// Cabecera de las páginas interiores: texto a la izquierda, escena a la derecha
export function CabeceraPagina({
  rotulo,
  titulo,
  entrada,
  acciones,
  datos,
  escena,
}: {
  rotulo: string;
  titulo: ReactNode;
  entrada: ReactNode;
  acciones: ReactNode;
  datos?: string[];
  escena?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className={`contenedor grid items-center gap-12 py-14 md:py-20 ${escena ? "lg:grid-cols-[1.05fr_0.95fr]" : ""}`}>
        <div>
          <p className="rotulo mb-5">{rotulo}</p>
          <h1 className="titular text-[clamp(2.6rem,5.6vw,4.6rem)]">{titulo}</h1>
          <p className="entrada mt-6">{entrada}</p>
          <div className="mt-8 flex flex-wrap gap-3">{acciones}</div>
          {datos && (
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.95rem] text-muted">
              {datos.map((d) => (
                <li key={d} className="inline-flex items-center gap-2">
                  <Icono nombre="check" className="h-4.5 w-4.5 text-ok" />
                  {d}
                </li>
              ))}
            </ul>
          )}
        </div>
        {escena && <div className="relative">{escena}</div>}
      </div>
    </section>
  );
}

// Pasos de un proceso (es una secuencia de verdad: llevan número)
export function Pasos({ pasos, tono = "claro" }: { pasos: { titulo: string; texto: string }[]; tono?: "claro" | "noche" }) {
  const columnas = pasos.length >= 5 ? "lg:grid-cols-5" : pasos.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <ol className={`mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 ${columnas}`}>
      {pasos.map((p, i) => (
        <li key={p.titulo} className={`border-t-2 pt-5 ${tono === "noche" ? "border-night-line" : "border-line"}`}>
          <span className={`num text-sm font-semibold ${tono === "noche" ? "text-[#b9a8ff]" : "text-brand-ink dark:text-brand-strong"}`}>
            Paso {i + 1}
          </span>
          <h3 className="h3 mt-2">{p.titulo}</h3>
          <p className={`mt-2 ${tono === "noche" ? "text-night-muted" : "text-muted"}`}>{p.texto}</p>
        </li>
      ))}
    </ol>
  );
}

// Rejilla de funciones: icono, título y texto, separados por filetes (no
// tarjetas): se lee como una lista, no como un catálogo de cajas
export function Rejilla({
  elementos,
  columnas = 3,
}: {
  elementos: { titulo: string; texto: string; icono?: string; nota?: string }[];
  columnas?: 2 | 3 | 4;
}) {
  const cols = columnas === 4 ? "lg:grid-cols-4" : columnas === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
  return (
    <ul className={`mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 ${cols}`}>
      {elementos.map((e) => (
        <li key={e.titulo}>
          {e.icono && (
            <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
              <Icono nombre={e.icono} />
            </span>
          )}
          <h3 className="text-[1.2rem] font-semibold leading-snug tracking-[-0.01em]">{e.titulo}</h3>
          <p className="mt-2 text-muted">{e.texto}</p>
          {e.nota && <p className="mt-3 text-sm font-medium text-brand-ink dark:text-brand-strong">{e.nota}</p>}
        </li>
      ))}
    </ul>
  );
}

// Preguntas frecuentes: título a la izquierda, acordeón a la derecha
export function Preguntas({
  preguntas,
  titulo = "Preguntas frecuentes",
  entrada,
  id = "preguntas",
}: {
  preguntas: { p: string; r: string }[];
  titulo?: string;
  entrada?: ReactNode;
  id?: string;
}) {
  return (
    <Seccion id={id} tono="gris">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="h2">{titulo}</h2>
          <p className="entrada mt-5">
            {entrada ?? (
              <>
                ¿No está tu pregunta?{" "}
                <BotonPreguntar className="enlace">Pregúntale a Scila</BotonPreguntar> o escríbenos por{" "}
                <a href={enlaceWhatsApp()} target="_blank" rel="noopener" className="enlace">WhatsApp</a>.
              </>
            )}
          </p>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {preguntas.map((q) => (
            <details key={q.p} className="group">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[1.075rem] font-semibold leading-snug [&::-webkit-details-marker]:hidden">
                {q.p}
                <Icono nombre="mas" className="mt-0.5 h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-45" />
              </summary>
              <p className="-mt-1 pb-6 pr-10 text-muted">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </Seccion>
  );
}

// Cierre de página sobre noche: el siguiente paso, siempre el mismo
export function BandaFinal({
  titulo,
  texto,
  mensajeWhatsApp,
  boton = "Escribir por WhatsApp",
}: {
  titulo: ReactNode;
  texto: ReactNode;
  mensajeWhatsApp?: string;
  boton?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-night py-20 text-night-ink md:py-28">
      <LogoFondo />
      <div className="contenedor relative">
        <h2 className="h2 max-w-3xl">{titulo}</h2>
        <p className="mt-5 max-w-2xl text-[1.15rem] leading-relaxed text-night-muted">{texto}</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href={enlaceWhatsApp(mensajeWhatsApp)} target="_blank" rel="noopener" className="boton boton-whatsapp">
            <Icono nombre="whatsapp" />
            {boton}
          </a>
          <Link href="/contacto" className="boton boton-contorno-noche">
            Prefiero que me llaméis
          </Link>
          <BotonPreguntar className="boton boton-contorno-noche">
            <Icono nombre="chat" />
            Pregúntale a Scila
          </BotonPreguntar>
        </div>
      </div>
    </section>
  );
}

// La silueta del logo, enorme y apenas visible, en las bandas de noche
export function LogoFondo({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -right-24 -top-16 aspect-[131/160] h-[130%] bg-[linear-gradient(160deg,#8a2bf0,#1a10d6)] opacity-[0.16] [mask:url(/marca/logo.png)_center/contain_no-repeat] ${className}`}
    />
  );
}

export function JsonLd({ datos }: { datos: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos).replace(/</g, "\\u003c") }} />;
}

export function MarcaEjemplo({ children = "Ejemplo con datos inventados", className = "" }: { children?: ReactNode; className?: string }) {
  return <p className={`ejemplo mt-3 ${className}`}>{children}</p>;
}
