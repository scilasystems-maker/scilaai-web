import { curva, type Disposicion, type Punto } from "./disposicion";
import type { Mapa } from "./esquema";
import { iconoSvg } from "./iconos";

// El mapa del proceso en el escenario: las conexiones (SVG), el nombre de
// cada rama y los nodos (botones). Las clases las define
// Escenario.module.css dentro del escenario.

const SVG = "http://www.w3.org/2000/svg";

export type EnlaceVivo = {
  desde: string;
  hasta: string;
  rama?: string;
  degradado: SVGLinearGradientElement;
  halo: SVGPathElement;
  trazo: SVGPathElement;
  etiqueta: HTMLSpanElement | null;
  largo: number;
  // Parte dibujada, de 0 a 1
  prog: number;
};

let instancias = 0;

export class MapaVivo {
  readonly svg: SVGSVGElement;
  readonly senal: SVGCircleElement;
  readonly enlaces: EnlaceVivo[] = [];
  readonly nodos: Record<string, HTMLButtonElement> = {};
  private lineas: SVGGElement;
  private temporizadores = new Map<string, number>();
  disposicion: Disposicion | null = null;

  constructor(
    escenario: HTMLElement,
    private capa: HTMLElement,
    readonly mapa: Mapa,
    alPulsar: (id: string) => void,
  ) {
    const prefijo = `si${++instancias}`;
    this.svg = document.createElementNS(SVG, "svg");
    this.svg.setAttribute("class", "conexiones");
    this.svg.setAttribute("aria-hidden", "true");
    this.svg.innerHTML = `<defs><filter id="${prefijo}-desenfoque" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter><filter id="${prefijo}-brillo" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g></g><circle r="4.5" fill="#fff" opacity="0" filter="url(#${prefijo}-brillo)"/>`;
    this.lineas = this.svg.querySelector("g")!;
    this.senal = this.svg.querySelector("circle")!;
    escenario.insertBefore(this.svg, capa);

    mapa.enlaces.forEach(({ desde, hasta, rama }, i) => {
      const degradado = document.createElementNS(SVG, "linearGradient");
      degradado.id = `${prefijo}-g${i}`;
      degradado.setAttribute("gradientUnits", "userSpaceOnUse");
      degradado.innerHTML =
        '<stop offset="0" style="stop-color: var(--color-lila)"/><stop offset="1" style="stop-color: var(--color-cian)"/>';
      const trazar = (clase: string) => {
        const camino = document.createElementNS(SVG, "path");
        camino.setAttribute("class", clase);
        camino.setAttribute("stroke", `url(#${degradado.id})`);
        if (clase === "halo") camino.setAttribute("filter", `url(#${prefijo}-desenfoque)`);
        return camino;
      };
      const halo = trazar("halo");
      const trazo = trazar("trazo");
      this.lineas.append(degradado, halo, trazo);
      let etiqueta: HTMLSpanElement | null = null;
      if (rama) {
        etiqueta = document.createElement("span");
        etiqueta.className = "rama";
        etiqueta.textContent = rama;
        capa.append(etiqueta);
      }
      this.enlaces.push({ desde, hasta, rama, degradado, halo, trazo, etiqueta, largo: 0, prog: 0 });
    });

    for (const nodo of mapa.nodos) {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.className = nodo.alternativo ? "nodo alt" : "nodo";
      boton.setAttribute("aria-label", `${nodo.titulo}. ${nodo.subtitulo}`);
      boton.innerHTML = `<span class="orbe">${iconoSvg(nodo.icono)}</span><span class="txt"><span class="tit"></span><span class="sub"></span></span>`;
      boton.querySelector(".tit")!.textContent = nodo.titulo;
      boton.querySelector(".sub")!.textContent = nodo.subtitulo;
      boton.addEventListener("click", (evento) => {
        evento.stopPropagation();
        alPulsar(nodo.id);
      });
      capa.append(boton);
      this.nodos[nodo.id] = boton;
    }
  }

  punto(id: string): Punto {
    const nodo = this.disposicion?.nodos[id];
    return nodo ? { x: nodo.x, y: nodo.y } : { x: 0, y: 0 };
  }

