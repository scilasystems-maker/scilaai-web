"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type DemoTarjeta = { href: string; titulo: string; texto: string; img: StaticImageData; alt: string };

// Carrusel 3D de «Demos para tocar»: la demo activa al frente y las vecinas
// giradas hacia atrás, como cartas sobre un escenario de noche. Gira solo cada
// pocos segundos hasta que el visitante lo toca (flechas, puntos, arrastrar con
// el dedo o el ratón, teclado ← →) y se para con el ratón encima o fuera de la
// pantalla. Con «reducir movimiento» no gira solo ni se inclina. Sin JavaScript
// se ve igual, quieto, y los enlaces funcionan.
export function Carrusel3D({ demos }: { demos: DemoTarjeta[] }) {
  const n = demos.length;
  const [activa, setActiva] = useState(0);
  const [auto, setAuto] = useState(true);
  const [encima, setEncima] = useState(false);
  const [visible, setVisible] = useState(false);
  const [quieto, setQuieto] = useState(false);
  const [entrada, setEntrada] = useState<"no" | "espera" | "hecha">("no");
  const caja = useRef<HTMLDivElement>(null);
  const inicio = useRef<{ x: number; y: number } | null>(null);
  const arrastrado = useRef(false);

  const ir = useCallback((i: number) => setActiva(((i % n) + n) % n), [n]);
  const mover = useCallback((d: number) => { setAuto(false); setActiva((a) => (((a + d) % n) + n) % n); }, [n]);

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setQuieto(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    // Si aún no se ve, las cartas esperan recogidas para entrar en abanico al llegar.
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && el.getBoundingClientRect().top > innerHeight) setEntrada("espera");
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setEntrada((s) => (s === "espera" ? "hecha" : s));
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || encima || quieto || !visible || n < 2) return;
    const t = setInterval(() => setActiva((a) => (a + 1) % n), 4200);
    return () => clearInterval(t);
  }, [auto, encima, quieto, visible, n]);

  const tecla = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); mover(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); mover(-1); }
  };

  const abajo = (e: PointerEvent) => { inicio.current = { x: e.clientX, y: e.clientY }; arrastrado.current = false; };
  const arriba = (e: PointerEvent) => {
    const s = inicio.current;
    inicio.current = null;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { arrastrado.current = true; mover(dx < 0 ? 1 : -1); }
  };

  // Inclinación de la carta del frente siguiendo al ratón (no en pantallas táctiles).
  const inclinar = (e: PointerEvent<HTMLAnchorElement>) => {
    if (quieto || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
  };
  const enderezar = (e: PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.removeProperty("--ry");
    e.currentTarget.style.removeProperty("--rx");
  };

  const clase = "c3d" + (entrada === "espera" ? " c3d-pre" : "");
  return (
    <div
      ref={caja}
      className={clase}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Demos para tocar"
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={() => setEncima(false)}
      onKeyDown={tecla}
    >
      <div className="c3d-escena" onPointerDown={abajo} onPointerUp={arriba} onPointerCancel={() => (inicio.current = null)}>
        {demos.map((d, i) => {
          let o = i - activa;
          if (o > n / 2) o -= n;
          if (o < -n / 2) o += n;
          const a = Math.abs(o);
          const frente = o === 0;
          return (
            <article
              key={d.href}
              className="c3d-carta"
              data-activa={frente || undefined}
              data-lejos={a >= 2 || undefined}
              aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${n}: ${d.titulo}`}
              aria-hidden={!frente}
              style={{ "--o": o, "--a": a, zIndex: 10 - a } as CSSProperties}
            >
              <a
                href={d.href}
                tabIndex={frente ? 0 : -1}
                draggable={false}
                onPointerMove={frente ? inclinar : undefined}
                onPointerLeave={enderezar}
                onClick={(e) => {
                  if (arrastrado.current) { e.preventDefault(); arrastrado.current = false; return; }
                  if (!frente) { e.preventDefault(); setAuto(false); ir(i); }
                }}
              >
                <span className="c3d-pic">
                  <Image src={d.img} alt={d.alt} sizes="(max-width: 860px) 78vw, 520px" draggable={false} />
                  <span className="demo-tag">Datos de ejemplo</span>
                </span>
                <span className="c3d-tx">
                  <span className="c3d-k">Demo {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
                  <b>{d.titulo}</b>
                  <span className="c3d-p">{d.texto}</span>
                  <span className="c3d-go">Ver la demo</span>
                </span>
              </a>
            </article>
          );
        })}
      </div>

      <div className="c3d-mandos">
        <button type="button" className="c3d-fl" aria-label="Demo anterior" onClick={() => mover(-1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <div className="c3d-puntos">
          {demos.map((d, i) => (
            <button key={d.href} type="button" aria-label={`Ver la demo ${i + 1}: ${d.titulo}`} aria-current={i === activa || undefined} onClick={() => { setAuto(false); ir(i); }} />
          ))}
        </div>
        <button type="button" className="c3d-fl" aria-label="Demo siguiente" onClick={() => mover(1)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <p className="c3d-vivo" aria-live={auto && !encima ? "off" : "polite"}>{`Demo ${activa + 1} de ${n}: ${demos[activa].titulo}`}</p>
    </div>
  );
}
