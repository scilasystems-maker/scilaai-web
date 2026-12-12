"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

// Palabra con su explicación en una ventanita (sustituye al «diccionario» al
// final de la página: la explicación aparece donde hace falta).
export function Termino({ palabra, definicion }: { palabra: string; definicion: string }) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();
  const caja = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", esc);
    };
  }, [abierto]);

  return (
    <span ref={caja} className="relative inline">
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto(!abierto)}
        className="cursor-help underline decoration-dotted decoration-[1.5px] underline-offset-[0.22em] hover:decoration-solid"
      >
        {palabra}
      </button>
      {abierto && (
        <span
          id={id}
          role="note"
          className="aparece absolute left-0 top-[calc(100%+0.4rem)] z-30 block w-[min(18rem,80vw)] rounded-xl bg-night p-3.5 text-left text-[0.875rem] font-normal leading-snug text-night-ink shadow-[0_18px_40px_-16px_rgb(0_0_0/0.5)]"
        >
          {definicion}
        </span>
      )}
    </span>
  );
}

// Envuelve en un texto las palabras del glosario que aparezcan en él
export function ConGlosario({ texto, glosario }: { texto: string; glosario: Record<string, string> }) {
  const claves = Object.keys(glosario).sort((a, b) => b.length - a.length);
  if (claves.length === 0) return <>{texto}</>;
  const patron = new RegExp(`(${claves.map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "i");
  const partes: ReactNode[] = [];
  let resto = texto;
  let i = 0;
  // Solo la primera aparición de cada término en el texto
  const usados = new Set<string>();
  while (resto) {
    const m = resto.match(patron);
    if (!m || m.index === undefined) {
      partes.push(resto);
      break;
    }
    const clave = claves.find((c) => c.toLowerCase() === m[0].toLowerCase()) ?? m[0];
    partes.push(resto.slice(0, m.index));
    if (usados.has(clave)) partes.push(m[0]);
    else {
      usados.add(clave);
      partes.push(<Termino key={i++} palabra={m[0]} definicion={glosario[clave]} />);
    }
    resto = resto.slice(m.index + m[0].length);
  }
  return <>{partes}</>;
}
