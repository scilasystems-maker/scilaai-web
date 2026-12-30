"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { TextoChat } from "@/components/chat/TextoChat";
import { Icono } from "@/components/ui/Icono";
import { MarcaLogo } from "@/components/ui/Logo";
import { EMPRESA } from "@/lib/empresa";
import { enlaceWhatsApp } from "@/lib/sitio";

// Botones flotantes de toda la web: WhatsApp (escribe a Hermes al 641 42 97 38)
// y el chat de Scila (asistente de IA de la web, /api/chat). Cualquier botón
// de la web puede abrir el chat con una pregunta ya escrita:
//   window.dispatchEvent(new CustomEvent("scila:chat", { detail: { pregunta } }))
// (ver BotonPreguntar). La conversación vive en memoria: no se guarda nada en
// el navegador y se pierde al recargar.

type Mensaje = { id: string; rol: "usuario" | "asistente"; texto: string };

const SALUDO: Mensaje = {
  id: "saludo",
  rol: "asistente",
  texto:
    "Hola, soy Scila, la asistente de IA de Scila AI. Cuéntame a qué se dedica tu negocio o pregúntame lo que quieras: precios, planes, cómo trabajamos…",
};

const SUGERENCIAS = [
  "¿Cuánto cuesta Hermes?",
  "¿Qué haría un agente en mi negocio?",
  "Quiero salir en Google",
  "Quiero hablar con una persona",
];

