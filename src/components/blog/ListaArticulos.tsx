"use client";

import Link from "next/link";
import { useState } from "react";
import { Ilustracion, type IdIlustracion } from "@/components/blog/Ilustraciones";

export type FichaArticulo = {
  slug: string;
  titulo: string;
  descripcion: string;
  tema: string;
  nombreTema: string;
  imagen: IdIlustracion;
  fecha: string;
  fechaTexto: string;
  minutos: number;
};

// Con pocos artículos, el filtro por temas sobra
const MINIMO_PARA_FILTRAR = 6;

// La imagen de cada artículo, con un leve acercamiento al pasar por encima
function Imagen({ a, radio }: { a: FichaArticulo; radio: string }) {
  return (
    <div className={`overflow-hidden border border-line ${radio}`}>
      <Ilustracion
        id={a.imagen}
        className="block h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  );
}

// El enlace cubre toda la tarjeta; el foco se ve en el titular
function Enlace({ a }: { a: FichaArticulo }) {
  return (
    <Link
      href={`/blog/${a.slug}`}
      className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-[1.5px] group-hover:underline-offset-[0.18em]"
    >
      {a.titulo}
    </Link>
  );
}

function Destacado({ a, Titulo }: { a: FichaArticulo; Titulo: "h2" | "h3" }) {
  return (
    <article className="group relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <Imagen a={a} radio="rounded-[1.75rem]" />
      <div>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.95rem] text-muted">
          <span className="chip">{a.nombreTema}</span>
          <time dateTime={a.fecha}>{a.fechaTexto}</time>
        </p>
        <Titulo className="h2 mt-5 text-[clamp(1.9rem,3.3vw,2.75rem)]">
          <Enlace a={a} />
        </Titulo>
        <p className="mt-4 text-[1.1rem] leading-relaxed text-muted">{a.descripcion}</p>
        <p className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
          <span aria-hidden="true" className="font-semibold text-brand-ink dark:text-brand-strong">
            Leer el artículo
          </span>
          <span className="num text-sm text-muted">{a.minutos} min de lectura</span>
        </p>
      </div>
    </article>
  );
}

function Tarjeta({ a, Titulo }: { a: FichaArticulo; Titulo: "h2" | "h3" }) {
  return (
    <li className="group relative">
      <Imagen a={a} radio="rounded-[1.25rem]" />
      <p className="mt-5 flex flex-wrap gap-x-3 text-sm">
        <span className="font-medium text-brand-ink dark:text-brand-strong">{a.nombreTema}</span>
        <time dateTime={a.fecha} className="text-muted">{a.fechaTexto}</time>
      </p>
      <Titulo className="mt-2 text-[1.3rem] font-semibold leading-[1.2] tracking-[-0.015em] [font-stretch:90%]">
        <Enlace a={a} />
      </Titulo>
      <p className="mt-2.5 line-clamp-3 text-muted">{a.descripcion}</p>
      <p className="num mt-3 text-sm text-muted">{a.minutos} min de lectura</p>
    </li>
  );
}

// Lista del blog, de la más reciente a la más antigua. Con «destacar», la
// primera va en grande y el resto en tarjetas. Todas llegan pintadas desde el
// servidor; el filtro solo esconde las de otros temas.
export function ListaArticulos({
  articulos,
  destacar = false,
  encabezado = "h2",
}: {
  articulos: FichaArticulo[];
  destacar?: boolean;
  encabezado?: "h2" | "h3";
}) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = [...new Map(articulos.map((a) => [a.tema, a.nombreTema])).entries()];
  const filtrar = articulos.length >= MINIMO_PARA_FILTRAR && temas.length > 1;
  const visibles = tema ? articulos.filter((a) => a.tema === tema) : articulos;
  const [primero, ...resto] = visibles;
  const tarjetas = destacar ? resto : visibles;

  return (
    <>
      {filtrar && (
        <div role="group" aria-label="Filtrar por tema" className="mb-12 flex flex-wrap gap-2">
          {[[null, "Todos"] as const, ...temas].map(([id, nombre]) => (
            <button
              key={id ?? "todos"}
              type="button"
              aria-pressed={tema === id}
              onClick={() => setTema(id)}
              className="min-h-11 rounded-full border border-line px-4 text-[0.95rem] font-medium text-muted transition-colors hover:text-ink aria-pressed:border-brand aria-pressed:bg-brand-soft aria-pressed:text-brand-ink dark:aria-pressed:text-brand-strong"
            >
              {nombre}
            </button>
          ))}
        </div>
      )}
      {destacar && primero && <Destacado a={primero} Titulo={encabezado} />}
      {tarjetas.length > 0 && (
        <ul className={`grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 ${destacar ? "mt-16 border-t border-line pt-14 md:mt-20 md:pt-16" : ""}`}>
          {tarjetas.map((a) => (
            <Tarjeta key={a.slug} a={a} Titulo={encabezado} />
          ))}
        </ul>
      )}
    </>
  );
}
