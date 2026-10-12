"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { guardarExploracion } from "./almacen";
import { leerTokens } from "./colores";
import { Esfera, REPOSO, type ControlEsfera } from "./Esfera";
import {
  IDA,
  crearIda,
  crearVuelta,
  type Caja,
  type Circulo,
  type Punto,
} from "./espectaculo";
import type { Eleccion, Mapa } from "./esquema";
import { MapaAutomatizacion, describirMapa } from "./MapaAutomatizacion";
import { Menu, type Absorcion } from "./Menu";
import styles from "./Discovery.module.css";

// inicio: la esfera y los temas · ida: el espectáculo que forma el mapa ·
// mapa: el mapa formado · vuelta: el espectáculo al revés
type Estado = "inicio" | "ida" | "mapa" | "vuelta";
type Seleccion = { eleccion: Eleccion; mapa: Mapa };

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(MOVIMIENTO_REDUCIDO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

// El lienzo de los efectos sobresale de la escena por arriba y por abajo:
// la onda expansiva y los haces no se cortan
const MARGEN_EFECTOS = { arriba: 200, abajo: 160 };
// Densidad de píxel del lienzo de los efectos: luz difusa, no necesita más
const DENSIDAD_EFECTOS = 1.5;
// Lo que tapa la navegación fija
const NAVEGACION = 88;

// Centro y radio de un elemento, relativos a la escena
function circuloDe(elemento: Element, escena: DOMRect): Circulo {
  const caja = elemento.getBoundingClientRect();
  return {
    x: caja.left + caja.width / 2 - escena.left,
    y: caja.top + caja.height / 2 - escena.top,
    r: caja.width / 2,
  };
}

// La esfera es una sola: se desplaza y se escala con transform sobre la
// escena, de un hueco a otro
function moverEsfera(esfera: HTMLElement, centro: Punto, escala: number) {
  const mitad = esfera.offsetWidth / 2;
  esfera.style.transform = `translate3d(${(centro.x - mitad).toFixed(2)}px, ${(centro.y - mitad).toFixed(2)}px, 0) scale(${escala.toFixed(4)})`;
}

function colocarEsfera(escena: HTMLElement, esfera: HTMLElement, hueco: Element | null) {
  if (!hueco) return;
  const circulo = circuloDe(hueco, escena.getBoundingClientRect());
  moverEsfera(esfera, circulo, (circulo.r * 2) / esfera.offsetWidth);
}

// La escena cambia de alto cuando aparece o desaparece el mapa: lo hace
// suavemente para que lo que viene después no salte
function animarAltura(escena: HTMLElement, antes: number, retraso: number, duracion: number) {
  const despues = escena.offsetHeight;
  if (!antes || Math.abs(despues - antes) < 2) return;
  escena.animate([{ height: `${antes}px` }, { height: `${despues}px` }], {
    duration: duracion,
    delay: retraso,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    fill: "backwards",
  });
}

// Si el elemento ha quedado fuera de la vista o bajo la navegación, la
// página se desplaza lo justo para enseñarlo
function mostrar(elemento: Element | null, suave: boolean) {
  if (!elemento) return;
  const caja = elemento.getBoundingClientRect();
  if (caja.top >= NAVEGACION && caja.top <= window.innerHeight - 96) return;
  window.scrollBy({ top: caja.top - NAVEGACION - 8, behavior: suave ? "smooth" : "auto" });
}

// Scila Discovery, fase A: temas y mapas de ejemplo fijos, sin IA. Se
// descarga solo cuando la sección se acerca a la pantalla.
export default function Experiencia() {
  const reducido = useSyncExternalStore(
    suscribirMovimiento,
    () => window.matchMedia(MOVIMIENTO_REDUCIDO).matches,
    () => false,
  );
  const [estado, setEstado] = useState<Estado>("inicio");
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  // Cambia cada vez que se vuelve de un mapa: vacía el cuadro de texto
  const [vueltas, setVueltas] = useState(0);
  const [anuncio, setAnuncio] = useState("");

  const escena = useRef<HTMLDivElement>(null);
  const esfera = useRef<HTMLDivElement>(null);
  const efectos = useRef<HTMLCanvasElement>(null);
  const huecoInicio = useRef<HTMLDivElement>(null);
  const huecoMapa = useRef<HTMLSpanElement>(null);
  const tituloMapa = useRef<HTMLHeadingElement>(null);
  const control = useRef<ControlEsfera>({ ...REPOSO });
  // Datos del paso en curso que no necesitan volver a renderizar
  const absorcion = useRef<{ elemento: HTMLElement; caja: Caja } | null>(null);
  const descripcion = useRef("");
  const alturaAntes = useRef(0);
  const enfocarTemas = useRef(false);
  const movimientoReducido = useRef(reducido);
  // Hueco donde descansa la esfera (null mientras viaja)
  const reposo = useRef<"inicio" | "mapa" | null>("inicio");

  useEffect(() => {
    movimientoReducido.current = reducido;
  }, [reducido]);

  function elegir(eleccion: Eleccion, mapa: Mapa, origen: Absorcion) {
    const contenedor = escena.current;
    if (estado !== "inicio" || !contenedor) return;
    guardarExploracion({ eleccion, mapa });

    const caja = contenedor.getBoundingClientRect();
    absorcion.current = {
      elemento: origen.elemento,
      caja: {
        x: origen.caja.left - caja.left,
        y: origen.caja.top - caja.top,
        ancho: origen.caja.width,
        alto: origen.caja.height,
      },
    };
    descripcion.current = `Mapa de automatización de ejemplo. ${describirMapa(mapa)}.`;
    alturaAntes.current = contenedor.offsetHeight;
    setSeleccion({ eleccion, mapa });

    if (reducido) {
      setEstado("mapa");
      setAnuncio(descripcion.current);
    } else {
      setEstado("ida");
      setAnuncio(
        eleccion.tipo === "tema"
          ? `Has elegido ${eleccion.nombre}. Formando un mapa de ejemplo.`
          : "Formando un mapa de ejemplo para tu proceso.",
      );
    }
  }

  function explorarOtro() {
    const contenedor = escena.current;
    if (estado !== "mapa" || !contenedor) return;
    alturaAntes.current = contenedor.offsetHeight;
    enfocarTemas.current = true;
    setVueltas((n) => n + 1);
    if (reducido) {
      setSeleccion(null);
      setEstado("inicio");
      setAnuncio("Elige otra área para explorar.");
    } else {
      setEstado("vuelta");
      // Si la esfera ha quedado por encima de la vista (en móvil, el mapa es
      // largo), la página sube para verla volver
      mostrar(huecoInicio.current, true);
    }
  }

  // Cada cambio de estado se aplica antes de pintar: el espectáculo empieza
  // en el mismo fotograma del clic
  useLayoutEffect(() => {
    const contenedor = escena.current;
    const bola = esfera.current;
    const lienzo = efectos.current;
    if (!contenedor || !bola || !lienzo) return;

    if (estado === "inicio" || estado === "mapa") {
      reposo.current = estado;
      colocarEsfera(contenedor, bola, estado === "mapa" ? huecoMapa.current : huecoInicio.current);
      // Al volver, la escena recupera su alto sin saltos
      if (!movimientoReducido.current) animarAltura(contenedor, alturaAntes.current, 0, 700);
      alturaAntes.current = 0;
      return;
    }

    // Ida o vuelta
    reposo.current = null;
    const ida = estado === "ida";
    const cajaEscena = contenedor.getBoundingClientRect();
    const marcas = Array.from(contenedor.querySelectorAll("[data-marca]"));
    const geometria = {
      inicio: circuloDe(huecoInicio.current ?? contenedor, cajaEscena),
      mapa: circuloDe(huecoMapa.current ?? contenedor, cajaEscena),
      origen: ida ? (absorcion.current?.caja ?? null) : null,
      marcas: marcas.map((marca) => circuloDe(marca, cajaEscena)),
    };
    const colores = leerTokens(["blanco", "cian", "lavanda", "violeta"] as const);
    const espectaculo = ida ? crearIda(geometria, colores) : crearVuelta(geometria, colores);

    // Lienzo de los efectos: todo el ancho de la pantalla y algo más alto
    // que la escena (con el mapa, si es más alto)
    const alto = Math.max(contenedor.offsetHeight, alturaAntes.current);
    const ancho = document.documentElement.clientWidth;
    const densidad = Math.min(window.devicePixelRatio || 1, DENSIDAD_EFECTOS);
    Object.assign(lienzo.style, {
      left: `${-cajaEscena.left}px`,
      top: `${-MARGEN_EFECTOS.arriba}px`,
      width: `${ancho}px`,
      height: `${alto + MARGEN_EFECTOS.arriba + MARGEN_EFECTOS.abajo}px`,
    });
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round((alto + MARGEN_EFECTOS.arriba + MARGEN_EFECTOS.abajo) * densidad);
    const contexto = lienzo.getContext("2d");

    if (ida) {
      // Cada etapa aparece cuando le llega su haz de luz
      marcas.forEach((marca, i) => {
        const llegada = espectaculo.llegadas[i] ?? IDA.formar;
        marca.parentElement?.style.setProperty("--llegada", `${Math.round(llegada - IDA.formar)}ms`);
      });
      absorcion.current?.elemento.setAttribute("data-absorbido", "");
      animarAltura(contenedor, alturaAntes.current, IDA.moverDesde, IDA.moverHasta - IDA.moverDesde);
      alturaAntes.current = 0;
    } else {
      contenedor.querySelector("[data-absorbido]")?.removeAttribute("data-absorbido");
    }

    const comienzo = performance.now();
    let pasoActual = "";
    let fotograma = 0;

    const pintar = (t: number) => {
      if (contexto) {
        contexto.setTransform(1, 0, 0, 1, 0, 0);
        contexto.clearRect(0, 0, lienzo.width, lienzo.height);
        contexto.setTransform(
          densidad,
          0,
          0,
          densidad,
          cajaEscena.left * densidad,
          MARGEN_EFECTOS.arriba * densidad,
        );
      }
      const f = espectaculo.fotograma(t, contexto);
      moverEsfera(bola, f.centro, f.escala);
      Object.assign(control.current, f.control);
      if (f.paso !== pasoActual) {
        pasoActual = f.paso;
        contenedor.dataset.paso = f.paso;
      }
    };

    const terminar = () => {
      lienzo.width = 0;
      lienzo.height = 0;
      Object.assign(control.current, REPOSO);
      if (ida) {
        setEstado("mapa");
        setAnuncio(descripcion.current);
      } else {
        setSeleccion(null);
        setEstado("inicio");
        setAnuncio("Elige otra área para explorar.");
      }
    };

    const bucle = (ahora: number) => {
      const t = ahora - comienzo;
      if (t >= espectaculo.duracion) {
        pintar(espectaculo.duracion);
        terminar();
        return;
      }
      pintar(Math.max(0, t));
      fotograma = requestAnimationFrame(bucle);
    };

    // Primer fotograma ya, antes de que el navegador pinte el clic
    pintar(0);
    fotograma = requestAnimationFrame(bucle);
    return () => cancelAnimationFrame(fotograma);
  }, [estado]);

  // Tras cada paso, el foco y la vista acompañan al visitante
  useEffect(() => {
    const suave = !movimientoReducido.current;
    if (estado === "mapa") {
      tituloMapa.current?.focus({ preventScroll: true });
      mostrar(tituloMapa.current, suave);
    } else if (estado === "inicio" && enfocarTemas.current) {
      enfocarTemas.current = false;
      escena.current?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      mostrar(huecoInicio.current, suave);
    }
  }, [estado]);

  // Si cambia el tamaño de la página, la esfera sigue a su hueco
  useEffect(() => {
    const contenedor = escena.current;
    if (!contenedor) return;
    const observador = new ResizeObserver(() => {
      const bola = esfera.current;
      const hueco = reposo.current === "mapa" ? huecoMapa.current : huecoInicio.current;
      if (bola && reposo.current) colocarEsfera(contenedor, bola, hueco);
    });
    observador.observe(contenedor);
    return () => observador.disconnect();
  }, []);

  return (
    <div ref={escena} className={styles.escena} data-estado={estado}>
      <div ref={esfera} className={styles.esfera} aria-hidden="true">
        <Esfera control={control} estatica={reducido} />
      </div>
      <canvas ref={efectos} className={styles.efectos} aria-hidden="true" />

      <div className={styles.capaInicio} inert={estado === "mapa" || estado === "vuelta"}>
        <div ref={huecoInicio} className={styles.huecoInicio} />
        <Menu vueltas={vueltas} onElegir={elegir} />
      </div>

      {seleccion && (
        <section
          aria-labelledby="discovery-mapa"
          className={styles.capaMapa}
          inert={estado === "ida"}
        >
          <h3
            ref={tituloMapa}
            id="discovery-mapa"
            tabIndex={-1}
            className={`${styles.tituloMapa} font-display`}
          >
            {seleccion.eleccion.tipo === "tema"
              ? seleccion.eleccion.nombre
              : `Tu proceso: «${seleccion.eleccion.texto}»`}
          </h3>

          <MapaAutomatizacion mapa={seleccion.mapa} refHueco={huecoMapa} />

          <p className={styles.nota}>
            El mapa representa un ejemplo de flujo. La solución real depende de
            las herramientas y necesidades de cada empresa.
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
            <button type="button" onClick={explorarOtro} className={styles.explorarOtro}>
              Explorar otro proceso
            </button>
          </div>
        </section>
      )}

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
