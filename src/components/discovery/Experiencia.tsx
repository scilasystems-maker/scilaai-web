"use client";

import { LazyMotion, domMin, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { guardarExploracion } from "./almacen";
import { TEMAS } from "./datos";
import { Escenario } from "./Escenario";
import type { IdTema, Mapa, Tema } from "./esquema";
import { MapaAutomatizacion, describirMapa } from "./MapaAutomatizacion";
import { Pregunta, type Eleccion } from "./Pregunta";
import styles from "./Discovery.module.css";

type Estado = {
  tema: IdTema | null;
  eleccion: Eleccion | null;
  // Cambia con cada elección para que el núcleo reaccione
  senal: number;
};

type Paso = "pregunta" | "mapa" | "inicio";

function mapaDe(tema: Tema, eleccion: Eleccion): Mapa {
  return eleccion.tipo === "opcion"
    ? tema.opciones[eleccion.indice].mapa
    : tema.mapaGenerico;
}

function textoDe(tema: Tema, eleccion: Eleccion) {
  return eleccion.tipo === "opcion"
    ? tema.opciones[eleccion.indice].texto
    : eleccion.texto;
}

// Scila Discovery, fase A: temas, preguntas y mapas de ejemplo fijos, sin
// IA. Se descarga solo cuando la sección se acerca a la pantalla.
export default function Experiencia() {
  const [estado, setEstado] = useState<Estado>({
    tema: null,
    eleccion: null,
    senal: 0,
  });
  const [anuncio, setAnuncio] = useState("");
  const reducido = useReducedMotion() ?? false;
  const raiz = useRef<HTMLDivElement>(null);
  const tituloPregunta = useRef<HTMLHeadingElement>(null);
  const tituloMapa = useRef<HTMLHeadingElement>(null);
  const pendiente = useRef<Paso | null>(null);

  const tema = TEMAS.find((candidato) => candidato.id === estado.tema) ?? null;
  const mapa = tema && estado.eleccion ? mapaDe(tema, estado.eleccion) : null;

  function elegirTema(id: IdTema) {
    const elegido = TEMAS.find((candidato) => candidato.id === id);
    if (!elegido) return;
    setEstado((anterior) => ({
      tema: id,
      eleccion: null,
      senal: anterior.senal + 1,
    }));
    setAnuncio(`${elegido.nombre}. ${elegido.pregunta}`);
    pendiente.current = "pregunta";
  }

  function elegir(eleccion: Eleccion) {
    if (!tema) return;
    const mapaElegido = mapaDe(tema, eleccion);
    setEstado((anterior) => ({
      ...anterior,
      eleccion,
      senal: anterior.senal + 1,
    }));
    guardarExploracion({
      tema: { id: tema.id, nombre: tema.nombre },
      eleccion: { tipo: eleccion.tipo, texto: textoDe(tema, eleccion) },
      mapa: mapaElegido,
    });
    setAnuncio(
      `Mapa de automatización de ejemplo. ${describirMapa(mapaElegido)}.`,
    );
    pendiente.current = "mapa";
  }

  function reiniciar() {
    setEstado((anterior) => ({ ...anterior, tema: null, eleccion: null }));
    setAnuncio("Elige otra área para explorar.");
    pendiente.current = "inicio";
  }

  // Tras cada paso, la vista y el foco acompañan al visitante
  useEffect(() => {
    const paso = pendiente.current;
    pendiente.current = null;
    const contenedor = raiz.current;
    if (!paso || !contenedor) return;
    const behavior = reducido ? "auto" : "smooth";
    const escenario = contenedor.querySelector<HTMLElement>("[data-modo]");

    if (paso === "pregunta") {
      tituloPregunta.current?.focus({ preventScroll: true });
      // En escritorio se ve el núcleo y la pregunta a la vez; en móvil, la
      // pregunta pasa arriba
      const destino =
        escenario?.dataset.modo === "constelacion"
          ? escenario
          : tituloPregunta.current?.parentElement;
      destino?.scrollIntoView({ behavior, block: "start" });
    } else if (paso === "mapa") {
      tituloMapa.current?.focus({ preventScroll: true });
      tituloMapa.current?.parentElement?.scrollIntoView({
        behavior,
        block: "start",
      });
    } else {
      contenedor
        .querySelector<HTMLButtonElement>("button")
        ?.focus({ preventScroll: true });
      contenedor
        .closest("section")
        ?.scrollIntoView({ behavior, block: "start" });
    }
  }, [estado, reducido]);

  return (
    <LazyMotion features={domMin} strict>
      <div ref={raiz}>
        <Escenario
          temas={TEMAS}
          activo={estado.tema}
          compacto={estado.tema !== null}
          senal={estado.senal}
          reducido={reducido}
          onElegir={elegirTema}
        />

        {tema && (
          <Pregunta
            key={tema.id}
            tema={tema}
            eleccion={estado.eleccion}
            refTitulo={tituloPregunta}
            reducido={reducido}
            onElegir={elegir}
          />
        )}

        {tema && estado.eleccion && mapa && (
          <section
            key={`${tema.id}-${textoDe(tema, estado.eleccion)}`}
            aria-labelledby="discovery-mapa"
            className={styles.resultado}
          >
            <p className="text-xs font-medium tracking-[0.24em] text-gris uppercase sm:text-[0.8125rem]">
              Mapa de automatización
            </p>
            <h3
              ref={tituloMapa}
              id="discovery-mapa"
              tabIndex={-1}
              className={`${styles.tituloMapa} font-display`}
            >
              {estado.eleccion.tipo === "texto-libre"
                ? `Tu proceso: «${estado.eleccion.texto}»`
                : textoDe(tema, estado.eleccion)}
            </h3>

            <MapaAutomatizacion mapa={mapa} reducido={reducido} />

            <p className={styles.nota}>
              El mapa representa un ejemplo de flujo. La solución real depende
              de las herramientas y necesidades de cada empresa.
            </p>

            <div className={styles.acciones}>
              <Magnetico>
                <a
                  href="#contacto"
                  className="group inline-flex h-12 items-center gap-2 rounded-full bg-blanco pr-5 pl-6 text-[0.9375rem] font-medium text-negro shadow-halo transition-shadow duration-300 hover:shadow-halo-intenso"
                >
                  Hablemos de tu caso
                  <Flecha className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetico>
              <button
                type="button"
                onClick={reiniciar}
                className={styles.explorarOtro}
              >
                Explorar otro proceso
              </button>
            </div>
          </section>
        )}

        <p className="sr-only" aria-live="polite">
          {anuncio}
        </p>
      </div>
    </LazyMotion>
  );
}
