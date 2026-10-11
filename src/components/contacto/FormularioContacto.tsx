"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { useExploraciones } from "@/components/discovery/almacen";
import type { Exploracion } from "@/components/discovery/esquema";
import type { CampoContacto, RespuestaContacto } from "@/lib/contacto/esquema";
import { LIMITES_CONTACTO } from "@/lib/contacto/limites";
import styles from "./Contacto.module.css";

type Valores = { nombre: string; empresa: string; email: string; proceso: string };
type Errores = Partial<Record<CampoContacto, string>>;
type Estado =
  | { fase: "editando" | "enviando" }
  | { fase: "error"; mensaje: string }
  | { fase: "enviado"; nombre: string; email: string };

const VACIO: Valores = { nombre: "", empresa: "", email: "", proceso: "" };
const ORDEN_DE_CAMPOS: CampoContacto[] = ["nombre", "email", "proceso", "privacidad"];

// Las mismas reglas que valida el servidor, para avisar antes de enviar
function validar(valores: Valores, privacidad: boolean): Errores {
  const errores: Errores = {};
  if (valores.nombre.trim().length < 2) errores.nombre = "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valores.email.trim())) {
    errores.email = "Escribe un correo electrónico válido.";
  }
  if (valores.proceso.trim().length < LIMITES_CONTACTO.procesoMinimo) {
    errores.proceso =
      "Cuéntanos un poco más sobre el proceso que quieres automatizar.";
  }
  if (!privacidad) {
    errores.privacidad = "Necesitamos que aceptes la política de privacidad.";
  }
  return errores;
}

function sinError(errores: Errores, campo: CampoContacto): Errores {
  const resto = { ...errores };
  delete resto[campo];
  return resto;
}

// Texto libre que el visitante escribió en Discovery, si lo hay
function textoLibreDe(exploracion: Exploracion | null) {
  return exploracion?.eleccion.tipo === "texto-libre"
    ? exploracion.eleccion.texto
    : null;
}

