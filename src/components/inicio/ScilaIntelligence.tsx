"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { abrirChat } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { NocheScila } from "./NocheScila";
import { OrbeScila, type EstadoOrbe } from "./OrbeScila";
import { crearEscena, SECTORES, TRABAJOS, type IdSector, type IdTrabajo } from "./escenarios";

// Scila Intelligence, acto 1 («Habla»): Scila pregunta a qué te dedicas, cómo
// se llama tu negocio y qué quieres quitarte de encima. Al terminar, la noche
// se abre a pantalla completa (NocheScila). Lo que escribe el visitante se
// pinta siempre como texto; si su negocio no está entre los ejemplos, puede
// contárselo al chat.

type Paso = "sector" | "nombre" | "trabajo" | "listo";
type Mensaje = { id: number; de: "scila" | "tu"; texto: string };

const PALABRAS_SECTOR: [IdSector, RegExp][] = [
  ["dental", /cl[ií]nica|dent|fisio|m[eé]dic|veterin|podolog|[oó]ptica|psic[oó]log/i],
  ["pelu", /pelu|barber|est[eé]tica|u[ñn]as|belleza|spa|masaj/i],
  ["restaurante", /restaur|bar\b|cafeter|caf[eé]|pizzer|hamburgues|tasca|taberna|catering|hostel/i],
  ["taller", /taller|mec[aá]nic|coche|moto|neum[aá]tic|chapa|concesionari/i],
  ["tienda", /tienda|comercio|ropa|zapater|boutique|ferreter|librer|floriste|ecommerce|venta/i],
  ["inmo", /inmobil|pisos|casas|alquiler|vivienda/i],
  ["asesoria", /asesor|gestor|despacho|abogad|notar|contab|seguros/i],
];
const PALABRAS_TRABAJO: [IdTrabajo, RegExp][] = [
  ["citas", /cita|reserva|agenda|hueco/i],
  ["llamadas", /llamad|tel[eé]fono|coger/i],
  ["presupuestos", /presupuest|cotiza|precio para/i],
  ["facturas", /factur|albar|papeleo|gasto/i],
  ["resenas", /rese[ñn]|opini|google/i],
  ["atencion", /whats|mensaj|contest|duda|pregunt|atenc|cliente/i],
];

const detectar = <T,>(lista: [T, RegExp][], texto: string) => lista.find(([, r]) => r.test(texto))?.[0] ?? null;

const SALUDO = "Hola, soy Scila. Te enseño cómo trabajaría un agente de IA en un negocio como el tuyo. Para empezar: ¿a qué te dedicas?";