const nuevoId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function Flotantes() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([SALUDO]);
  const [texto, setTexto] = useState("");
  const [esperando, setEsperando] = useState(false);
  const conversacion = useRef<string>("");
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const corte = useRef<AbortController | null>(null);
  const pila = useRef<HTMLDivElement>(null);
  const abiertoRef = useRef(false);
  const recolocar = useRef<() => void>(() => {});

  // Al llegar a la franja legal del pie (#pie-legal), los botones suben lo que haga falta
  // para no taparla (antes «Pregúntale a Scila» tapaba «Privacy (English)»). Solo se
  // escucha el scroll mientras esa franja se ve.
  useEffect(() => {
    abiertoRef.current = abierto;
    recolocar.current(); // con el chat abierto no suben (taparían el panel)
  }, [abierto]);
  useEffect(() => {
    const legal = document.getElementById("pie-legal");
    const el = pila.current;
    if (!legal || !el) return;
    let escuchando = false;
    let marco = 0;
    const colocar = () => {
      marco = 0;
      const solape = abiertoRef.current ? 0 : Math.max(0, window.innerHeight - legal.getBoundingClientRect().top);
      el.style.transform = solape ? `translateY(${-Math.round(solape)}px)` : "";
    };
    const alMover = () => {
      if (!marco) marco = requestAnimationFrame(colocar);
    };
    recolocar.current = colocar;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !escuchando) {
        escuchando = true;
        window.addEventListener("scroll", alMover, { passive: true });
        window.addEventListener("resize", alMover);
      } else if (!e.isIntersecting && escuchando) {
        escuchando = false;
        window.removeEventListener("scroll", alMover);
        window.removeEventListener("resize", alMover);
      }
      colocar();
    });
    io.observe(legal);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      if (marco) cancelAnimationFrame(marco);
      recolocar.current = () => {};
    };
  }, []);
  const titulo = useId();

  const enviar = useCallback(
    async (pregunta: string) => {
      const limpia = pregunta.trim().slice(0, 800);
      if (!limpia || esperando) return;
      if (!conversacion.current) conversacion.current = nuevoId();
      const usuario: Mensaje = { id: nuevoId(), rol: "usuario", texto: limpia };
      const respuesta: Mensaje = { id: nuevoId(), rol: "asistente", texto: "" };
      const historial = [...mensajes, usuario];
      setMensajes([...historial, respuesta]);
      setTexto("");
      setEsperando(true);

      const ponerTexto = (t: string) =>
        setMensajes((m) => m.map((x) => (x.id === respuesta.id ? { ...x, texto: t } : x)));

      corte.current = new AbortController();
      try {
        const r = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: corte.current.signal,
          body: JSON.stringify({
            conversacion: conversacion.current,
            pagina: window.location.pathname,
            mensajes: historial.filter((m) => m.id !== "saludo").map(({ rol, texto }) => ({ rol, texto })),
          }),
        });
        if (!r.body) throw new Error("Sin respuesta");
        const lector = r.body.pipeThrough(new TextDecoderStream()).getReader();
        let acumulado = "";
        for (;;) {
          const { value, done } = await lector.read();
          if (done) break;
          acumulado += value;
          ponerTexto(acumulado);
        }
        if (!acumulado.trim()) throw new Error("Respuesta vacía");
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        ponerTexto(
          `No he podido contestarte ahora mismo. Escríbenos por WhatsApp al ${EMPRESA.telefono} y te contesta Hermes, o usa el [formulario de contacto](/contacto).`,
        );
      } finally {
        setEsperando(false);
      }
    },
    [esperando, mensajes],
  );

  // Abrir desde cualquier botón de la web (con pregunta o sin ella)
  useEffect(() => {
    function alPedir(e: Event) {
      const pregunta = (e as CustomEvent<{ pregunta?: string }>).detail?.pregunta;
      setAbierto(true);
      if (pregunta) setTimeout(() => enviar(pregunta), 60);
    }
    window.addEventListener("scila:chat", alPedir);
    return () => window.removeEventListener("scila:chat", alPedir);
  }, [enviar]);

  useEffect(() => {
    if (abierto) campo.current?.focus({ preventScroll: true });
  }, [abierto]);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes]);

  useEffect(() => () => corte.current?.abort(), []);

  // En las páginas de contacto el formulario manda: solo WhatsApp
  const soloWhatsApp = ruta === "/contacto";

  return (
    <>
      {abierto && (
        <section
          role="dialog"
          aria-labelledby={titulo}
          onKeyDown={(e) => e.key === "Escape" && setAbierto(false)}
          className="aparece fixed inset-0 z-50 flex flex-col bg-bg sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(36rem,calc(100dvh-8rem))] sm:w-[24rem] sm:rounded-[1.5rem] sm:border sm:border-line sm:shadow-[0_30px_80px_-30px_rgb(18_15_42/0.45)]"
        >
          <header className="flex items-center gap-3 border-b border-line px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-soft">
              <MarcaLogo className="h-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={titulo} className="font-semibold leading-tight">Scila</h2>
              <p className="flex items-center gap-1.5 text-[0.8rem] text-muted">
                <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" />
                Asistente de IA de Scila AI
              </p>
            </div>
            <a
              href={enlaceWhatsApp("Hola, Hermes. Vengo del chat de la web.")}
              target="_blank"
              rel="noopener"
              className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface hover:text-ink"
              aria-label="Seguir por WhatsApp con Hermes (se abre en otra pestaña)"
              title="Seguir por WhatsApp"
            >
              <Icono nombre="whatsapp" />
            </a>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="grid h-10 w-10 place-items-center rounded-xl text-muted hover:bg-surface hover:text-ink"
              aria-label="Cerrar el chat"
            >
              <Icono nombre="cerrar" />
            </button>
          </header>

          <div ref={lista} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            {mensajes.map((m) =>
              m.rol === "usuario" ? (
                <div key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-[0.95rem] leading-relaxed text-white dark:text-night">
                  {m.texto}
                </div>
              ) : (
                <div key={m.id} className="max-w-[90%] rounded-2xl rounded-bl-md bg-surface px-3.5 py-2.5 text-[0.95rem] leading-relaxed">
                  {m.texto ? (
                    <TextoChat texto={m.texto} />
                  ) : (
                    <span className="puntos-escribiendo inline-flex gap-1 py-1.5 text-muted" aria-label="Scila está escribiendo">
                      <span />
                      <span />
                      <span />
                    </span>
                  )}
                </div>
              ),
            )}
            {mensajes.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGERENCIAS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => enviar(s)}
                    className="rounded-full border border-line px-3 py-1.5 text-left text-[0.875rem] font-medium hover:border-brand hover:text-brand-ink dark:hover:text-brand-strong"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            onSubmit={(e) => {
              e.preventDefault();
              enviar(texto);
            }}
          >
            <div className="flex items-end gap-2 rounded-2xl border border-line bg-raised p-1.5 pl-3 focus-within:border-brand">
              <label htmlFor="chat-campo" className="sr-only">Tu mensaje para Scila</label>
              <textarea
                id="chat-campo"
                ref={campo}
                rows={1}
                value={texto}
                maxLength={800}
                onChange={(e) => setTexto(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    enviar(texto);
                  }
                }}
                placeholder="Escribe tu pregunta…"
                className="max-h-32 min-h-10 flex-1 resize-none bg-transparent py-2 text-[0.975rem] outline-none placeholder:text-muted"
              />
              <button
                type="submit"
                disabled={!texto.trim() || esperando}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white transition-opacity disabled:opacity-40 dark:text-night"
                aria-label="Enviar"
              >
                <Icono nombre="flecha" />
              </button>
            </div>
            <p className="mt-2 px-1 text-[0.75rem] leading-snug text-muted">
              Scila es una IA y puede equivocarse. No escribas datos personales delicados.{" "}
              <a href="/privacidad" className="underline underline-offset-2">Privacidad</a>
            </p>
          </form>
        </section>
      )}

      <div ref={pila} className={`fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 ${abierto ? "max-sm:hidden" : ""}`}>
        {!abierto && (
          <a
            href={enlaceWhatsApp()}
            target="_blank"
            rel="noopener"
            aria-label={`Escribir por WhatsApp a Hermes, nuestro agente, al ${EMPRESA.telefono} (se abre en otra pestaña)`}
            title="Escribir a Hermes por WhatsApp"
            className="grid h-14 w-14 place-items-center rounded-full bg-wa text-white shadow-[0_12px_30px_-10px_rgb(5_54_27/0.6)] transition-transform hover:scale-105 motion-safe:animate-[pulso_2.4s_ease-out_3]"
          >
            <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 3C9 3 3.4 8.6 3.4 15.6c0 2.4.7 4.7 1.9 6.7L3.3 29l6.9-1.8a12.5 12.5 0 0 0 5.8 1.5h.1c6.9 0 12.6-5.6 12.6-12.6 0-3.4-1.3-6.5-3.7-8.9A12.4 12.4 0 0 0 16 3zm0 23.4c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.1 1.1 1.1-4-.2-.4a10.4 10.4 0 0 1-1.6-5.6C5.5 9.8 10.2 5.1 16 5.1c2.8 0 5.4 1.1 7.4 3.1a10.4 10.4 0 0 1 3.1 7.4c0 5.8-4.7 10.8-10.5 10.8zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.9 1.2 3.5 1 4.1.9.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4z"
              />
            </svg>
          </a>
        )}
        {!soloWhatsApp && (
          <button
            type="button"
            onClick={() => setAbierto(!abierto)}
            aria-expanded={abierto}
            aria-label={abierto ? "Cerrar el chat de Scila" : "Abrir el chat de Scila, la asistente de IA"}
            className="group flex h-14 items-center gap-2.5 rounded-full bg-night pl-2 pr-2 text-night-ink shadow-[0_14px_34px_-12px_rgb(12_10_36/0.7)] ring-1 ring-white/10 transition-transform hover:scale-[1.03] sm:pr-5 dark:bg-raised"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-white">
              {abierto ? <Icono nombre="cerrar" className="h-5 w-5 text-night" /> : <MarcaLogo className="h-6" fija />}
            </span>
            <span className="hidden font-semibold sm:inline">{abierto ? "Cerrar" : "Pregúntale a Scila"}</span>
          </button>
        )}
      </div>
    </>
  );
}
