import { interpretar } from "./acciones";
import { Transformacion, Vuelta, type Escenario3d } from "./coreografia";
import { disponer, medir, type Disposicion, type Medidas } from "./disposicion";
import { ESCENARIOS } from "./escenarios";
import type { Escena3d } from "./escena3d";
import type { Proceso } from "./esquema";
import { MapaVivo } from "./mapa";
import { Motor, elemento } from "./motor";

// Escenario de Scila Intelligent: la esfera (WebGL), el mapa y la escena
// viva. React solo pinta el contenedor; todo lo de dentro se gestiona aquí,
// fuera de React, porque cambia en cada cuadro.
//
// reposo → transformando → mapa (los dos ejemplos en bucle) → volviendo → reposo

export type Fase = "reposo" | "transformando" | "mapa" | "volviendo";

export type Opciones = {
  reducido: boolean;
  // Imagen fija de la esfera: mientras carga WebGL o si no hay
  imagenEsfera: string;
  alCambiarFase: (fase: Fase) => void;
  anunciar: (texto: string) => void;
};

// Lo que tapa la navegación fija
const NAVEGACION = 88;
const ICONO_CERRAR =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

export class Escenario {
  private fase: Fase = "reposo";
  private medidas: Medidas;
  private ancho = 1;
  private alto = 1;
  private anchoAnterior = 0;
  private escena3d: Escena3d | null | undefined = undefined;
  private cargando: Promise<Escena3d | null>;
  private imagen: HTMLImageElement;
  private capa = elemento("div", "capa");
  private escenaEl = elemento("div", "escena");
  private mando = elemento("div", "mando");
  private rotulo = elemento("p", "demo-paso");
  private mapa: MapaVivo | null = null;
  private disposicion: Disposicion | null = null;
  private proceso: Proceso | null = null;
  private motor: Motor;
  private transformacion: Transformacion | null = null;
  private vuelta: Vuelta | null = null;
  private t0 = 0;
  private ultimo = 0;
  private fotograma = 0;
  private visible = false;
  // Con movimiento reducido solo se pinta cuando algo cambia (varios cuadros:
  // el posprocesado se reajusta al segundo)
  private porPintar = 3;
  private detalle: HTMLElement | null = null;
  private elegido: string | null = null;
  private destruido = false;
  private observadorTamano: ResizeObserver;
  private observadorVista: IntersectionObserver;

  constructor(
    private raiz: HTMLElement,
    private opciones: Opciones,
  ) {
    this.imagen = document.createElement("img");
    this.imagen.className = "esfera-fija";
    this.imagen.src = opciones.imagenEsfera;
    this.imagen.alt = "";
    this.imagen.decoding = "async";
    this.imagen.draggable = false;
    this.escenaEl.setAttribute("aria-hidden", "true");
    this.rotulo.setAttribute("aria-live", "polite");
    this.mando.append(
      this.rotulo,
      elemento("small", "ficticio", "Ejemplo con datos ficticios: no se envía nada ni se modifica ningún sistema real."),
    );
    raiz.append(this.imagen, this.capa, this.escenaEl, this.mando);

    this.motor = new Motor(
      {
        escenario: raiz,
        escena: this.escenaEl,
        mapa: null,
        rotulo: this.rotulo,
        reducido: opciones.reducido,
        medidas: () => ({ ancho: this.ancho, alto: this.alto, disposicion: this.disposicion! }),
        anunciar: opciones.anunciar,
      },
      interpretar,
    );

    this.medidas = medir(raiz.clientWidth || 1, window.innerHeight);
    this.medir();

    raiz.addEventListener("click", this.alPulsarFuera);
    this.mando.addEventListener("click", this.alPulsarMando);
    window.addEventListener("keydown", this.alPulsarTecla);
    window.addEventListener("resize", this.medir);
    document.addEventListener("visibilitychange", this.alCambiarVisibilidad);
    this.observadorTamano = new ResizeObserver(this.medir);
    this.observadorTamano.observe(raiz);
    this.observadorVista = new IntersectionObserver(([entrada]) => {
      this.visible = entrada.isIntersecting;
      this.arrancar();
    });
    this.observadorVista.observe(raiz);

    // Three.js llega en un archivo aparte, cuando la sección se acerca
    this.cargando = import("./escena3d")
      .then(async ({ Escena3d }) => {
        if (this.destruido) return null;
        const escena = new Escena3d(() => this.perderWebgl());
        await escena.compilar();
        if (this.destruido) {
          escena.destruir();
          return null;
        }
        escena.lienzo.classList.add("lienzo");
        raiz.prepend(escena.lienzo);
        return escena;
      })
      .catch(() => null)
      .then((escena) => {
        this.escena3d = escena;
        if (escena) {
          this.medir();
          escena.escalarEsfera(this.medidas.radio);
        }
        this.arrancar();
        return escena;
      });

    // Empieza siempre en reposo (también si se recrea con otra preferencia
    // de movimiento mientras se veía un mapa)
    opciones.alCambiarFase("reposo");
  }

