"use client";

import Link from "next/link";
import { useState } from "react";

export type FichaArticulo = {
  slug: string;
  titulo: string;
  descripcion: string;
  tema: string;
  nombreTema: string;
  fecha: string;
  fechaTexto: string;
  minutos: number;
};

// Con pocos artículos, el filtro por temas sobra
const MINIMO_PARA_FILTRAR = 6;

// Lista del blog: filas con filete, de la más reciente a la más antigua. Todas
// llegan pintadas desde el servidor; el filtro solo esconde las de otros temas
export function ListaArticulos({
  articulos,
  encabezado = "h2",
}: {
  articulos: FichaArticulo[];
  encabezado?: "h2" | "h3";
}) {
  const [tema, setTema] = useState<string | null>(null);
  const temas = [...new Map(articulos.map((a) => [a.tema, a.nombreTema])).entries()];
  const filtrar = articulos.length >= MINIMO_PARA_FILTRAR && temas.length > 1;
  const visibles = tema ? articulos.filter((a) => a.tema === tema) : articulos;
  const Titulo = encabezado;

  return (
    <>
      {filtrar && (
        <div role="group" aria-label="Filtrar por tema" className="mb-8 flex flex-wrap gap-2">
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
      <ul className="divide-y divide-line border-y border-line">
        {visibles.map((a) => (
          <li key={a.slug} className="group relative grid gap-3 py-8 md:grid-cols-[12rem_1fr] md:gap-10">
            <p className="text-sm text-muted">
              <span className="font-medium text-brand-ink dark:text-brand-strong">{a.nombreTema}</span>
              <br />
              <time dateTime={a.fecha}>{a.fechaTexto}</time>
            </p>
            <div>
              <Titulo className="h3">
                <Link
                  href={`/blog/${a.slug}`}
                  className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4"
                >
                  {a.titulo}
                </Link>
              </Titulo>
              <p className="mt-3 max-w-2xl text-muted">{a.descripcion}</p>
              <p className="num mt-3 text-sm text-muted">{a.minutos} min de lectura</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