  // Coloca nodos y conexiones según la disposición. completo: las
  // conexiones enteras; si no, lo que lleven dibujado.
  recolocar(disposicion: Disposicion, completo: boolean) {
    this.disposicion = disposicion;
    for (const [id, boton] of Object.entries(this.nodos)) {
      const { x, y } = disposicion.nodos[id];
      boton.style.setProperty("--x", `${x - disposicion.d / 2}px`);
      boton.style.setProperty("--y", `${y - disposicion.d / 2}px`);
    }
    for (const enlace of this.enlaces) {
      const a = this.punto(enlace.desde);
      const b = this.punto(enlace.hasta);
      const d = curva(a, b, disposicion.modo);
      enlace.halo.setAttribute("d", d);
      enlace.trazo.setAttribute("d", d);
      enlace.degradado.setAttribute("x1", `${a.x}`);
      enlace.degradado.setAttribute("y1", `${a.y}`);
      enlace.degradado.setAttribute("x2", `${b.x}`);
      enlace.degradado.setAttribute("y2", `${b.y}`);
      enlace.largo = enlace.trazo.getTotalLength();
      if (completo) enlace.prog = 1;
      for (const camino of [enlace.halo, enlace.trazo]) {
        camino.style.strokeDasharray = `${enlace.largo}`;
        camino.style.strokeDashoffset = `${enlace.largo * (1 - enlace.prog)}`;
      }
      if (enlace.etiqueta) {
        // La rama del camino alternativo se nombra junto a su tramo
        const lateral = disposicion.nodos[enlace.hasta].alternativo;
        const m = enlace.trazo.getPointAtLength(enlace.largo * (lateral ? 0.6 : 0.5));
        enlace.etiqueta.classList.toggle("der", lateral);
        enlace.etiqueta.style.setProperty("--x", `${m.x - (lateral ? 10 : 0)}px`);
        enlace.etiqueta.style.setProperty("--y", `${m.y}px`);
      }
    }
  }

  // Dibuja la conexión hasta k (de 0 a 1)
  avance(enlace: EnlaceVivo, k: number) {
    if (enlace.prog === k) return;
    enlace.prog = k;
    const resto = `${enlace.largo * (1 - k)}`;
    enlace.halo.style.strokeDashoffset = resto;
    enlace.trazo.style.strokeDashoffset = resto;
  }

  // Puntos de la curva real de la conexión, a intervalos iguales de su
  // longitud (n tramos)
  recorrido(enlace: EnlaceVivo, n: number): Punto[] {
    const puntos: Punto[] = [];
    for (let i = 0; i <= n; i++) {
      const { x, y } = enlace.trazo.getPointAtLength((enlace.largo * i) / n);
      puntos.push({ x, y });
    }
    return puntos;
  }

  // El mapa entero se funde (1: a la vista)
  opacidad(valor: number) {
    const opacidad = valor >= 1 ? "" : `${valor}`;
    this.svg.style.opacity = opacidad;
    this.capa.style.opacity = opacidad;
  }

  mostrarRama(enlace: EnlaceVivo, visible: boolean) {
    enlace.etiqueta?.classList.toggle("visible", visible);
  }

  formar(id: string, visible = true) {
    this.nodos[id]?.classList.toggle("visible", visible);
  }

  // Estado de la demostración: lo recorrido, el paso activo y la conexión
  // que lleva a él
  pintar(camino: readonly string[], i: number, viajando: boolean) {
    this.capa.parentElement?.classList.add("en-demo");
    this.svg.classList.add("en-demo");
    for (const [id, boton] of Object.entries(this.nodos)) {
      const k = camino.indexOf(id);
      boton.classList.toggle("hecho", k >= 0 && k < i);
      boton.classList.toggle("activo", k === i && !viajando);
    }
    for (const enlace of this.enlaces) {
      const ka = camino.indexOf(enlace.desde);
      const kb = camino.indexOf(enlace.hasta);
      const recorrido = ka >= 0 && kb === ka + 1 && (kb < i || (kb === i && !viajando));
      enlace.halo.classList.toggle("recorrido", recorrido);
      enlace.trazo.classList.toggle("recorrido", recorrido);
    }
  }

  limpiar() {
    this.capa.parentElement?.classList.remove("en-demo");
    this.svg.classList.remove("en-demo");
    for (const boton of Object.values(this.nodos)) boton.classList.remove("hecho", "activo");
    for (const enlace of this.enlaces) {
      enlace.halo.classList.remove("recorrido");
      enlace.trazo.classList.remove("recorrido");
    }
  }

  // Al elegir un nodo: él y sus vecinos quedan a la vista; el resto se atenúa
  destacar(id: string | null) {
    const conectado = (a: string, b: string) =>
      this.enlaces.some((e) => (e.desde === a && e.hasta === b) || (e.desde === b && e.hasta === a));
    for (const [k, boton] of Object.entries(this.nodos)) {
      boton.classList.toggle("atenuado", id !== null && k !== id && !conectado(id, k));
      boton.classList.toggle("elegido", k === id);
    }
    this.svg.classList.toggle("atenuado", id !== null);
    for (const enlace of this.enlaces) {
      const activo = id !== null && (enlace.desde === id || enlace.hasta === id);
      enlace.halo.classList.toggle("destacado", activo);
      enlace.trazo.classList.toggle("destacado", activo);
    }
  }

  // El nodo recibe: su icono se ilumina un momento
  pulso(id: string) {
    const boton = this.nodos[id];
    if (!boton) return;
    boton.classList.add("recibe");
    window.clearTimeout(this.temporizadores.get(id));
    this.temporizadores.set(
      id,
      window.setTimeout(() => boton.classList.remove("recibe"), 650),
    );
  }

  destruir() {
    for (const t of this.temporizadores.values()) window.clearTimeout(t);
    this.capa.parentElement?.classList.remove("en-demo");
    this.svg.remove();
    this.capa.replaceChildren();
    this.capa.style.opacity = "";
  }
}
