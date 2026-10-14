"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { guardarExploracion } from "./almacen";
import { leerTokens } from "./colores";
import { TEMAS } from "./datos";
import { destinosParaParticulas, prepararMuestreo, puntosDelOrigen } from "./destinos";
import { Esfera, REPOSO, type ControlEsfera } from "./Esfera";
import {
  IDA,
  IDA_SIN_PARTICULAS,
  VUELTA,
  VUELTA_SIN_PARTICULAS,
  esferaIda,
  esferaVuelta,
  luzIda,
  luzVuelta,
  type Circulo,
  type Geometria,
  type Punto,
} from "./espectaculo";
import type { Eleccion, Mapa } from "./esquema";
import { MapaAutomatizacion, describirMapa } from "./MapaAutomatizacion";
import { Menu, type Absorcion } from "./Menu";
import { calcularPresupuesto, crearCapa, type Capa } from "./particulas";
import styles from "./Discovery.module.css";

// inicio: la esfera y los temas · ida: el espectáculo que forma el mapa ·
// mapa: el mapa formado · vuelta: el espectáculo al revés
type Estado = "inicio" | "ida" | "mapa" | "vuelta";
type Seleccion = { eleccion: Eleccion; mapa: Mapa };

// El mapa se monta antes de elegir, oculto y sin ocupar sitio, con el
// primer tema: al elegir solo cambian sus textos, sin crear ni maquetar de
// cero decenas de elementos en el fotograma del clic
const PREVISTA: Seleccion = {
  eleccion: { tipo: "tema", id: TEMAS[0].id, nombre: TEMAS[0].nombre },
  mapa: TEMAS[0].mapa,
};

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(MOVIMIENTO_REDUCIDO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

// Lo que tapa la navegación fija
const NAVEGACION = 88;
// Tiempo de cada fotograma para medir el esquema: el resto queda para pintar
const PRESUPUESTO_MEDIDA = 4;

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
// escena, de un hueco a otro. Su diámetro se mide aparte: leerlo después de
// escribir obligaría al navegador a recalcular estilos a destiempo.
function moverEsfera(esfera: HTMLElement, diametro: number, centro: Punto, escala: number) {
  const mitad = diametro / 2;
  esfera.style.transform = `translate3d(${(centro.x - mitad).toFixed(2)}px, ${(centro.y - mitad).toFixed(2)}px, 0) scale(${escala.toFixed(4)})`;
}

function colocarEsfera(escena: HTMLElement, esfera: HTMLElement, hueco: Element | null) {
  if (!hueco) return;
  const circulo = circuloDe(hueco, escena.getBoundingClientRect());
  const diametro = esfera.offsetWidth;
  moverEsfera(esfera, diametro, circulo, (circulo.r * 2) / diametro);
}

// La escena cambia de alto cuando aparece o desaparece el mapa: lo hace
// suavemente para que lo que viene después no salte
function animarAltura(escena: HTMLElement, antes: number, despues: number, duracion: number) {
  if (!antes || Math.abs(despues - antes) < 2) return;
  escena.animate([{ height: `${antes}px` }, { height: `${despues}px` }], {
    duration: duracion,
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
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

// Mientras las partículas vuelan, la página se desplaza para que el esquema
// se forme a la vista: entero si cabe y, si no, su principio
function mostrarEsquema(titulo: Element | null, final: Element | null) {
  if (!titulo || !final) return;
  const arriba = titulo.getBoundingClientRect().top;
  const abajo = final.getBoundingClientRect().bottom;
  if (arriba >= NAVEGACION + 8 && abajo <= window.innerHeight - 16) return;
  const sobra = window.innerHeight - NAVEGACION - 24 - (abajo - arriba);
  window.scrollBy({ top: arriba - NAVEGACION - 12 - Math.max(0, sobra / 2), behavior: "smooth" });
}

// Dónde está el mapa: si cambia (otra anchura de pantalla), los sitios que
// se midieron en la ida ya no sirven para la vuelta
function maquetaDe(hueco: Element | null) {
  const caja = hueco?.getBoundingClientRect();
  if (!caja) return "";
  return [window.innerWidth, caja.left + window.scrollX, caja.top + window.scrollY, caja.width]
    .map(Math.round)
    .join(":");
}

// Trabajo no urgente: cuando el navegador esté desocupado. Devuelve cómo
// cancelarlo.
function cuandoHayaTiempo(tarea: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(tarea, { timeout: 500 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(tarea, 60);
  return () => clearTimeout(id);
}

// Capa de partículas del espectáculo: sin preparar (undefined), lista o no
// disponible (null: sin WebGL 2). Se prepara una vez y se reutiliza.
type RefCapa = { current: Capa | null | undefined };

function asegurarCapa(capa: RefCapa, reducido: boolean) {
  if (capa.current === undefined && !reducido) {
    capa.current = crearCapa(
      calcularPresupuesto(),
      leerTokens(["blanco", "cian", "lavanda", "violeta"] as const),
    );
  }
  return capa.current ?? null;
}

// La capa se prepara cuando el navegador esté desocupado, en cuanto los
// temas están a la vista o el visitante se acerca a ellos (ratón, foco o
// dedo): al elegir ya está todo en la GPU
function prepararEnReposo(capa: RefCapa, reducido: { current: boolean }) {
  if (capa.current === undefined) cuandoHayaTiempo(() => asegurarCapa(capa, reducido.current));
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
  // El mapa se monta (oculto) en un segundo paso, cuando el navegador está
  // desocupado: ni la llegada de la sección ni el clic cargan con él
  const [mapaMontado, setMapaMontado] = useState(false);
  const vista = seleccion ?? PREVISTA;

  const escena = useRef<HTMLDivElement>(null);
  const esfera = useRef<HTMLDivElement>(null);
  const huecoInicio = useRef<HTMLDivElement>(null);
  const huecoMapa = useRef<HTMLSpanElement>(null);
  const capaMapa = useRef<HTMLElement>(null);
  const tituloMapa = useRef<HTMLHeadingElement>(null);
  const control = useRef<ControlEsfera>({ ...REPOSO });
  // Datos del paso en curso que no necesitan volver a renderizar
  const absorcion = useRef<Absorcion | null>(null);
  // Lo elegido se guarda (y el formulario de contacto lo adjunta) cuando el
  // mapa ya está formado: así no carga el fotograma del clic
  const porGuardar = useRef<Seleccion | null>(null);
  const descripcion = useRef("");
  const alturaAntes = useRef(0);
  const enfocarTemas = useRef(false);
  const movimientoReducido = useRef(reducido);
  // Hueco donde descansa la esfera (null mientras dura el espectáculo)
  const reposo = useRef<"inicio" | "mapa" | null>("inicio");
  const capa = useRef<Capa | null | undefined>(undefined);
  // Para qué maqueta del mapa se midieron los sitios que hay en la capa
  const maquetaMedida = useRef("");
  // El espectáculo no se puede interrumpir ni lanzar dos veces
  const enMarcha = useRef(false);

  useEffect(() => {
    movimientoReducido.current = reducido;
  }, [reducido]);

  // La capa del espectáculo se libera al salir
  useEffect(() => {
    const referencia = capa;
    return () => referencia.current?.destruir();
  }, []);

  const prepararCapa = () => prepararEnReposo(capa, movimientoReducido);

  useEffect(() => cuandoHayaTiempo(() => setMapaMontado(true)), []);

  // Los temas a la vista: se prepara la capa
  useEffect(() => {
    const temas = huecoInicio.current?.parentElement;
    if (!temas) return;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      prepararEnReposo(capa, movimientoReducido);
    });
    observador.observe(temas);
    return () => observador.disconnect();
  }, []);

  function elegir(eleccion: Eleccion, mapa: Mapa, origen: Absorcion) {
    const contenedor = escena.current;
    if (enMarcha.current || estado !== "inicio" || !contenedor) return;
    porGuardar.current = { eleccion, mapa };
    absorcion.current = origen;
    descripcion.current = `Mapa de automatización de ejemplo. ${describirMapa(mapa)}.`;
    alturaAntes.current = contenedor.offsetHeight;
    setSeleccion({ eleccion, mapa });

    if (reducido) {
      setEstado("mapa");
      setAnuncio(descripcion.current);
    } else {
      enMarcha.current = true;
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
    if (enMarcha.current || estado !== "mapa" || !contenedor) return;
    alturaAntes.current = contenedor.offsetHeight;
    enfocarTemas.current = true;
    if (reducido) {
      setVueltas((n) => n + 1);
      setSeleccion(null);
      setEstado("inicio");
      setAnuncio("Elige otra área para explorar.");
    } else {
      enMarcha.current = true;
      setEstado("vuelta");
      // Si la esfera ha quedado por encima de la vista (en móvil, el mapa es
      // largo), la página sube para verla volver
      mostrar(huecoInicio.current, true);
    }
  }

  // Cada cambio de estado se aplica antes de pintar. En el fotograma del clic
  // el espectáculo solo arranca (el texto elegido empieza a deshacerse y la
  // esfera a cargarse): ese fotograma ya carga con el cambio de estado.
  // Medir la maqueta, poner la capa de partículas y lo demás se reparte en
  // los siguientes. El primer requestAnimationFrame aún cae en el fotograma
  // del clic: lo pesado empieza en el segundo.
  useLayoutEffect(() => {
    const contenedor = escena.current;
    const bola = esfera.current;
    if (!contenedor || !bola) return;

    if (estado === "inicio" || estado === "mapa") {
      enMarcha.current = false;
      reposo.current = estado;
      bola.style.opacity = "";
      if (estado === "inicio") delete contenedor.dataset.mapa;
      colocarEsfera(contenedor, bola, estado === "mapa" ? huecoMapa.current : huecoInicio.current);
      // Al volver, la escena recupera su alto sin saltos
      if (!movimientoReducido.current) {
        animarAltura(contenedor, alturaAntes.current, contenedor.offsetHeight, 700);
      }
      alturaAntes.current = 0;
      return;
    }

    // Ida o vuelta
    reposo.current = null;
    const ida = estado === "ida";
    const particulas = asegurarCapa(capa, movimientoReducido.current);
    const tiemposIda = particulas ? IDA : IDA_SIN_PARTICULAS;
    const tiemposVuelta = particulas ? VUELTA : VUELTA_SIN_PARTICULAS;
    const duracion = ida ? tiemposIda.fin : tiemposVuelta.fin;
    const mapaDom = capaMapa.current;
    const elegido = ida ? absorcion.current : null;
    // El alto de antes del clic: en la ida, para que la escena crezca sin
    // saltos; en la vuelta se guarda para cuando reaparezcan los temas
    const alturaDelClic = alturaAntes.current;
    if (ida) alturaAntes.current = 0;

    if (ida) elegido?.elemento.setAttribute("data-absorbido", "");
    else contenedor.querySelector("[data-absorbido]")?.removeAttribute("data-absorbido");

    // Sitios del esquema para las partículas, medidos en el mapa ya maquetado
    const medir = () => {
      if (!particulas || !mapaDom) return null;
      // Más puntos por letra donde hay más partículas (escritorio)
      const paso = particulas.presupuesto.estallido >= 4000 ? 2 : 2.4;
      const { tareas, puntos } = prepararMuestreo(mapaDom, paso);
      const maqueta = maquetaDe(huecoMapa.current);
      return {
        tareas,
        terminar() {
          particulas.ponerDestinos(destinosParaParticulas(puntos, particulas.presupuesto.estallido));
          maquetaMedida.current = maqueta;
        },
      };
    };

    // Lo que se mide en el fotograma siguiente al del clic
    let geo: Geometria = { inicio: { x: 0, y: 0, r: 1 }, mapa: { x: 0, y: 0, r: 1 } };
    let origen: Punto = { x: 0, y: 0 };
    let diametro = 1;
    let medida: ReturnType<typeof medir> = null;
    // Las partículas van ancladas a la página: si se desplaza, la siguen
    const enPagina = (c: Circulo) => ({ x: c.x + origen.x, y: c.y + origen.y, r: c.r });
    const enPantalla = (c: Circulo, scroll: Punto) => ({
      x: c.x + origen.x - scroll.x,
      y: c.y + origen.y - scroll.y,
      r: c.r,
    });

    // Fotograma siguiente al del clic: en la ida el mapa entra en el flujo de
    // la página; se mide todo de una vez (una sola maquetación) y la capa de
    // partículas entra en la página. En la vuelta, si el mapa se ha recolocado
    // desde la ida, se vuelve a medir ya: las partículas salen de él.
    const preparar = () => {
      if (ida) contenedor.dataset.mapa = "";
      if (particulas) contenedor.dataset.particulas = "";
      else delete contenedor.dataset.particulas;
      const caja = contenedor.getBoundingClientRect();
      geo = {
        inicio: circuloDe(huecoInicio.current ?? contenedor, caja),
        mapa: circuloDe(huecoMapa.current ?? contenedor, caja),
      };
      origen = { x: caja.left + window.scrollX, y: caja.top + window.scrollY };
      diametro = bola.offsetWidth;
      if (ida) animarAltura(contenedor, alturaDelClic, contenedor.offsetHeight, tiemposIda.explosion);
      if (!particulas) return;
      if (!ida && maquetaDe(huecoMapa.current) !== maquetaMedida.current) {
        const nueva = medir();
        nueva?.tareas.forEach((tarea) => tarea());
        nueva?.terminar();
      }
      particulas.mostrar();
    };

    // El siguiente: el texto elegido se deshace en polvo de luz y empieza la
    // medida del esquema, por partes en los fotogramas siguientes
    const empezarMedida = () => {
      if (!particulas || !ida) return;
      if (elegido) particulas.ponerPolvo(puntosDelOrigen(elegido.fuente));
      medida = medir();
    };

    const comienzo = performance.now();
    let n = 0; // fotogramas desde el clic
    let pasoActual = "";
    let visible = true;
    let fotograma = 0;
    let estallido: Punto | null = null;
    let esquemaALaVista = false;

    const pintar = (t: number) => {
      n += 1;
      // En el fotograma del clic, solo el brillo de la esfera
      if (n === 1) {
        const inicial = ida ? esferaIda(t, geo, tiemposIda) : esferaVuelta(t, geo, tiemposVuelta);
        Object.assign(control.current, inicial.control);
        return;
      }
      // Primero se lee (la maqueta y el scroll) y después se escribe
      if (n === 2) preparar();
      else if (n === 3) empezarMedida();
      else if (medida) {
        const desde = performance.now();
        while (medida.tareas.length && performance.now() - desde < PRESUPUESTO_MEDIDA) {
          medida.tareas.shift()?.();
        }
        // Tiene que estar antes de que empiece el ensamblaje
        if (t > tiemposIda.ensamblaje - 300) medida.tareas.splice(0).forEach((tarea) => tarea());
        if (!medida.tareas.length) {
          medida.terminar();
          medida = null;
        }
      }
      const scroll = { x: window.scrollX, y: window.scrollY };
      if (ida && particulas && !esquemaALaVista && t >= tiemposIda.vuelo) {
        esquemaALaVista = true;
        mostrarEsquema(tituloMapa.current, mapaDom?.querySelector('[data-tipo="resultado"]') ?? null);
      }

      const f = ida ? esferaIda(t, geo, tiemposIda) : esferaVuelta(t, geo, tiemposVuelta);
      moverEsfera(bola, diametro, f.centro, f.escala);
      if (f.visible !== visible) {
        visible = f.visible;
        bola.style.opacity = visible ? "" : "0";
      }
      Object.assign(control.current, f.control);
      // El paso del CSS, desde el fotograma en que ya se ha medido todo
      if (f.paso !== pasoActual && n >= 3) {
        pasoActual = f.paso;
        contenedor.dataset.paso = f.paso;
      }

      if (particulas) {
        const esferaEnPantalla = enPantalla(geo.inicio, scroll);
        if (ida && !estallido && t >= tiemposIda.explosion) {
          estallido = { x: esferaEnPantalla.x, y: esferaEnPantalla.y };
        }
        const puntos = {
          esfera: esferaEnPantalla,
          mapa: enPantalla(geo.mapa, scroll),
          estallido: estallido ?? esferaEnPantalla,
        };
        particulas.dibujar({
          tiempo: t / 1000,
          vuelta: !ida,
          scroll,
          esfera: enPagina(geo.inicio),
          mapa: enPagina(geo.mapa),
          estallido: puntos.estallido,
          luz: ida
            ? luzIda(t, puntos, Math.hypot(window.innerWidth, window.innerHeight), tiemposIda)
            : luzVuelta(t, puntos, tiemposVuelta),
        });
      }
    };

    const terminar = () => {
      particulas?.ocultar();
      Object.assign(control.current, REPOSO);
      if (ida) {
        setEstado("mapa");
        setAnuncio(descripcion.current);
      } else {
        // El cuadro de texto se vacía ahora, al reaparecer los temas
        setVueltas((v) => v + 1);
        setSeleccion(null);
        setEstado("inicio");
        setAnuncio("Elige otra área para explorar.");
      }
    };

    // Siempre se reproduce entero: no hay forma de saltarlo
    const bucle = (ahora: number) => {
      const t = ahora - comienzo;
      if (t >= duracion) {
        pintar(duracion);
        terminar();
        return;
      }
      pintar(Math.max(0, t));
      fotograma = requestAnimationFrame(bucle);
    };

    fotograma = requestAnimationFrame(bucle);
    return () => {
      cancelAnimationFrame(fotograma);
      particulas?.ocultar();
    };
  }, [estado]);

  // Tras cada paso, el foco y la vista acompañan al visitante
  useEffect(() => {
    const suave = !movimientoReducido.current;
    if (estado === "mapa") {
      if (porGuardar.current) {
        guardarExploracion(porGuardar.current);
        porGuardar.current = null;
      }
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

      <div
        className={styles.capaInicio}
        inert={estado === "mapa" || estado === "vuelta"}
        onPointerEnter={prepararCapa}
        onPointerDown={prepararCapa}
        onFocus={prepararCapa}
      >
        <div ref={huecoInicio} className={styles.huecoInicio} />
        <Menu vueltas={vueltas} bloqueado={estado !== "inicio"} onElegir={elegir} />
      </div>

      {(mapaMontado || seleccion) && (
        <section
          ref={capaMapa}
          aria-labelledby="discovery-mapa"
          className={styles.capaMapa}
          inert={estado === "inicio" || estado === "ida"}
        >
          <h3
            ref={tituloMapa}
            id="discovery-mapa"
            tabIndex={-1}
            data-luz="texto"
            className={`${styles.tituloMapa} font-display`}
          >
            {vista.eleccion.tipo === "tema"
              ? vista.eleccion.nombre
              : `Tu proceso: «${vista.eleccion.texto}»`}
          </h3>

          <MapaAutomatizacion mapa={vista.mapa} refHueco={huecoMapa} />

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
              onClick={explorarOtro}
              onPointerEnter={prepararCapa}
              onFocus={prepararCapa}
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
  );
}