export function ScilaIntelligence() {
  const [paso, setPaso] = useState<Paso>("sector");
  const [mensajes, setMensajes] = useState<Mensaje[]>([{ id: 0, de: "scila", texto: SALUDO }]);
  const [sector, setSector] = useState<IdSector>("dental");
  const [nombre, setNombre] = useState("");
  const [trabajo, setTrabajo] = useState<IdTrabajo>("citas");
  const [texto, setTexto] = useState("");
  const [orbe, setOrbe] = useState<EstadoOrbe>("escucha");
  const [escribiendo, setEscribiendo] = useState(false);
  const [noSe, setNoSe] = useState("");
  const [abierta, setAbierta] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const contador = useRef(1);
  const temporizadores = useRef<number[]>([]);

  useEffect(() => {
    const t = temporizadores.current;
    return () => t.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, escribiendo]);

  const negocio = nombre.trim() || SECTORES[sector].nombre;
  const escena = useMemo(() => crearEscena(sector, trabajo, nombre), [sector, trabajo, nombre]);

  const decir = useCallback((de: Mensaje["de"], t: string) => {
    setMensajes((m) => [...m, { id: contador.current++, de, texto: t }]);
  }, []);

  // Scila «escribe» un momento antes de contestar
  const scilaDice = useCallback(
    (t: string, despues?: () => void) => {
      setEscribiendo(true);
      setOrbe("piensa");
      const a = window.setTimeout(() => {
        setEscribiendo(false);
        setOrbe("habla");
        decir("scila", t);
        despues?.();
        const b = window.setTimeout(() => setOrbe("escucha"), 1200);
        temporizadores.current.push(b);
      }, 750);
      temporizadores.current.push(a);
    },
    [decir],
  );

  function elegirSector(id: IdSector, dicho?: string) {
    setSector(id);
    setNoSe("");
    decir("tu", dicho || SECTORES[id].etiqueta);
    scilaDice(`¡Muy bien! ¿Cómo se llama tu negocio? Si prefieres, uso «${SECTORES[id].nombre}» de ejemplo.`, () => setPaso("nombre"));
  }

  function elegirNombre(n: string) {
    const limpio = n.trim().slice(0, 40);
    setNombre(limpio);
    decir("tu", limpio || `Usa «${SECTORES[sector].nombre}»`);
    scilaDice(`Encantada${limpio ? `, ${limpio}` : ""}. ¿Qué te gustaría quitarte de encima?`, () => setPaso("trabajo"));
  }

  function elegirTrabajo(t: IdTrabajo, dicho?: string) {
    setTrabajo(t);
    decir("tu", dicho || TRABAJOS[t].etiqueta);
    const n = nombre.trim() || SECTORES[sector].nombre;
    scilaDice(`Perfecto. Te enseño una noche cualquiera en ${n}: voy a ${TRABAJOS[t].verbo} mientras tú duermes. Pulsa y mira.`, () => setPaso("listo"));
  }

  function enviarTexto(e: React.FormEvent) {
    e.preventDefault();
    const t = texto.trim().slice(0, 120);
    if (!t || escribiendo) return;
    setTexto("");
    if (paso === "sector") {
      const s = detectar(PALABRAS_SECTOR, t);
      if (s) elegirSector(s, t);
      else {
        decir("tu", t);
        setNoSe(t);
        scilaDice("Todavía no tengo una escena para ese negocio, pero te lo enseño con el más parecido. ¿Cuál se acerca más? O cuéntamelo en el chat y te digo qué haría un agente.");
      }
    } else if (paso === "nombre") elegirNombre(t);
    else if (paso === "trabajo") {
      const j = detectar(PALABRAS_TRABAJO, t);
      if (j) elegirTrabajo(j, t);
      else {
        decir("tu", t);
        scilaDice("Eso me lo cuentas mejor en el chat. Para la demostración, elige el trabajo que más se parezca.");
      }
    }
  }

  function empezarDeNuevo() {
    setPaso("sector");
    setNombre("");
    setNoSe("");
    setMensajes([{ id: contador.current++, de: "scila", texto: SALUDO }]);
  }

  const cerrar = useCallback(() => setAbierta(false), []);
  const otroTrabajo = useCallback(() => {
    setAbierta(false);
    setPaso("trabajo");
    setMensajes((m) => [...m, { id: contador.current++, de: "scila", texto: "¿Qué otro trabajo quieres ver?" }]);
  }, []);

  return (
    <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
      <div>
        <OrbeScila tam={104} estado={orbe} className="mb-10 ml-6" />
        <p className="text-sm font-semibold text-[#b9a8ff]">Scila Intelligence</p>
        <h2 className="h2 mt-3">Míralo trabajar en un negocio como el tuyo.</h2>
        <p className="mt-5 max-w-xl text-[1.15rem] leading-relaxed text-night-muted">
          Cuéntale a Scila a qué te dedicas y qué te quita tiempo. Te enseña, a pantalla completa, una noche en tu negocio:
        </p>
        <ol className="mt-6 grid gap-3">
          {[
            ["La noche", "Llega un mensaje, Scila piensa, contesta y lo apunta."],
            ["La escala", "No era solo un cliente: era tu noche entera."],
            ["Tu mañana", "El resumen y cuántas horas recuperarías con tus números."],
          ].map(([t, x], i) => (
            <li key={t} className="flex gap-3">
              <span className="num mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold">{i + 2}</span>
              <span><b className="font-semibold">{t}.</b> <span className="text-night-muted">{x}</span></span>
            </li>
          ))}
        </ol>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] bg-night-2 ring-1 ring-night-line">
        <div className="flex items-center gap-3 border-b border-night-line px-5 py-3.5">
          <OrbeScila tam={34} estado={orbe} />
          <div className="leading-tight">
            <p className="font-semibold">Scila</p>
            <p className="text-[0.8rem] text-night-muted">{escribiendo ? "escribiendo…" : "Asistente de demostración"}</p>
          </div>
          <span className="ml-auto shrink-0 whitespace-nowrap text-[0.75rem] text-night-muted">Datos de ejemplo</span>
        </div>

        <div ref={lista} className="sin-barra h-[19rem] space-y-3 overflow-y-auto px-5 py-5" aria-live="polite">
          {mensajes.map((m) => (
            <p
              key={m.id}
              className={`aparece w-fit max-w-[88%] rounded-2xl px-4 py-2.5 leading-snug ${
                m.de === "scila" ? "rounded-bl-md bg-white/8" : "ml-auto rounded-br-md bg-brand text-white"
              }`}
            >
              {m.texto}
            </p>
          ))}
          {escribiendo && (
            <p className="w-fit rounded-2xl rounded-bl-md bg-white/8 px-4 py-3" aria-label="Scila está escribiendo">
              <span className="puntos-escribiendo inline-flex gap-1 text-night-muted"><span /><span /><span /></span>
            </p>
          )}
        </div>

        <div className="border-t border-night-line px-5 py-4">
          {paso === "sector" && (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(SECTORES) as IdSector[]).map((id) => (
                <Chip key={id} onClick={() => elegirSector(id)} desactivado={escribiendo}>{SECTORES[id].etiqueta}</Chip>
              ))}
              {noSe && (
                <button type="button" onClick={() => abrirChat(noSe)} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[0.95rem] font-semibold text-[#c8bbff] underline underline-offset-4">
                  <Icono nombre="chat" className="h-4 w-4" />
                  Contárselo en el chat
                </button>
              )}
            </div>
          )}
          {paso === "nombre" && (
            <div className="flex flex-wrap gap-2">
              <Chip onClick={() => elegirNombre("")} desactivado={escribiendo}>Usa «{SECTORES[sector].nombre}»</Chip>
            </div>
          )}
          {paso === "trabajo" && (
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TRABAJOS) as IdTrabajo[]).map((id) => (
                <Chip key={id} onClick={() => elegirTrabajo(id)} desactivado={escribiendo}>{TRABAJOS[id].etiqueta}</Chip>
              ))}
            </div>
          )}
          {paso === "listo" && (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setAbierta(true)} className="boton boton-claro">
                <Icono nombre="luna" />
                Ver la noche de {negocio.length > 24 ? "tu negocio" : negocio}
              </button>
              <button type="button" onClick={empezarDeNuevo} className="text-sm font-medium text-night-muted underline underline-offset-4 hover:text-night-ink">
                Empezar de nuevo
              </button>
            </div>
          )}

          {paso !== "listo" && (
            <form onSubmit={enviarTexto} className="mt-3 flex items-center gap-2 rounded-2xl bg-white/6 p-1.5 pl-4 ring-1 ring-night-line focus-within:ring-[#8f73ff]">
              <label htmlFor="scila-texto" className="sr-only">Tu respuesta para Scila</label>
              <input
                id="scila-texto"
                value={texto}
                maxLength={120}
                autoComplete="off"
                onChange={(e) => setTexto(e.target.value)}
                placeholder={paso === "sector" ? "Por ejemplo: tengo un taller en Lorca" : paso === "nombre" ? "El nombre de tu negocio" : "O escríbelo con tus palabras"}
                className="h-10 flex-1 bg-transparent text-night-ink outline-none placeholder:text-night-muted/70"
              />
              <button type="submit" disabled={!texto.trim() || escribiendo} className="grid h-10 w-10 place-items-center rounded-xl bg-white text-night transition-opacity disabled:opacity-40" aria-label="Enviar">
                <Icono nombre="flecha" />
              </button>
            </form>
          )}
        </div>
      </div>

      {abierta && (
        <NocheScila
          escena={escena}
          negocio={negocio}
          trabajo={trabajo}
          etiquetaTrabajo={TRABAJOS[trabajo].etiqueta}
          alCerrar={cerrar}
          alOtroTrabajo={otroTrabajo}
        />
      )}
    </div>
  );
}

function Chip({ onClick, desactivado, children }: { onClick: () => void; desactivado?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactivado}
      className="rounded-full bg-white/8 px-3.5 py-2 text-[0.95rem] font-medium ring-1 ring-white/12 transition-colors hover:bg-white/15 disabled:opacity-50"
    >
      {children}
    </button>
  );
}