  // ---------------- Medidas ----------------

  private medir = () => {
    if (this.destruido) return;
    this.ancho = this.raiz.clientWidth || 1;
    this.medidas = medir(this.ancho, window.innerHeight);
    const { modo, reposo, conMapa, radio } = this.medidas;
    this.alto = this.fase === "reposo" ? reposo : conMapa;
    if (Math.abs(this.raiz.clientHeight - this.alto) > 0.5) this.raiz.style.height = `${this.alto}px`;
    this.raiz.classList.toggle("pila", modo === "pila");
    this.raiz.classList.toggle("lado", modo === "lado");
    const centro = { x: this.ancho / 2, y: reposo / 2 };
    Object.assign(this.imagen.style, {
      width: `${radio * 3.2}px`,
      height: `${radio * 3.2}px`,
      left: `${centro.x - radio * 1.6}px`,
      top: `${centro.y - radio * 1.6}px`,
    });
    const escena = this.escena3d;
    if (escena) {
      escena.ajustar(this.ancho, this.alto);
      escena.colocarEsfera(centro.x, centro.y, radio);
      if (this.fase === "reposo") escena.escalarEsfera(radio);
    }
    this.porPintar = 3;
    if (this.mapa) {
      this.disposicion = disponer(this.mapa.mapa, this.ancho, this.alto, modo);
      this.mapa.recolocar(this.disposicion, this.fase === "mapa");
      this.raiz.style.setProperty("--d", `${this.disposicion.d}px`);
      this.raiz.style.setProperty("--ancho-txt", `${this.disposicion.tw}px`);
      const { x, y, w } = this.disposicion.mando;
      Object.assign(this.mando.style, { left: `${x}px`, top: `${y}px`, width: `${w}px` });
      // Si cambia el ancho, la escena se recoloca reconstruyendo el paso
      if (this.fase === "mapa" && this.motor.def && this.ancho !== this.anchoAnterior) {
        const jugando = this.motor.jugando;
        this.motor.ir(this.motor.i);
        this.motor.jugando = jugando;
      }
    }
    this.anchoAnterior = this.ancho;
  };

  private get geometria(): Escenario3d {
    return {
      escena: this.escena3d!,
      mapa: this.mapa!,
      modo: this.medidas.modo,
      centro: { x: this.ancho / 2, y: this.medidas.reposo / 2 },
      radio: this.medidas.radio,
      zona: this.disposicion!.zona,
    };
  }

  // ---------------- Bucle ----------------

  private arrancar = () => {
    if (this.destruido || this.fotograma || !this.visible || document.hidden) return;
    this.ultimo = performance.now();
    this.fotograma = requestAnimationFrame(this.cuadro);
  };

  private parar() {
    cancelAnimationFrame(this.fotograma);
    this.fotograma = 0;
  }

  private alCambiarVisibilidad = () => (document.hidden ? this.parar() : this.arrancar());

  private cuadro = (ahora: number) => {
    this.fotograma = requestAnimationFrame(this.cuadro);
    const dt = Math.min(0.05, (ahora - this.ultimo) / 1000);
    this.ultimo = ahora;
    const t = (ahora - this.t0) / 1000;
    const escena = this.escena3d;
    const reducido = this.opciones.reducido;

    if (this.fase === "reposo") {
      // La esfera respira
      if (escena && !reducido) escena.escalarEsfera(this.medidas.radio * (1 + Math.sin(ahora / 1700) * 0.008));
    } else if (this.fase === "transformando" && this.transformacion) {
      if (this.transformacion.actualizar(t)) this.terminar();
    } else if (this.fase === "volviendo" && this.vuelta) {
      if (this.vuelta.actualizar(t)) this.reiniciar();
    } else if (this.fase === "mapa") this.motor.tick(dt);

    if (!escena) return;
    if (reducido) {
      if (this.porPintar <= 0) return;
      this.porPintar--;
      escena.pintar(0, ahora / 1000);
    } else escena.pintar(dt, ahora / 1000);
    // El lienzo sustituye a la imagen fija en cuanto ha pintado
    if (!this.raiz.classList.contains("con-webgl")) this.raiz.classList.add("con-webgl");
  };

