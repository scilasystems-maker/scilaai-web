import { interpretar } from "./acciones";
import {
  Fundido,
  Seda,
  Transformacion,
  Vuelta,
  escenaQuieta,
  escenaReposo,
  escenaTransformacion,
  relojExtra,
  type Animacion,
  type EstadoEscena,
} from "./coreografia";
import {
  CAJA_COMPACTA,
  disponer,
  medir,
  type Disposicion,
  type Medidas,
  type Punto,
} from "./disposicion";
import { ESCENARIOS } from "./escenarios";
import type { Bordes, Escena3d } from "./escena3d";
import type { Proceso } from "./esquema";
import { MapaVivo } from "./mapa";
import { Motor, elemento } from "./motor";
import { construirParticulas } from "./particulas";

// Escenario de Scila Intelligent: la esfera y la tinta (WebGL), el mapa y
// la escena viva. React solo pinta el contenedor; todo lo de dentro se
// gestiona aquí, fuera de React, porque cambia en cada cuadro.
//
// reposo → transformando → mapa (los dos ejemplos en bucle) → volviendo → reposo
//
// En reposo, el escenario es la caja de la esfera de seda; al transformarse,
// la esfera pasa a ser el eclipse de giro-tinta.html (ver coreografia.ts).

export type Fase = "reposo" | "transformando" | "mapa" | "volviendo";

export type Opciones = {
  reducido: boolean;
  // Imagen fija de la esfera en reposo: mientras carga WebGL o si no hay
  imagenEclipse: string;
  alCambiarFase: (fase: Fase) => void;
  anunciar: (texto: string) => void;
};

