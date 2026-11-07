"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Flecha } from "@/components/Flecha";
import { Magnetico } from "@/components/Magnetico";
import { guardarExploracion } from "./almacen";
import { ID_CONTEXTO, procesoParaTexto, procesoPorId } from "./datos";
import imagenEclipse from "./eclipse.webp";
import { Escenario, type Fase } from "./escenario";
import type { Eleccion, Proceso } from "./esquema";
import { Menu } from "./Menu";
import styles from "./Discovery.module.css";
import escena from "./Escena.module.css";
import escenario from "./Escenario.module.css";

type Seleccion = { eleccion: Eleccion; proceso: Proceso; nombre: string };

const MOVIMIENTO_REDUCIDO = "(prefers-reduced-motion: reduce)";

function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(MOVIMIENTO_REDUCIDO);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}

// Scila Intelligent, fase A: seis procesos con dos ejemplos cada uno, sin
// IA. Se descarga solo cuando la sección se acerca a la pantalla; Three.js,
// en otro archivo aparte (escenario.ts).
export default function Experiencia() {
  const reducido = useSyncExternalStore(
    suscribirMovimiento,
    () => window.matchMedia(MOVIMIENTO_REDUCIDO).matches,
    () => false,
  );
  const raiz = useRef<HTMLDivElement>(null);
  const control = useRef<Escenario | null>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [fase, setFase] = useState<Fase>("reposo");
  const [seleccion, setSeleccion] = useState<Seleccion | null>(null);
  // Cambia cada vez que se vuelve a la esfera: el menú se rehace (la barra,
  // vacía)
  const [vueltas, setVueltas] = useState(0);
  const [anuncio, setAnuncio] = useState("");
  const [resumenVisible, setResumenVisible] = useState(false);
  const elegida = useRef<Seleccion | null>(null);
  const enfocarTemas = useRef(false);
  // Hueco del subtítulo en la cabecera (Discovery.tsx): con el mapa formado,
  // el proceso elegido ocupa su lugar
  const [hueco] = useState(() => document.getElementById(ID_CONTEXTO));

  useEffect(() => {
    const elemento = raiz.current;
    if (!elemento) return;
    let fotograma = 0;
    // Cada cambio de fase del escenario: con el mapa formado se guarda lo
    // explorado (el formulario de contacto lo adjunta) y aparece el resumen;
    // al volver a la esfera, el menú se rehace
    const alCambiarFase = (nueva: Fase) => {
      setFase(nueva);
      cancelAnimationFrame(fotograma);
      if (nueva === "mapa") {
        const actual = elegida.current;
        if (actual) {
          guardarExploracion({ eleccion: actual.eleccion, proceso: actual.proceso.id, mapa: actual.proceso.mapa });
        }
        fotograma = requestAnimationFrame(() => setResumenVisible(true));
      } else setResumenVisible(false);
      if (nueva === "reposo") {
        elegida.current = null;
        setSeleccion(null);
        setVueltas((n) => n + 1);
      }
    };
    const instancia = new Escenario(elemento, {
      reducido,
      imagenEclipse: imagenEclipse.src,
      alCambiarFase,
      anunciar: setAnuncio,
    });
    control.current = instancia;
    return () => {
      cancelAnimationFrame(fotograma);
      instancia.destruir();
      control.current = null;
    };
  }, [reducido]);

  // Al volver de un mapa con «Probar otra idea», el foco pasa al primer
  // proceso
  useEffect(() => {
    if (fase !== "reposo" || !enfocarTemas.current) return;
    enfocarTemas.current = false;
    menu.current?.querySelector<HTMLElement>("[data-proceso]")?.focus({ preventScroll: true });
  }, [fase]);

  // El anillo de la esfera se aviva hacia la pastilla señalada
  function senalar(pastilla: HTMLElement | null) {
    if (!pastilla) {
      control.current?.senalar(null);
      return;
    }
    const caja = pastilla.getBoundingClientRect();
    control.current?.senalar({ x: caja.left + caja.width / 2, y: caja.top + caja.height / 2 });
  }

  function elegir(eleccion: Eleccion) {
    if (fase !== "reposo" || !control.current) return;
    const libre = eleccion.tipo === "texto-libre" ? procesoParaTexto(eleccion.texto) : null;
    const proceso = libre?.proceso ?? procesoPorId(eleccion.tipo === "tema" ? eleccion.id : "tareas-administrativas");
    const nombre = eleccion.tipo === "tema" ? proceso.nombre : `Tu idea: «${eleccion.texto}»`;
    elegida.current = { eleccion, proceso, nombre };
    setSeleccion(elegida.current);
    void control.current.iniciar(proceso, nombre, libre?.tarea ?? null);
  }

  function probarOtra() {
    enfocarTemas.current = true;
    control.current?.deshacer();
  }

  const conMapa = fase === "mapa" || fase === "volviendo";

  return (
    <div className={styles.experiencia}>
      {hueco &&
        createPortal(
          <p className={styles.contexto} data-ver={(fase === "mapa" && seleccion) || undefined}>
            {seleccion?.nombre}
          </p>,
          hueco,
        )}

      <div ref={raiz} className={`${escenario.escenario} ${escena.raiz}`} />

      <div ref={menu} hidden={conMapa} className={styles.envoltorioMenu}>
        <Menu
          key={vueltas}
          oculto={fase !== "reposo"}
          reducido={reducido}
          onElegir={elegir}
          onSenalar={senalar}
        />
      </div>

      {conMapa && seleccion && (
        <div className={styles.resumen} data-ver={resumenVisible || undefined} inert={fase !== "mapa"}>
          <h3 className={styles.tituloResumen}>Así podría funcionar tu automatización</h3>
          <p className={styles.beneficio}>{seleccion.proceso.beneficio}</p>
          <p className={styles.nota}>
            Es un ejemplo con datos ficticios: no se envía ningún mensaje ni se modifica ningún
            sistema real. La solución real depende de las herramientas y necesidades de cada
            empresa.
          </p>
          <div className={styles.acciones}>
            <Magnetico>
              <a href="#contacto" className={`group ${styles.cta}`}>
                Estudiar esta automatización
                <Flecha className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </Magnetico>
            <button type="button" className={styles.otra} onClick={probarOtra}>
              Probar otra idea
            </button>
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {anuncio}
      </p>
    </div>
  );
}