  private perderWebgl() {
    const escena = this.escena3d;
    this.escena3d = null;
    this.raiz.classList.remove("con-webgl");
    escena?.lienzo.remove();
    // Lo que estuviera en marcha termina sin movimiento
    if (this.fase === "transformando") this.mostrarFinal();
    else if (this.fase === "volviendo") this.reiniciar();
  }

  // ---------------- Transformación ----------------

  async iniciar(proceso: Proceso, nombre: string, tarea: string | null) {
    if (this.fase !== "reposo" || this.destruido) return;
    this.proceso = proceso;
    this.motor.tarea = tarea;
    this.mapa = new MapaVivo(this.raiz, this.capa, proceso.mapa, (id) => this.abrirDetalle(id));
    this.motor.entorno.mapa = this.mapa;
    this.fase = "transformando";
    this.medir();
    this.opciones.alCambiarFase("transformando");
    this.opciones.anunciar(`${nombre}. Construyendo el mapa de automatización.`);
    this.mostrarEscenario();
    // Si Three.js aún está llegando, se espera
    const escena = this.escena3d === undefined ? await this.cargando : this.escena3d;
    if (this.destruido || this.fase !== "transformando") return;
    if (this.opciones.reducido || !escena) {
      this.mostrarFinal();
      return;
    }
    this.transformacion = new Transformacion(this.geometria, () => this.abrirEscena());
    this.t0 = performance.now();
  }

  // Si el escenario no se ve entero, la página se desplaza para enseñarlo
  private mostrarEscenario() {
    const caja = this.raiz.getBoundingClientRect();
    const sobra = window.innerHeight - NAVEGACION - caja.height;
    if (caja.top >= NAVEGACION && caja.bottom <= window.innerHeight) return;
    window.scrollBy({
      top: caja.top - NAVEGACION - Math.max(8, Math.min(sobra / 2, 40)),
      behavior: this.opciones.reducido ? "auto" : "smooth",
    });
  }

  private abrirEscena() {
    if (!this.proceso) return;
    this.escenaEl.classList.remove("saliendo");
    this.motor.cargar(ESCENARIOS[this.proceso.id], this.proceso.ejemplos, this.motor.tarea);
    this.motor.ir(0);
    this.mando.classList.add("ver");
  }

  private mostrarFinal() {
    const escena = this.escena3d;
    if (escena) {
      escena.borrarOrbes();
      escena.esferaVisible = false;
      escena.brilloHalo = 0;
    }
    this.raiz.classList.add("sin-esfera");
    const mapa = this.mapa!;
    for (const enlace of mapa.enlaces) {
      enlace.prog = 1;
      mapa.mostrarRama(enlace, true);
    }
    mapa.recolocar(this.disposicion!, true);
    for (const nodo of mapa.mapa.nodos) mapa.formar(nodo.id);
    this.abrirEscena();
    this.terminar();
  }

  private terminar() {
    this.transformacion = null;
    this.fase = "mapa";
    this.raiz.classList.add("sin-esfera");
    this.porPintar = 3;
    this.opciones.alCambiarFase("mapa");
    const titulos = this.mapa!.mapa.nodos.map((n) => n.titulo).join(", ");
    this.opciones.anunciar(
      `Mapa listo: ${titulos}. La demostración empieza ahora; pulsa cualquier paso para ver su explicación.`,
    );
    this.motor.empezar(0.7);
  }

  // ---------------- Vuelta a la esfera ----------------

  deshacer() {
    if (this.fase !== "mapa") return;
    this.cerrarDetalle(true);
    this.motor.detener();
    this.mando.classList.remove("ver");
    this.escenaEl.classList.add("saliendo");
    this.mapa?.limpiar();
    this.fase = "volviendo";
    this.opciones.alCambiarFase("volviendo");
    this.mostrarEscenario();
    if (this.opciones.reducido || !this.escena3d) {
      this.reiniciar();
      return;
    }
    this.raiz.classList.remove("sin-esfera");
    this.vuelta = new Vuelta(this.geometria);
    this.t0 = performance.now();
  }