// Lo que tapa la navegación fija
const NAVEGACION = 88;
// Margen en que la luz se apaga antes de un borde del lienzo
const BORDE = 48;
// Durante la transformación el lienzo sobresale por encima del escenario:
// las órbitas de la tinta suben más allá de él (sobre todo en móvil, con el
// mapa en una franja arriba)
const EXTRA = 96;
// Tramos en que se muestrea la curva de cada conexión
const MUESTRAS = 64;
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
  // La transformación, la vuelta o un fundido, y su segundo. Los relojes
  // solo avanzan con la escena en pantalla.
  private animacion: Animacion | null = null;
  private t = 0;
  // Segundos desde que empezó la transformación: el tiempo de la tinta
  private tt = 0;
  // Reloj de la luz del eclipse (quieto con movimiento reducido) y la esfera
  // en reposo, de seda
  private relojEclipse = 0;
  private seda: Seda;
  // La caja de la esfera, compacta en móvil
  private compacta = window.matchMedia(CAJA_COMPACTA);
  // La tinta se rehace en el cuadro siguiente si cambian el mapa o el
  // escenario
  private tintaPendiente = false;
  private claveTinta = "";
  private ultimo = 0;
  private pintado = 0;
  private fotograma = 0;
  // La sección se ve si asoma el escenario o el lienzo, que durante la
  // transformación sobresale por arriba y puede verse solo él
  private visible = false;
  private vistos = new Set<Element>();
  // Cuadros que hay que pintar sí o sí tras un cambio (varios: el
  // posprocesado se reajusta al segundo). Con movimiento reducido solo se
  // pinta entonces.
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
    this.seda = new Seda(opciones.reducido);
    this.imagen = document.createElement("img");
    this.imagen.className = "eclipse-fijo";
    this.imagen.src = opciones.imagenEclipse;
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

    this.medidas = medir(raiz.clientWidth || 1, window.innerHeight, this.compacta.matches);
    this.medir();

    raiz.addEventListener("click", this.alPulsarFuera);
    this.mando.addEventListener("click", this.alPulsarMando);
    window.addEventListener("keydown", this.alPulsarTecla);
    window.addEventListener("resize", this.medir);
    document.addEventListener("visibilitychange", this.alCambiarVisibilidad);
    this.observadorTamano = new ResizeObserver(this.medir);
    this.observadorTamano.observe(raiz);
    this.observadorVista = new IntersectionObserver((entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (isIntersecting) this.vistos.add(target);
        else this.vistos.delete(target);
      }
      this.alCambiarVista();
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
        this.observadorVista.observe(escena.lienzo);
        return escena;
      })
      .catch(() => null)
      .then((escena) => {
        this.escena3d = escena;
        if (escena) this.medir();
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
    this.medidas = medir(this.ancho, window.innerHeight, this.compacta.matches);
    const { modo, reposo, conMapa, radio } = this.medidas;
    this.alto = this.fase === "reposo" ? reposo : conMapa;
    if (Math.abs(this.raiz.clientHeight - this.alto) > 0.5) this.raiz.style.height = `${this.alto}px`;
    this.raiz.classList.toggle("pila", modo === "pila");
    this.raiz.classList.toggle("lado", modo === "lado");
    // La imagen cubre toda la luz de la esfera (2,4 radios)
    const centro = this.centro;
    Object.assign(this.imagen.style, {
      width: `${radio * 4.8}px`,
      height: `${radio * 4.8}px`,
      left: `${centro.x - radio * 2.4}px`,
      top: `${centro.y - radio * 2.4}px`,
    });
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
      // Si el mapa se ha movido, la tinta cambia de destino
      const clave = `${this.ancho}|${this.alto}|${centro.y}|${this.medidas.particulas}`;
      if (clave !== this.claveTinta) {
        this.claveTinta = clave;
        this.tintaPendiente = true;
      }
    }
    const extra = this.fase === "transformando" && !this.opciones.reducido ? EXTRA : 0;
    this.raiz.style.setProperty("--extra", `${extra}px`);
    this.escena3d?.ajustar({ ancho: this.ancho, alto: this.alto, extra, centro, radio, bordes: this.bordes(extra) });
    this.anchoAnterior = this.ancho;
  };

  // Centro de la esfera: el de su caja (el escenario en reposo), desplazado
  // un 6 % de su alto hacia arriba, como en la referencia. No se mueve al
  // crecer el escenario con el mapa.
  private get centro(): Punto {
    return { x: this.ancho / 2, y: this.medidas.reposo * 0.44 };
  }

  // La luz se apaga antes de los bordes del lienzo que no coinciden con los
  // de la pantalla: así no se ve dónde termina. Arriba, sin llegar a la
  // tinta del primer nodo (su anillo llega a 1,3 radios).
  private bordes(extra: number): Bordes {
    const caja = this.raiz.getBoundingClientRect();
    const lateral = caja.left > 0.5 || caja.right < document.documentElement.clientWidth - 0.5 ? BORDE : 0;
    let arriba = BORDE;
    if (this.disposicion) {
      const primero = Math.min(...Object.values(this.disposicion.nodos).map((n) => n.y));
      arriba = Math.max(8, Math.min(BORDE, extra + primero - this.disposicion.d * 0.65 - 4));
    }
    return { izquierda: lateral, derecha: lateral, arriba, abajo: BORDE };
  }

  // La tinta del mapa real: un anillo alrededor del orbe de cada nodo y la
  // curva de cada conexión. Sus destinos se miden desde el centro del mapa
  // (la y hacia arriba), adonde viaja el disco al abrirse.
  private rehacerTinta() {
    const escena = this.escena3d;
    const mapa = this.mapa;
    const disposicion = this.disposicion;
    if (!escena || !mapa || !disposicion || this.opciones.reducido) return;
    const posiciones = Object.values(disposicion.nodos);
    const xs = posiciones.map((n) => n.x);
    const ys = posiciones.map((n) => n.y);
    const m = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
    const nodos = mapa.mapa.nodos.map(({ id }) => {
      const n = disposicion.nodos[id];
      return { x: n.x - m.x, y: m.y - n.y, nivel: n.nivel };
    });
    const enlaces = mapa.enlaces.map((enlace) => {
      const muestras = mapa.recorrido(enlace, MUESTRAS);
      const puntos = new Float32Array(muestras.length * 2);
      muestras.forEach(({ x, y }, i) => {
        puntos[i * 2] = x - m.x;
        puntos[i * 2 + 1] = m.y - y;
      });
      const nivel = Math.max(disposicion.nodos[enlace.desde].nivel, disposicion.nodos[enlace.hasta].nivel);
      return { puntos, nivel };
    });
    const c = this.centro;
    escena.ponerParticulas(
      construirParticulas(
        { nodos, radioNodo: disposicion.d / 2, enlaces, alcance: Math.max(this.ancho, this.alto) },
        this.medidas.particulas,
      ),
      // El centro del mapa en coordenadas del mundo (origen en el eclipse)
      { x: m.x - c.x, y: c.y - m.y },
    );
  }

  // ---------------- Bucle ----------------

  // Fuera de pantalla todo se pausa: el bucle (y con él los relojes de la
  // transformación, la vuelta, la demostración, la luz del eclipse y la
  // seda) y las animaciones CSS del escenario (clase pausa). Al volver, sigue
  // donde estaba.
  private alCambiarVista() {
    this.visible = this.vistos.size > 0;
    this.raiz.classList.toggle("pausa", !this.visible);
    if (this.visible) this.arrancar();
    else this.parar();
  }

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
    const reducido = this.opciones.reducido;

    if (this.fase !== "reposo") this.tt += dt;
    if (this.animacion) {
      this.t += dt;
      if (this.animacion.actualizar(this.t)) {
        if (this.fase === "transformando") this.terminar();
        else this.reiniciar();
      }
    } else if (this.fase === "mapa") this.motor.tick(dt);

    const escena = this.escena3d;
    if (!escena) return;
    if (this.tintaPendiente) {
      this.tintaPendiente = false;
      this.rehacerTinta();
    }
    // La esfera de seda: su fundido, su reloj y el anillo que se aviva
    const cambiaSeda = this.seda.avanzar(dt, this.fase === "reposo");
    if (reducido) {
      // Solo se pinta mientras algo cambia
      if (this.animacion) this.porPintar = 3;
      else if (cambiaSeda) this.porPintar = Math.max(this.porPintar, 1);
      if (this.porPintar <= 0) return;
      this.porPintar--;
    } else {
      this.relojEclipse += dt * 0.9;
      // Con el mapa formado solo cambian el grano y el brillo de la tinta
      // posada: basta con 30 cuadros por segundo
      if (this.fase === "mapa" && this.porPintar <= 0 && ahora - this.pintado < 30) return;
      this.porPintar = Math.max(0, this.porPintar - 1);
    }
    this.pintado = ahora;
    escena.fijar(this.estadoEscena(), this.seda);
    escena.pintar(reducido ? 0 : ahora / 1000);
    // El lienzo sustituye a la imagen fija en cuanto ha pintado
    if (!this.raiz.classList.contains("con-webgl")) this.raiz.classList.add("con-webgl");
  };

  private estadoEscena(): EstadoEscena {
    const reloj = this.relojEclipse;
    if (this.animacion) return this.animacion.escena(this.t, reloj);
    // Con el mapa formado, la tinta posada sigue ahí, tenue
    if (this.fase === "mapa") {
      return this.opciones.reducido ? escenaQuieta(1, reloj) : escenaTransformacion(this.tt, reloj);
    }
    return escenaReposo(reloj);
  }

  private perderWebgl() {
    const escena = this.escena3d;
    this.escena3d = null;
    this.raiz.classList.remove("con-webgl");
    if (escena) {
      escena.lienzo.remove();
      this.observadorVista.unobserve(escena.lienzo);
      this.vistos.delete(escena.lienzo);
      this.alCambiarVista();
    }
    // Lo que estuviera en marcha termina sin movimiento
    if (this.fase === "transformando") this.mostrarFinal();
    else if (this.fase === "volviendo") this.reiniciar();
  }

  // ---------------- La esfera en reposo ----------------

  // El anillo se aviva en la parte que mira al proceso señalado (el centro
  // de su pastilla, en coordenadas de la ventana); null: ninguno
  senalar(punto: Punto | null) {
    if (!punto) {
      this.seda.senalar(null);
      return;
    }
    const caja = this.raiz.getBoundingClientRect();
    const c = this.centro;
    this.seda.senalar(Math.atan2(caja.top + c.y - punto.y, punto.x - caja.left - c.x));
  }

  // ---------------- Transformación ----------------

  async iniciar(proceso: Proceso, nombre: string, tarea: string | null) {
    if (this.fase !== "reposo" || this.destruido) return;
    // Al elegir, el anillo destella mientras la seda se funde con el eclipse
    this.seda.destello();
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
    if (this.destruido || this.fase !== "transformando" || !this.mapa) return;
    if (!escena) {
      this.mostrarFinal();
      return;
    }
    this.animacion = this.opciones.reducido
      ? new Fundido(this.mapa, true, () => this.abrirEscena())
      : new Transformacion(this.mapa, () => this.abrirEscena());
    this.t = 0;
    this.tt = 0;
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

  // Sin WebGL (o si se pierde a mitad), el mapa aparece ya formado
  private mostrarFinal() {
    this.raiz.classList.add("sin-eclipse");
    const mapa = this.mapa!;
    for (const enlace of mapa.enlaces) {
      enlace.prog = 1;
      mapa.mostrarRama(enlace, true);
    }
    mapa.recolocar(this.disposicion!, true);
    for (const nodo of mapa.mapa.nodos) mapa.formar(nodo.id);
    mapa.opacidad(1);
    this.abrirEscena();
    this.terminar();
  }

  private terminar() {
    this.animacion = null;
    this.fase = "mapa";
    this.raiz.classList.add("sin-eclipse");
    // El lienzo deja de sobresalir (en este mismo cuadro)
    this.medir();
    this.opciones.alCambiarFase("mapa");
    const titulos = this.mapa!.mapa.nodos.map((n) => n.titulo).join(", ");
    this.opciones.anunciar(
      `Mapa listo: ${titulos}. La demostración empieza ahora; pulsa cualquier paso para ver su explicación.`,
    );
    this.motor.empezar(0.7);
  }

  // ---------------- Vuelta al eclipse ----------------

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
    if (!this.escena3d || !this.mapa) {
      this.reiniciar();
      return;
    }
    this.raiz.classList.remove("sin-eclipse");
    this.animacion = this.opciones.reducido ? new Fundido(this.mapa, false) : new Vuelta(this.mapa, this.tt);
    this.t = 0;
  }

  private reiniciar() {
    this.fase = "reposo";
    this.animacion = null;
    this.proceso = null;
    this.motor.detener();
    this.motor.limpiarEscena();
    this.mando.classList.remove("ver");
    this.escenaEl.classList.remove("saliendo");
    this.raiz.classList.remove("sin-eclipse", "en-demo");
    // La luz del eclipse sigue donde estaba (giró más deprisa durante la
    // transformación)
    if (!this.opciones.reducido) this.relojEclipse += relojExtra(this.tt);
    this.tt = 0;
    this.escena3d?.ponerParticulas(null);
    this.claveTinta = "";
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
      .filter((c) => !["pila", "lado", "con-webgl", "sin-eclipse", "en-demo", "pausa"].includes(c))
      .join(" ");
  }
}