export function FormularioContacto({
  responsable,
  email,
}: {
  responsable: string;
  email: string;
}) {
  const exploraciones = useExploraciones();
  const ultima = exploraciones.at(-1) ?? null;
  const [quitada, setQuitada] = useState<string | null>(null);
  const adjunta = ultima && quitada !== ultima.fecha ? ultima : null;

  const [valores, setValores] = useState<Valores>(VACIO);
  // Mientras el visitante no lo toque, el proceso se rellena con lo que
  // contó en Discovery con sus palabras
  const [procesoEditado, setProcesoEditado] = useState(false);
  const proceso = procesoEditado ? valores.proceso : (textoLibreDe(ultima) ?? "");
  const [privacidad, setPrivacidad] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [estado, setEstado] = useState<Estado>({ fase: "editando" });
  const abiertoEn = useRef(0);
  const trampa = useRef<HTMLInputElement>(null);
  const formulario = useRef<HTMLFormElement>(null);
  const confirmacion = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    abiertoEn.current = performance.now();
  }, []);

  useEffect(() => {
    if (estado.fase === "enviado") confirmacion.current?.focus();
  }, [estado.fase]);

  function cambiar(campo: keyof Valores, valor: string) {
    if (campo === "proceso") setProcesoEditado(true);
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }));
    if (campo !== "empresa" && errores[campo]) {
      setErrores((anteriores) => sinError(anteriores, campo));
    }
  }

  function enfocarPrimerError(encontrados: Errores) {
    const primero = ORDEN_DE_CAMPOS.find((campo) => encontrados[campo]);
    if (primero) formulario.current?.querySelector<HTMLElement>(`#contacto-${primero}`)?.focus();
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const datos = { ...valores, proceso };
    const encontrados = validar(datos, privacidad);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      enfocarPrimerError(encontrados);
      return;
    }

    setEstado({ fase: "enviando" });
    try {
      const respuesta = await fetch("/api/contacto", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nombre: datos.nombre.trim(),
          empresa: datos.empresa.trim(),
          email: datos.email.trim(),
          proceso: datos.proceso.trim(),
          privacidad: true,
          exploracion: adjunta,
          sitioWeb: trampa.current?.value ?? "",
          segundos: (performance.now() - abiertoEn.current) / 1000,
        }),
      });
      const resultado = (await respuesta.json()) as RespuestaContacto;
      if (resultado.ok) {
        setEstado({ fase: "enviado", nombre: datos.nombre.trim(), email: datos.email.trim() });
        return;
      }
      const delServidor: Errores = {};
      for (const [campo, mensajes] of Object.entries(resultado.campos ?? {})) {
        if (mensajes?.[0]) delServidor[campo as CampoContacto] = mensajes[0];
      }
      setErrores(delServidor);
      setEstado({ fase: "error", mensaje: resultado.error });
    } catch {
      setEstado({
        fase: "error",
        mensaje: `No hemos podido enviar tu mensaje. Comprueba tu conexión e inténtalo de nuevo, o escríbenos a ${email}.`,
      });
    }
  }

  function empezarDeNuevo() {
    setValores(VACIO);
    setProcesoEditado(true);
    setPrivacidad(false);
    setErrores({});
    setEstado({ fase: "editando" });
  }

  if (estado.fase === "enviado") {
    return (
      <div className={styles.confirmacion}>
        <span className={styles.luzConfirmacion} aria-hidden="true" />
        <p className="mt-8 text-xs font-medium tracking-[0.24em] text-gris uppercase">
          Mensaje enviado
        </p>
        <h3
          ref={confirmacion}
          tabIndex={-1}
          className="mt-4 font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.5rem)] leading-tight font-semibold tracking-[-0.025em] text-blanco"
        >
          Gracias, {estado.nombre}.
        </h3>
        <p className="mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-gris">
          Hemos recibido tu mensaje. Estudiaremos tu caso y te responderemos en{" "}
          <span className="text-blanco">{estado.email}</span>.
        </p>
        <button
          type="button"
          onClick={empezarDeNuevo}
          className="mt-8 inline-flex min-h-11 items-center rounded-sm text-[0.9375rem] text-gris underline decoration-gris/45 underline-offset-[0.3em] transition-colors duration-300 hover:text-blanco"
        >
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  const enviando = estado.fase === "enviando";
  // El proceso puede rellenarse solo desde Discovery: su error deja de verse
  // en cuanto el texto ya es válido
  const errorProceso =
    proceso.trim().length >= LIMITES_CONTACTO.procesoMinimo
      ? undefined
      : errores.proceso;

  return (
    <form ref={formulario} noValidate onSubmit={enviar} className="relative grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Campo id="contacto-nombre" etiqueta="Nombre" error={errores.nombre}>
          <input
            id="contacto-nombre"
            name="nombre"
            autoComplete="name"
            maxLength={LIMITES_CONTACTO.nombre}
            value={valores.nombre}
            onChange={(evento) => cambiar("nombre", evento.target.value)}
            {...atributosDeError("contacto-nombre", errores.nombre)}
            className={styles.entrada}
          />
        </Campo>
        <Campo id="contacto-empresa" etiqueta="Empresa" opcional>
          <input
            id="contacto-empresa"
            name="empresa"
            autoComplete="organization"
            maxLength={LIMITES_CONTACTO.empresa}
            value={valores.empresa}
            onChange={(evento) => cambiar("empresa", evento.target.value)}
            className={styles.entrada}
          />
        </Campo>
      </div>

      <Campo id="contacto-email" etiqueta="Correo electrónico" error={errores.email}>
        <input
          id="contacto-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={LIMITES_CONTACTO.email}
          value={valores.email}
          onChange={(evento) => cambiar("email", evento.target.value)}
          {...atributosDeError("contacto-email", errores.email)}
          className={styles.entrada}
        />
      </Campo>

      <Campo
        id="contacto-proceso"
        etiqueta="¿Qué proceso te gustaría automatizar?"
        error={errorProceso}
      >
        <textarea
          id="contacto-proceso"
          name="proceso"
          rows={5}
          maxLength={LIMITES_CONTACTO.proceso}
          value={proceso}
          onChange={(evento) => cambiar("proceso", evento.target.value)}
          {...atributosDeError("contacto-proceso", errorProceso)}
          className={styles.entrada}
        />
      </Campo>

      {adjunta ? (
        <AdjuntoDiscovery
          exploracion={adjunta}
          onQuitar={() => setQuitada(adjunta.fecha)}
        />
      ) : (
        ultima && (
          <button
            type="button"
            onClick={() => setQuitada(null)}
            className="justify-self-start rounded-sm text-sm text-gris underline decoration-gris/45 underline-offset-[0.3em] transition-colors duration-300 hover:text-blanco"
          >
            Volver a adjuntar lo que exploraste en Scila Discovery
          </button>
        )
      )}

      {/* Campo trampa: las personas no lo ven ni llegan a él con el teclado */}
      <div className={styles.trampa} aria-hidden="true">
        <label htmlFor="contacto-sitio-web">Sitio web</label>
        <input
          ref={trampa}
          id="contacto-sitio-web"
          name="sitio_web"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div>
        <div className="flex items-start gap-3">
          <input
            id="contacto-privacidad"
            type="checkbox"
            checked={privacidad}
            onChange={(evento) => {
              setPrivacidad(evento.target.checked);
              if (errores.privacidad) {
                setErrores((anteriores) => sinError(anteriores, "privacidad"));
              }
            }}
            aria-labelledby="contacto-acepto contacto-politica"
            {...atributosDeError("contacto-privacidad", errores.privacidad)}
            className={styles.casilla}
          />
          <p className="text-[0.9375rem] leading-relaxed text-gris">
            <label id="contacto-acepto" htmlFor="contacto-privacidad" className="cursor-pointer">
              He leído y acepto la
            </label>{" "}
            <Link
              id="contacto-politica"
              href="/privacidad"
              target="_blank"
              prefetch={false}
              className="rounded-sm text-blanco underline decoration-violeta underline-offset-[0.25em]"
            >
              Política de privacidad
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </Link>
          </p>
        </div>
        {errores.privacidad && (
          <p id="contacto-privacidad-error" className={styles.error}>
            {errores.privacidad}
          </p>
        )}
      </div>

      {estado.fase === "error" && (
        <p
          role="alert"
          className="rounded-2xl border border-blanco/15 bg-blanco/[0.03] px-5 py-4 text-[0.9375rem] leading-relaxed text-blanco"
        >
          {estado.mensaje}
        </p>
      )}

      <div>
        <Magnetico>
          <button
            type="submit"
            disabled={enviando}
            className="group inline-flex h-12 items-center gap-2 rounded-full bg-blanco pr-5 pl-6 text-[0.9375rem] font-medium text-negro shadow-halo transition-shadow duration-300 hover:shadow-halo-intenso disabled:cursor-wait disabled:opacity-70 sm:h-13 sm:pr-6 sm:pl-7"
          >
            {enviando ? "Enviando…" : "Encontrar mi solución"}
            <Flecha className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </Magnetico>
      </div>

      <InformacionBasica responsable={responsable} email={email} />

      <p className="text-[0.9375rem] text-gris">
        ¿Prefieres escribirnos directamente?{" "}
        <a
          href={`mailto:${email}`}
          className="rounded-sm text-blanco underline decoration-violeta underline-offset-[0.25em]"
        >
          {email}
        </a>
      </p>
    </form>
  );
}

function atributosDeError(id: string, error: string | undefined) {
  return error
    ? { "aria-invalid": true, "aria-describedby": `${id}-error` }
    : { "aria-invalid": false };
}

function Campo({
  id,
  etiqueta,
  opcional = false,
  error,
  children,
}: {
  id: string;
  etiqueta: string;
  opcional?: boolean;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={styles.etiqueta}>
        {etiqueta}
        {opcional && <span className={styles.opcional}>(opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

// Lo explorado en Discovery que se adjuntará al mensaje, con opción de quitarlo
function AdjuntoDiscovery({
  exploracion,
  onQuitar,
}: {
  exploracion: Exploracion;
  onQuitar: () => void;
}) {
  const { mapa, eleccion } = exploracion;
  return (
    <div className={styles.adjunto}>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-[0.2em] text-gris uppercase">
          Se adjuntará lo que exploraste en Scila Discovery
        </p>
        <p className="mt-2 text-[0.9375rem] text-blanco">
          {exploracion.tema.nombre} ·{" "}
          {eleccion.tipo === "texto-libre" ? `«${eleccion.texto}»` : eleccion.texto}
        </p>
        <p className="mt-1 text-sm text-gris">
          {mapa.entrada.titulo} → {mapa.sistema.verbos.join(" · ")} →{" "}
          {mapa.accion.titulo} → {mapa.resultado.titulo}
        </p>
      </div>
      <button
        type="button"
        onClick={onQuitar}
        className="inline-flex min-h-11 flex-none items-center rounded-sm px-1 text-sm text-gris underline decoration-gris/45 underline-offset-[0.3em] transition-colors duration-300 hover:text-blanco"
      >
        Quitar
      </button>
    </div>
  );
}

// Información básica de protección de datos (primera capa)
function InformacionBasica({
  responsable,
  email,
}: {
  responsable: string;
  email: string;
}) {
  const filas: [string, ReactNode][] = [
    ["Responsable", responsable],
    ["Finalidad", "Responder a tu consulta."],
    ["Legitimación", "Tu consentimiento."],
    ["Destinatarios", "No se ceden datos a terceros, salvo obligación legal."],
    [
      "Derechos",
      <>
        Acceder, rectificar y suprimir tus datos, entre otros, escribiendo a{" "}
        {email}. Más información en la{" "}
        <Link
          href="/privacidad"
          prefetch={false}
          className="rounded-sm text-blanco/85 underline decoration-gris/60 underline-offset-[0.25em] hover:text-blanco"
        >
          Política de privacidad
        </Link>
        .
      </>,
    ],
  ];
  return (
    <div className="border-t border-linea pt-5">
      <p className="text-xs font-medium text-blanco/85">
        Información básica sobre protección de datos
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs leading-relaxed text-gris">
        {filas.map(([nombre, valor]) => (
          <div key={nombre} className="contents">
            <dt className="text-blanco/70">{nombre}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