  private reiniciar() {
    this.fase = "reposo";
    this.vuelta = null;
    this.proceso = null;
    this.motor.detener();
    this.motor.limpiarEscena();
    this.mando.classList.remove("ver");
    this.escenaEl.classList.remove("saliendo");
    this.raiz.classList.remove("sin-esfera", "en-demo");
    const escena = this.escena3d;
    if (escena) {
      escena.borrarOrbes();
      escena.esferaVisible = true;
      const u = escena.uniformes;
      u.uE.value = 0;
      u.uC.value = 0;
      u.uAmp.value = 0.008;
      escena.brilloHalo = 0.2;
    }
    this.mapa?.destruir();
    this.mapa = null;
    this.motor.entorno.mapa = null;
    this.disposicion = null;
    this.medir();
    this.opciones.alCambiarFase("reposo");
  }

  // ---------------- Explicación de un nodo ----------------

  private abrirDetalle(id: string) {
    if (this.fase !== "mapa" || !this.mapa || !this.disposicion) return;
    if (this.elegido === id) {
      this.cerrarDetalle();
      return;
    }
    this.cerrarDetalle(true);
    this.elegido = id;
    this.motor.elegido = id;
    const mapa = this.mapa;
    const nodo = mapa.mapa.nodos.find((n) => n.id === id)!;
    mapa.destacar(id);
    // La escena salta al momento de ese paso (cambiando de ejemplo si hace
    // falta)
    const salto = this.motor.saltarA(id);
    const ejemplos = this.proceso!.ejemplos;
    const detalle = elemento("div", "detalle");
    detalle.setAttribute("role", "dialog");
    detalle.setAttribute("aria-label", nodo.titulo);
    detalle.append(
      elemento(
        "small",
        "",
        salto ? `${ejemplos[salto.ejemplo]} · Paso ${salto.paso + 1} de ${salto.total}` : "Camino alternativo",
      ),
      elemento("h3", "", nodo.titulo),
      elemento("p", "", nodo.detalle),
    );
    const cerrar = elemento("button", "cerrar");
    cerrar.setAttribute("type", "button");
    cerrar.setAttribute("aria-label", "Cerrar explicación");
    cerrar.innerHTML = ICONO_CERRAR;
    cerrar.addEventListener("click", () => this.cerrarDetalle());
    detalle.append(cerrar);
    detalle.addEventListener("click", (evento) => evento.stopPropagation());
    this.raiz.append(detalle);
    this.detalle = detalle;

    const { d, modo } = this.disposicion;
    const n = mapa.punto(id);
    const w = detalle.offsetWidth;
    const h = detalle.offsetHeight;
    let x: number;
    let y: number;
    if (modo === "lado") {
      x = nodo.alternativo ? n.x - w / 2 : n.x + d / 2 + 12;
      y = n.y + d / 2 + 10;
      if (y + h > this.alto - 8) y = n.y - d / 2 - h - 10;
    } else {
      x = (this.ancho - w) / 2;
      y = 132;
    }
    x = Math.max(16, Math.min(this.ancho - w - 16, x));
    y = Math.max(8, y);
    detalle.style.setProperty("--x", `${x}px`);
    detalle.style.setProperty("--y", `${y}px`);
    requestAnimationFrame(() => this.detalle?.classList.add("visible"));
    cerrar.focus({ preventScroll: true });
  }

  private cerrarDetalle(silencioso = false) {
    if (!this.elegido) return;
    const volverA = this.mapa?.nodos[this.elegido];
    this.elegido = null;
    this.motor.elegido = null;
    this.mapa?.destacar(null);
    this.detalle?.remove();
    this.detalle = null;
    if (!silencioso) volverA?.focus({ preventScroll: true });
  }

  private alPulsarFuera = () => this.cerrarDetalle();
  private alPulsarMando = (evento: Event) => {
    evento.stopPropagation();
    this.cerrarDetalle(true);
  };
  private alPulsarTecla = (evento: KeyboardEvent) => {
    if (evento.key === "Escape") this.cerrarDetalle();
  };

  destruir() {
    this.destruido = true;
    this.parar();
    this.observadorTamano.disconnect();
    this.observadorVista.disconnect();
    this.raiz.removeEventListener("click", this.alPulsarFuera);
    this.mando.removeEventListener("click", this.alPulsarMando);
    window.removeEventListener("keydown", this.alPulsarTecla);
    window.removeEventListener("resize", this.medir);
    document.removeEventListener("visibilitychange", this.alCambiarVisibilidad);
    this.motor.detener();
    this.mapa?.destruir();
    this.escena3d?.destruir();
    this.escena3d = null;
    this.raiz.replaceChildren();
    this.raiz.removeAttribute("style");
    this.raiz.className = this.raiz.className
      .split(" ")
      .filter((c) => !["pila", "lado", "con-webgl", "sin-esfera", "en-demo"].includes(c))
      .join(" ");
  }
}
