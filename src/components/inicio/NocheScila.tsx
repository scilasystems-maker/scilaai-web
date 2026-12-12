"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icono } from "@/components/ui/Icono";
import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { entero } from "@/lib/formato";
import { OrbeScila, type EstadoOrbe } from "./OrbeScila";
import { POPS_NOCHE, type Escena, type IdTrabajo } from "./escenarios";

// La demostración a pantalla completa, en tres actos tras la conversación:
//   2 · La noche: lo que llega, Scila piensa, contesta y lo apunta. Lo que se
//       mueve entre el móvil, Scila y la hoja viaja como «paquetes» (sin líneas).
//   3 · La escala: «No era solo Lucía. Era tu noche entera.» Avisos alrededor
//       de Scila, el reloj de la noche y los contadores.
//   4 · Tu mañana: el resumen, la nota y la cuenta con tus números.
// Todo es de ejemplo y va marcado. Escape o la × la cierran.

type Acto = 2 | 3 | 4;
type Foco = "todo" | "izq" | "der";

const ACTOS = ["Habla", "La noche", "La escala", "Tu mañana"];

export function NocheScila({
  escena,
  negocio,
  trabajo,
  etiquetaTrabajo,
  alCerrar,
  alOtroTrabajo,
}: {
  escena: Escena;
  negocio: string;
  trabajo: IdTrabajo;
  etiquetaTrabajo: string;
  alCerrar: () => void;
  alOtroTrabajo: () => void;
}) {
  const [acto, setActo] = useState<Acto>(2);
  const [vuelta, setVuelta] = useState(0);
  const capa = useRef<HTMLDivElement>(null);
  const cerrar = useRef<HTMLButtonElement>(null);
  const reducido = useRef(false);

  useEffect(() => {
    reducido.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    cerrar.current?.focus();
    const previo = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && alCerrar();
    document.addEventListener("keydown", esc);
    return () => {
      document.documentElement.style.overflow = previo;
      document.removeEventListener("keydown", esc);
    };
  }, [alCerrar]);

  // Un paquete que vuela de un sitio a otro de la pantalla
  const lanzar = useCallback((desde: HTMLElement | null, hasta: HTMLElement | null, texto: string, icono: string) => {
    const c = capa.current;
    if (!c || !desde || !hasta || reducido.current) return;
    const base = c.getBoundingClientRect();
    const a = desde.getBoundingClientRect();
    const b = hasta.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "paquete";
    el.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:${icono === "ok" ? "#0b7a55" : "#5a16e8"}"></span>`;
    el.append(texto);
    c.appendChild(el);
    const w = el.offsetWidth / 2;
    const h = el.offsetHeight / 2;
    const x1 = a.left + a.width / 2 - base.left - w;
    const y1 = a.top + a.height / 2 - base.top - h;
    const x2 = b.left + b.width / 2 - base.left - w;
    const y2 = b.top + b.height / 2 - base.top - h;
    const anim = el.animate(
      [
        { transform: `translate(${x1}px,${y1}px) scale(.6)`, opacity: 0 },
        { transform: `translate(${x1 + (x2 - x1) * 0.15}px,${y1 + (y2 - y1) * 0.15 - 30}px) scale(1)`, opacity: 1, offset: 0.2 },
        { transform: `translate(${x2}px,${y2}px) scale(.7)`, opacity: 0.9, offset: 0.9 },
        { transform: `translate(${x2}px,${y2}px) scale(.4)`, opacity: 0 },
      ],
      { duration: 1100, easing: "cubic-bezier(.23,1,.32,1)" },
    );
    anim.onfinish = () => el.remove();
  }, []);

  const repetir = () => {
    setActo(2);
    setVuelta((v) => v + 1);
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={`Demostración de Scila en ${negocio}`} className="fixed inset-0 z-[70] overflow-hidden text-night-ink">
      {/* Cielo: noche que amanece en el acto 4 */}
      <div aria-hidden="true" className="absolute inset-0 bg-[#07061a]">
        <div className="absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-[#5a16e8] opacity-25 blur-[140px]" />
        <div className="absolute -bottom-48 right-0 h-[30rem] w-[30rem] rounded-full bg-[#1a10d6] opacity-30 blur-[140px]" />
      </div>
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-[linear-gradient(180deg,#fff7ef_0%,#ffffff_45%,#f6f5fb_100%)] transition-opacity duration-[1600ms] ${acto === 4 ? "opacity-100" : "opacity-0"}`}
      />

      <header className={`relative z-40 flex h-16 items-center gap-3 px-4 sm:px-8 ${acto === 4 ? "text-ink" : ""}`}>
        <ol className="flex flex-1 items-center gap-1 overflow-x-auto text-sm sin-barra" aria-label="Partes de la demostración">
          {ACTOS.map((a, i) => {
            const n = i + 1;
            const actual = n === acto;
            return (
              <li
                key={a}
                aria-current={actual ? "step" : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 ${actual ? (acto === 4 ? "bg-ink/8 font-semibold" : "bg-white/12 font-semibold") : "opacity-55"}`}
              >
                <span className="num grid h-5 w-5 place-items-center rounded-full border border-current text-[0.7rem]">{n}</span>
                <span className={actual ? "" : "max-sm:hidden"}>{a}</span>
              </li>
            );
          })}
        </ol>
        {acto < 4 && (
          <button type="button" onClick={() => setActo(4)} className={`rounded-full px-3 py-2 text-sm font-semibold ${acto === 4 ? "" : "ring-1 ring-white/25 hover:bg-white/10"}`}>
            Saltar<span className="max-sm:hidden"> al resumen</span>
          </button>
        )}
        <button
          ref={cerrar}
          type="button"
          onClick={alCerrar}
          aria-label="Salir de la demostración"
          className={`grid h-11 w-11 place-items-center rounded-full ${acto === 4 ? "ring-1 ring-line hover:bg-surface" : "ring-1 ring-white/25 hover:bg-white/10"}`}
        >
          <Icono nombre="cerrar" />
        </button>
      </header>

      <div ref={capa} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30" />

      <main className="relative z-20 h-[calc(100dvh-4rem)] overflow-y-auto">
        {acto === 2 && <ActoNoche key={`n${vuelta}`} escena={escena} negocio={negocio} lanzar={lanzar} reducido={reducido} alTerminar={() => setActo(3)} />}
        {acto === 3 && <ActoEscala key={`e${vuelta}`} escena={escena} reducido={reducido} alTerminar={() => setActo(4)} />}
        {acto === 4 && (
          <ActoManana
            escena={escena}
            negocio={negocio}
            trabajo={trabajo}
            etiquetaTrabajo={etiquetaTrabajo}
            alRepetir={repetir}
            alOtroTrabajo={alOtroTrabajo}
            alCerrar={alCerrar}
          />
        )}
      </main>
    </div>
  );
}

/* ── Acto 2 · La noche ─────────────────────────────────────────────────── */

function ActoNoche({
  escena,
  negocio,
  lanzar,
  reducido,
  alTerminar,
}: {
  escena: Escena;
  negocio: string;
  lanzar: (a: HTMLElement | null, b: HTMLElement | null, t: string, i: string) => void;
  reducido: React.RefObject<boolean>;
  alTerminar: () => void;
}) {
  const [visibles, setVisibles] = useState(0);
  const [orbe, setOrbe] = useState<EstadoOrbe>("escucha");
  const [piensa, setPiensa] = useState("");
  const [foco, setFoco] = useState<Foco>("todo");
  const [fila, setFila] = useState(false);
  const [sello, setSello] = useState(false);
  const [cap, setCap] = useState("");
  const movil = useRef<HTMLDivElement>(null);
  const centro = useRef<HTMLDivElement>(null);
  const hoja = useRef<HTMLDivElement>(null);
  const terminar = useRef(alTerminar);

  useEffect(() => {
    let vivo = true;
    const espera = (ms: number) => new Promise<void>((r) => setTimeout(r, reducido.current ? Math.min(ms, 80) : ms));
    (async () => {
      await espera(400);
      setCap(escena.caps[0]);
      await espera(1500);
      if (!vivo) return;
      setFoco("izq");
      let n = 0;
      for (let i = 0; i < escena.lineas.length; i++) {
        if (!vivo) return;
        const l = escena.lineas[i];
        if (l.de === "agente") {
          setOrbe("piensa");
          setPiensa(escena.piensa[n++] ?? "");
          await espera(1500);
          if (!vivo) return;
          setPiensa("");
          setOrbe("habla");
          lanzar(centro.current, movil.current, "Respuesta", "ok");
          await espera(550);
          setVisibles(i + 1);
          await espera(1300);
          setOrbe("escucha");
        } else {
          setVisibles(i + 1);
          await espera(800);
          lanzar(movil.current, centro.current, l.de === "entra" ? "Documento" : "Mensaje", "msg");
          await espera(900);
        }
        if (i === 0) setCap(escena.caps[1]);
      }
      if (!vivo) return;
      setFoco("der");
      setCap(escena.caps[2]);
      await espera(900);
      lanzar(centro.current, hoja.current, escena.destino.nueva.celdas.slice(0, 2).join(" · "), "ok");
      await espera(900);
      setFila(true);
      await espera(900);
      setSello(true);
      await espera(1700);
      if (!vivo) return;
      setFoco("todo");
      setCap("Y tú, mientras tanto, durmiendo.");
      await espera(2600);
      if (vivo) terminar.current();
    })();
    return () => {
      vivo = false;
    };
  }, [escena, lanzar, reducido]);

  const camara =
    foco === "izq" ? "lg:[transform:translateX(8%)_scale(1.07)]" : foco === "der" ? "lg:[transform:translateX(-8%)_scale(1.07)]" : "lg:[transform:none]";

  return (
    <div className="flex min-h-full flex-col">
      <p className="mx-auto mt-2 inline-flex items-center gap-2 rounded-full bg-white/8 px-3.5 py-1.5 text-sm ring-1 ring-white/12">
        <Icono nombre="luna" className="h-4 w-4 text-[#f2b66b]" />
        <span className="num">{escena.dia} {escena.hora}</span> · {negocio} está cerrado
      </p>

      <div className="flex flex-1 items-center justify-center overflow-hidden px-4 py-3 lg:py-6">
        <div className={`grid w-full max-w-6xl items-center gap-4 transition-transform duration-[1200ms] ease-[cubic-bezier(.23,1,.32,1)] lg:grid-cols-[1fr_auto_1fr] lg:gap-10 ${camara}`}>
          {/* Lo que llega */}
          <div ref={movil} className="mx-auto w-full max-w-[20rem]">
            <Dispositivo escena={escena} visibles={visibles} />
          </div>

          {/* Scila */}
          <div ref={centro} className="relative mx-auto flex flex-col items-center gap-2 py-2 lg:gap-4">
            <div className={`absolute -top-12 left-1/2 w-max max-w-[16rem] -translate-x-1/2 rounded-full bg-white/10 px-3.5 py-1.5 text-center text-[0.8rem] ring-1 ring-white/15 transition-opacity duration-300 ${piensa ? "opacity-100" : "opacity-0"}`}>
              <span className="puntos-escribiendo mr-2 inline-flex gap-[3px] align-middle text-[#c8bbff]"><span /><span /><span /></span>
              {piensa}
            </div>
            <OrbeScila tam={120} estado={orbe} className="max-lg:[--orbe:64px]" />
            <span className="text-sm font-semibold tracking-wide text-[#c8bbff]">Scila</span>
          </div>

          {/* Dónde lo apunta */}
          <div ref={hoja} className="relative mx-auto w-full max-w-[24rem] rounded-2xl bg-white p-4 text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.8)]">
            <div className="flex items-center justify-between border-b border-[#e7e4f0] pb-2.5">
              <p className="text-sm font-semibold">{escena.destino.titulo}</p>
              <span className="text-[0.8rem] text-[#5b5775]">{escena.destino.meta}</span>
            </div>
            <table className="mt-1 w-full text-[0.85rem]">
              <thead>
                <tr className="text-left text-[#5b5775]">
                  {escena.destino.columnas.map((c) => (
                    <th key={c} className="py-2 pr-2 font-medium">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {escena.destino.filas.map((f, i, todas) => (
                  <tr key={i} className={`border-t border-[#e7e4f0] ${i < todas.length - 1 ? "max-lg:hidden" : ""}`}>
                    {f.map((c, j) => <td key={j} className="py-2 pr-2 last:whitespace-nowrap">{c}</td>)}
                  </tr>
                ))}
                {fila && (
                  <tr className={`aparece border-t border-[#e7e4f0] font-semibold ${escena.destino.nueva.estilo === "aviso" ? "bg-[#fdf0dc]" : "bg-[#efeafe]"}`}>
                    {escena.destino.nueva.celdas.map((c, j) => <td key={j} className="py-2 pr-2 first:pl-1.5 last:whitespace-nowrap">{c}</td>)}
                  </tr>
                )}
              </tbody>
            </table>
            {sello && (
              <span className={`sello absolute -bottom-3 right-4 bg-white ${escena.destino.nueva.estilo === "aviso" ? "text-[#9a4d07]" : "text-[#5a16e8]"}`}>{escena.sello}</span>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 pb-8 text-center" aria-live="polite">
        <p key={cap} className="aparece mx-auto max-w-2xl text-[clamp(1.15rem,2.2vw,1.6rem)] font-semibold leading-snug [font-stretch:88%]">{cap}</p>
        <p className="mt-3 text-[0.8125rem] text-night-muted">Ejemplo con datos inventados</p>
      </div>
    </div>
  );
}

function Dispositivo({ escena, visibles }: { escena: Escena; visibles: number }) {
  const { tipo, titulo, sub } = escena.canal;
  const lineas = escena.lineas.slice(0, visibles);
  return (
    <div className="rounded-[2.1rem] bg-[#0b141a] p-2 shadow-[0_40px_70px_-30px_rgb(0_0_0/0.9)] ring-1 ring-white/10">
      <div className="overflow-hidden rounded-[1.7rem]">
        <div className="flex items-center gap-2.5 bg-[#1f2c34] px-3.5 py-3">
          <span className={`grid h-9 w-9 place-items-center rounded-full ${tipo === "llamada" ? "bg-[#00a884] text-[#0b141a]" : "bg-[#c4b5fd] text-[#1e1350]"}`}>
            <Icono nombre={tipo === "llamada" ? "telefono" : tipo === "bandeja" ? "correo" : "whatsapp"} className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[0.95rem] font-semibold text-white">{titulo}</p>
            <p className="truncate text-[0.75rem] text-[#8696a0]">{sub}</p>
          </div>
        </div>
        {tipo === "llamada" && (
          <div className="flex h-10 items-center justify-center gap-1 bg-[#0b141a]" aria-hidden="true">
            {[8, 16, 24, 12, 28, 18, 10, 22, 30, 14, 9, 20, 26, 12].map((h, i) => (
              <span key={i} className="w-1 rounded-full bg-[#8f73ff] motion-safe:animate-pulse" style={{ height: h, animationDelay: `${i * 70}ms` }} />
            ))}
          </div>
        )}
        <div className="flex h-[11.5rem] flex-col justify-end gap-2 overflow-hidden bg-[#0b141a] px-3 py-4 lg:h-auto lg:min-h-[17rem] text-[0.875rem] leading-snug text-[#e9edef]">
          {lineas.map((l, i) =>
            l.de === "entra" ? (
              <div key={i} className="aparece rounded-lg border border-dashed border-white/20 bg-white/5 px-3 py-2">
                <p className="text-[0.7rem] text-[#8696a0]">Nuevo · {escena.hora}</p>
                {l.texto}
              </div>
            ) : (
              <p
                key={i}
                className={`aparece w-fit max-w-[88%] rounded-lg px-2.5 py-1.5 ${
                  l.de === "cliente" ? "rounded-tl-none bg-[#202c33]" : tipo === "bandeja" ? "ml-auto rounded-tr-none bg-[#3b2a8c]" : "ml-auto rounded-tr-none bg-[#005c4b]"
                }`}
              >
                {l.texto}
              </p>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Acto 3 · La escala ────────────────────────────────────────────────── */

function ActoEscala({ escena, reducido, alTerminar }: { escena: Escena; reducido: React.RefObject<boolean>; alTerminar: () => void }) {
  const [segunda, setSegunda] = useState(false);
  const [t, setT] = useState(0);
  const [avisos, setAvisos] = useState<{ id: number; texto: string; x: number; y: number }[]>([]);
  const terminar = useRef(alTerminar);

  useEffect(() => {
    const dur = reducido.current ? 300 : 7200;
    const inicio = performance.now();
    let raf = 0;
    const paso = (ahora: number) => {
      const p = Math.min(1, (ahora - inicio) / dur);
      setT(p);
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    const dos = setTimeout(() => setSegunda(true), reducido.current ? 0 : 1100);
    let n = 0;
    const pops = reducido.current
      ? 0
      : window.setInterval(() => {
          const ang = Math.random() * Math.PI * 2;
          const id = n++;
          const aviso = {
            id,
            texto: POPS_NOCHE[id % POPS_NOCHE.length],
            x: 50 + Math.cos(ang) * (28 + Math.random() * 12),
            y: 56 + Math.sin(ang) * (20 + Math.random() * 8),
          };
          setAvisos((a) => [...a.slice(-7), aviso]);
        }, 430);
    const fin = setTimeout(() => terminar.current(), dur + (reducido.current ? 200 : 1200));
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(dos);
      clearTimeout(fin);
      if (pops) clearInterval(pops);
    };
  }, [reducido]);

  const suave = t * t * (3 - 2 * t);
  const [hh, mm] = escena.hora.split(":").map(Number);
  let desde = hh * 60 + mm;
  if (desde < 12 * 60) desde += 24 * 60;
  const hasta = 24 * 60 + 7 * 60 + 30;
  const m = Math.round(desde + (hasta - desde) * suave) % (24 * 60);
  const reloj = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  return (
    <div className="relative flex min-h-full flex-col items-center px-4 pb-10 pt-4 text-center">
      <h2 className="titular text-[clamp(2.4rem,6vw,5rem)]">
        <span className="aparece block">{escena.grande}</span>
        <span className={`block text-[#b9a8ff] transition-opacity duration-700 ${segunda ? "opacity-100" : "opacity-0"}`}>Era tu noche entera.</span>
      </h2>

      <div className="relative my-4 h-[clamp(14rem,38vh,22rem)] w-full max-w-4xl">
        <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2">
          <OrbeScila tam={110} estado="piensa" />
        </div>
        {avisos.map((a) => (
          <span
            key={a.id}
            className="aviso-noche rounded-full bg-white/10 px-3 py-1.5 text-[0.8rem] font-medium ring-1 ring-white/15 backdrop-blur"
            style={{ left: `${a.x}%`, top: `${a.y}%` }}
          >
            {a.texto}
          </span>
        ))}
      </div>

      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between text-sm text-night-muted">
          <span className="num text-lg font-semibold text-night-ink">{reloj}</span>
          <span>Simulación de una noche</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#5a16e8,#8f73ff,#f2b66b)]" style={{ width: `${suave * 100}%` }} />
        </div>
      </div>

      <dl className="mt-8 grid w-full max-w-4xl grid-cols-2 gap-6 sm:grid-cols-4">
        {escena.contadores.map(([n, texto]) => (
          <div key={texto}>
            <dd className="num text-[clamp(2.2rem,5vw,3.4rem)] font-semibold leading-none [font-stretch:80%]">{Math.round(n * suave)}</dd>
            <dt className="mt-1.5 text-sm text-night-muted">{texto}</dt>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-[0.8125rem] text-night-muted">Simulación con cifras de ejemplo: no son de clientes reales.</p>
    </div>
  );
}

/* ── Acto 4 · Tu mañana ────────────────────────────────────────────────── */

function recomendar(trabajo: IdTrabajo, conversacionesDia: number) {
  if (trabajo === "llamadas") return { titulo: "Agente de llamadas", detalle: "Se presupuesta según tu negocio y las llamadas que recibes.", href: "/agente-de-llamadas" };
  if (trabajo !== "atencion" && trabajo !== "citas")
    return { titulo: "Agente a medida", detalle: "Se presupuesta según la tarea.", href: "/optimizacion-de-procesos-con-ia" };
  // Una conversación normal tiene unos 5 mensajes (condiciones de Hermes)
  const mensajes = conversacionesDia * 30 * 5;
  const mejor = PLANES_HERMES.map((p) => ({ p, total: p.precioMes + Math.max(0, mensajes - p.mensajes) * HERMES_TARIFAS.mensajeExtra })).reduce((a, b) => (b.total < a.total ? b : a));
  return {
    titulo: `${mejor.p.nombre} · ${mejor.p.precioMes} €/mes`,
    detalle: `Unos ${entero(mensajes)} mensajes al mes. Sin IVA y sin permanencia.`,
    href: "/agente-whatsapp-ia#planes",
  };
}

function ActoManana({
  escena,
  negocio,
  trabajo,
  etiquetaTrabajo,
  alRepetir,
  alOtroTrabajo,
  alCerrar,
}: {
  escena: Escena;
  negocio: string;
  trabajo: IdTrabajo;
  etiquetaTrabajo: string;
  alRepetir: () => void;
  alOtroTrabajo: () => void;
  alCerrar: () => void;
}) {
  const [q, setQ] = useState(15);
  const [min, setMin] = useState(4);
  const [p, setP] = useState(70);
  const horas = Math.round((q * 30 * min * (p / 100)) / 60);
  const rec = recomendar(trabajo, q);
  const contacto = `/contacto?negocio=${encodeURIComponent(negocio)}&trabajo=${encodeURIComponent(etiquetaTrabajo)}`;

  return (
    <div className="contenedor grid gap-10 py-6 text-ink lg:grid-cols-[1.05fr_0.95fr] lg:py-10">
      <div>
        <h2 className="display aparece text-[clamp(3rem,7vw,5.5rem)]">Buenos días.</h2>
        <p className="entrada mt-4">Esto es lo que Scila hizo anoche en {negocio}, mientras tú dormías:</p>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {escena.manana.map(([n, t, d], i) => (
            <li key={t} className="aparece grid grid-cols-[4.5rem_1fr] items-baseline gap-4 py-4" style={{ animationDelay: `${300 + i * 120}ms` }}>
              <span className="num text-[2.4rem] font-semibold leading-none text-brand [font-stretch:80%]">{n}</span>
              <span>
                <span className="block font-semibold">{t}</span>
                <span className="block text-muted">{d}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="aparece mt-8 max-w-md -rotate-1 rounded-2xl bg-[#ece6ff] p-5 text-[#1e1350] shadow-[0_20px_40px_-24px_rgb(18_15_42/0.5)]" style={{ animationDelay: "800ms" }}>
          <p className="text-[0.75rem] font-semibold text-[#5a16e8]">Te lo dejé anoche · Scila</p>
          <p className="mt-1.5 leading-snug">{escena.nota}</p>
        </div>
        <p className="ejemplo mt-6">Ejemplo con datos simulados. Las cifras de la noche no son de clientes reales.</p>
      </div>

      <div className="aparece self-start rounded-[1.5rem] border border-line bg-raised p-6 shadow-[0_30px_60px_-40px_rgb(18_15_42/0.5)] md:p-8" style={{ animationDelay: "500ms" }}>
        <h3 className="h3">Con tus números</h3>
        <Barra id="q" etiqueta="Conversaciones y llamadas al día" valor={q} min={5} max={150} paso={1} texto={`${q}`} alCambiar={setQ} />
        <Barra id="m" etiqueta="Minutos que te lleva cada una" valor={min} min={1} max={15} paso={1} texto={`${min} min`} alCambiar={setMin} />
        <Barra id="p" etiqueta="Las que Scila resuelve sin ti" valor={p} min={30} max={90} paso={5} texto={`${p} %`} alCambiar={setP} />
        <div className="mt-6 flex items-baseline justify-between gap-4 rounded-2xl bg-surface px-5 py-4">
          <span className="font-medium">Horas que recuperas al mes</span>
          <output className="num text-[2.4rem] font-semibold leading-none text-brand [font-stretch:80%]">{horas} h</output>
        </div>
        <p className="mt-4 text-[0.95rem]">
          <span className="text-muted">Te encaja: </span>
          <Link href={rec.href} onClick={alCerrar} className="enlace font-semibold">{rec.titulo}</Link>
          <span className="block text-sm text-muted">{rec.detalle}</span>
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={contacto} onClick={alCerrar} className="boton boton-principal">Quiero mi Scila</Link>
          <button type="button" onClick={alOtroTrabajo} className="boton boton-secundario">Ver otro trabajo</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-muted">
          <button type="button" onClick={alRepetir} className="underline underline-offset-4 hover:text-ink">Repetir la noche</button>
          <button
            type="button"
            onClick={() => {
              alCerrar();
              setTimeout(() => document.getElementById("sectores")?.scrollIntoView({ behavior: "smooth" }), 50);
            }}
            className="underline underline-offset-4 hover:text-ink"
          >
            Seguir viendo la web
          </button>
        </div>
      </div>
    </div>
  );
}

function Barra({
  id,
  etiqueta,
  valor,
  min,
  max,
  paso,
  texto,
  alCambiar,
}: {
  id: string;
  etiqueta: string;
  valor: number;
  min: number;
  max: number;
  paso: number;
  texto: string;
  alCambiar: (v: number) => void;
}) {
  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`barra-${id}`} className="font-medium">{etiqueta}</label>
        <output htmlFor={`barra-${id}`} className="num font-semibold">{texto}</output>
      </div>
      <input
        id={`barra-${id}`}
        type="range"
        min={min}
        max={max}
        step={paso}
        value={valor}
        onChange={(e) => alCambiar(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--c-brand)]"
      />
    </div>
  );
}
