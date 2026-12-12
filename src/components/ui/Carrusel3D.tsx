"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Icono } from "@/components/ui/Icono";

// Carrusel en 3D: la tarjeta activa de frente y las de los lados giradas y
// más atrás. Pasa solo cada «intervalo» (se para al pasar el ratón, al
// tocarlo, fuera de pantalla y con «reducir movimiento»); se mueve con las
// flechas, los nombres de abajo, arrastrando o con las teclas. La tarjeta de
// delante lleva a su página; las de los lados se ponen delante. Los nombres
// son pestañas y «detalle» es su panel (todo queda en la página para Google).
// Estilos .carrusel-* en globals.css.

export type ItemCarrusel = {
  id: string;
  etiqueta: string;
  cara: ReactNode;
  detalle?: ReactNode;
  href?: string;
};

export function Carrusel3D({
  items,
  etiqueta,
  inicial = 0,
  intervalo = 2500,
  forma = "apaisada",
  className = "",
}: {
  items: ItemCarrusel[];
  etiqueta: string;
  inicial?: number;
  intervalo?: number;
  forma?: "apaisada" | "vertical";
  className?: string;
}) {
  const n = items.length;
  const base = useId();
  const router = useRouter();
  const raiz = useRef<HTMLDivElement>(null);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const arrastre = useRef<{ x: number; movido: boolean } | null>(null);
  const [activo, setActivo] = useState(inicial);
  const [auto, setAuto] = useState(true); // deja de pasar solo en cuanto el visitante lo mueve
  const [encima, setEncima] = useState(false);
  const [visible, setVisible] = useState(false);
  const [quieto, setQuieto] = useState(false); // «reducir movimiento»

  const ir = useCallback(
    (i: number, manual = true) => {
      setActivo(((i % n) + n) % n);
      if (manual) setAuto(false);
    },
    [n],
  );

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const al = () => setQuieto(m.matches);
    al();
    m.addEventListener("change", al);
    const el = raiz.current;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    if (el) io.observe(el);
    return () => {
      m.removeEventListener("change", al);
      io.disconnect();
    };
  }, []);

  // En el móvil los nombres van en una fila que se desliza: la activa, a la vista
  useEffect(() => {
    const b = pestanas.current[activo];
    const fila = b?.parentElement;
    if (!b || !fila || fila.scrollWidth <= fila.clientWidth) return;
    fila.scrollTo({ left: b.offsetLeft - (fila.clientWidth - b.offsetWidth) / 2, behavior: quieto ? "auto" : "smooth" });
  }, [activo, quieto]);

  const corre = auto && visible && !quieto;
  useEffect(() => {
    if (!corre || encima) return;
    const t = setTimeout(() => setActivo((a) => (a + 1) % n), intervalo);
    return () => clearTimeout(t);
  }, [activo, corre, encima, intervalo, n]);

  // Posición de cada tarjeta respecto a la activa: -2 … 2 (las de más allá, ocultas)
  const desfase = (i: number) => {
    let d = i - activo;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const mover = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (e.key === "Home" || e.key === "End" || mover) {
      e.preventDefault();
      const i = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (activo + mover + n) % n;
      ir(i);
      pestanas.current[i]?.focus();
    }
  };

  const bajar = (e: PointerEvent<HTMLDivElement>) => {
    arrastre.current = { x: e.clientX, movido: false };
  };
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const a = arrastre.current;
    if (a && Math.abs(e.clientX - a.x) > 8) a.movido = true;
  };
  const soltar = (e: PointerEvent<HTMLDivElement>) => {
    const a = arrastre.current;
    if (!a) return;
    const dx = e.clientX - a.x;
    if (Math.abs(dx) > 40) ir(activo + (dx < 0 ? 1 : -1));
  };
  const pulsar = (i: number, href?: string) => {
    if (arrastre.current?.movido) return;
    if (i !== activo) ir(i);
    else if (href) router.push(href);
  };

  return (
    <div
      ref={raiz}
      className={`carrusel ${className}`}
      data-forma={forma}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
    >
      <div className="carrusel-escena">
        <div
          className="carrusel-pista"
          onPointerDown={bajar}
          onPointerMove={mover}
          onPointerUp={soltar}
          onPointerCancel={() => (arrastre.current = null)}
        >
          {items.map((it, i) => {
            const d = desfase(i);
            const lado = Math.sign(d);
            const lejos = Math.abs(d) >= 2;
            const x = lejos ? lado * 1.4 : d; // las lejanas, un poco más allá y ocultas
            const z = Math.min(Math.abs(d), 2);
            const r = d === 0 ? 0 : -lado;
            return (
              <div
                key={it.id}
                aria-hidden="true"
                className="carrusel-tarjeta"
                data-activa={d === 0 || undefined}
                data-lejos={lejos || undefined}
                style={{
                  transform: `translateX(calc(-50% + ${x} * var(--paso))) translateZ(calc(${-z} * var(--fondo))) rotateY(calc(${r} * var(--giro)))`,
                  zIndex: 10 - Math.abs(d),
                }}
                onClick={() => pulsar(i, it.href)}
              >
                {it.cara}
              </div>
            );
          })}
        </div>
        <button type="button" className="carrusel-flecha" data-lado="antes" onClick={() => ir(activo - 1)} aria-label="Anterior">
          <Icono nombre="chevron-derecha" className="h-5 w-5 rotate-180" />
        </button>
        <button type="button" className="carrusel-flecha" data-lado="despues" onClick={() => ir(activo + 1)} aria-label="Siguiente">
          <Icono nombre="chevron-derecha" className="h-5 w-5" />
        </button>
      </div>

      <div role="tablist" aria-label={etiqueta} className="carrusel-nombres" onKeyDown={teclas}>
        {items.map((it, i) => (
          <button
            key={it.id}
            ref={(b) => {
              pestanas.current[i] = b;
            }}
            type="button"
            role="tab"
            id={`${base}-p-${it.id}`}
            aria-selected={i === activo}
            aria-controls={it.detalle ? `${base}-d-${it.id}` : undefined}
            tabIndex={i === activo ? 0 : -1}
            onClick={() => ir(i)}
          >
            {it.etiqueta}
            {i === activo && corre && (
              <span
                key={activo}
                className="carrusel-tiempo"
                aria-hidden="true"
                style={{ animationDuration: `${intervalo}ms`, animationPlayState: encima ? "paused" : "running" }}
              />
            )}
          </button>
        ))}
      </div>

      {items.some((it) => it.detalle) &&
        items.map((it, i) => (
          <div
            key={it.id}
            role="tabpanel"
            id={`${base}-d-${it.id}`}
            aria-labelledby={`${base}-p-${it.id}`}
            hidden={i !== activo}
            className="carrusel-detalle aparece"
          >
            {it.detalle}
          </div>
        ))}
    </div>
  );
}
