import { entraSale, rebote, sat } from "./curvas";
import type { Caja, Disposicion, Punto } from "./disposicion";
import type { Accion, Ejemplo, Texto } from "./escenarios/tipos";
import type { EnlaceVivo, MapaVivo } from "./mapa";

// Motor de las escenas de Scila Intelligent. Tiene su propio reloj, que
// solo avanza mientras se reproduce: todo (movimientos, escritura, destellos)
// se mide con él. Saltar a un paso reconstruye la escena al instante
// aplicando los anteriores. Las acciones de cada paso las interpreta
// acciones.ts.

// Un elemento que flota en la escena, sin contenedor: posición, opacidad,
// escala y un leve giro 3D
export class Pieza {
  x = 0;
  y = 0;
  o = 0;
  s = 1;
  ry = 0;
  constructor(readonly el: HTMLElement) {}
  aplicar() {
    this.el.style.transform = `translate3d(${this.x}px, ${this.y}px, 0) rotateY(${this.ry}deg) scale(${this.s})`;
    this.el.style.opacity = `${this.o}`;
  }
  get ancho() {
    return this.el.offsetWidth;
  }
  get alto() {
    return this.el.offsetHeight;
  }
}

// Luz compartida entre un nodo y un elemento
type Vinculo = { nodo?: string; pieza?: Pieza; fijo: boolean; fuera: boolean };

type Tween = { ini: number; dur: number; fn: (p: number) => void };

type Mover = { o?: number; s?: number; ry?: number; arco?: number; ease?: (x: number) => number; fin?: () => void };

export type Entorno = {
  escenario: HTMLElement;
  escena: HTMLElement;
  // El mapa del proceso en curso (ninguno en reposo)
  mapa: MapaVivo | null;
  rotulo: HTMLElement;
  reducido: boolean;
  medidas: () => { ancho: number; alto: number; disposicion: Disposicion };
  anunciar: (texto: string) => void;
};

// Crea un elemento con clases y, opcionalmente, texto
export function elemento(etiqueta: string, clases = "", texto?: string) {
  const el = document.createElement(etiqueta);
  if (clases) el.className = clases;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// Texto con resaltados (<mark>, que la IA enciende después) y negritas
export function pintarTexto(destino: HTMLElement, texto: Texto) {
  for (const trozo of typeof texto === "string" ? [texto] : texto) {
    if (typeof trozo === "string") destino.append(trozo);
    else if ("marca" in trozo) destino.append(elemento("mark", "apagado", trozo.marca));
    else destino.append(elemento("b", "", trozo.negrita));
  }
  return destino;
}

export class Motor {
  // Ejemplos del proceso y el que se reproduce
  ejemplos: readonly [Ejemplo, Ejemplo] | null = null;
  titulos: readonly [string, string] = ["", ""];
  e = 0;
  i = 0;
  tarea: string | null = null;
  jugando = false;
  instante = false;
  // Nodo con la explicación abierta (la señal se atenúa)
  elegido: string | null = null;
  private reloj = 0;
  private ini = 0;
  private hechas = 0;
  private retardo = 0;
  private terminado = false;
  private fin = 0;
  private fundiendo = false;
  private viaje: EnlaceVivo | null = null;
  private tweens: Tween[] = [];
  readonly piezas = new Map<string, Pieza>();
  private objetos: Pieza[] = [];
  private vinculos = new Map<string, Vinculo>();
  private anonimos = 0;
  private etiquetas: Pieza[] = [];
  private etiquetaDe = new Map<string, Pieza>();
  private etiquetaMovil: Pieza | null = null;
  chatY = 0;

  constructor(
    readonly entorno: Entorno,
    private interpretar: (motor: Motor, accion: Accion) => void,
  ) {}

  private ejecutar(accion: Accion) {
    this.interpretar(this, accion);
  }

  private get mapa() {
    return this.entorno.mapa!;
  }

  get reducido() {
    return this.entorno.reducido;
  }
  get quieto() {
    return this.instante || this.entorno.reducido;
  }
  get def() {
    return this.ejemplos?.[this.e] ?? null;
  }
  get zona(): Caja {
    return this.entorno.medidas().disposicion.zona;
  }
  get disposicion() {
    return this.entorno.medidas().disposicion;
  }
  get movil() {
    return this.disposicion.modo === "pila";
  }

  // ---------------- Tiempo ----------------

  tw(dur: number, fn: (p: number) => void) {
    if (this.quieto) {
      fn(1);
      return;
    }
    this.tweens.push({ ini: this.reloj, dur, fn });
    fn(0);
  }

  private correrTweens() {
    const activos = this.tweens;
    this.tweens = [];
    for (const t of activos) {
      const p = t.dur > 0 ? sat((this.reloj - t.ini) / t.dur) : 1;
      t.fn(p);
      if (p < 1) this.tweens.push(t);
    }
  }

  // ---------------- Piezas ----------------

  crear(id: string | null, clases: string, ancho?: number) {
    const el = elemento("div", `obj ${clases}`);
    if (ancho) el.style.width = `${ancho}px`;
    const pieza = new Pieza(el);
    this.entorno.escena.append(el);
    pieza.aplicar();
    this.objetos.push(pieza);
    if (id) this.piezas.set(id, pieza);
    return pieza;
  }

  pieza(id: string) {
    return this.piezas.get(id) ?? null;
  }

  poner(p: Pieza, x: number, y: number, o = 1, s = 1, ry = 0) {
    Object.assign(p, { x, y, o, s, ry });
    p.aplicar();
  }

  mover(p: Pieza, x: number, y: number, dur: number, opc: Mover = {}) {
    const { x: x0, y: y0, o: o0, s: s0, ry: r0 } = p;
    const curva = opc.ease ?? entraSale;
    const o1 = opc.o ?? 1;
    const s1 = opc.s ?? 1;
    const r1 = opc.ry ?? 0;
    const arco = opc.arco ?? 0;
    this.tw(dur, (t) => {
      const k = curva(t);
      p.x = x0 + (x - x0) * k;
      p.y = y0 + (y - y0) * k - Math.sin(k * Math.PI) * arco;
      p.o = o1 >= o0 ? o0 + (o1 - o0) * Math.min(1, t * 2.2) : o0 + (o1 - o0) * k;
      p.s = s0 + (s1 - s0) * k;
      p.ry = r0 + (r1 - r0) * k;
      p.aplicar();
      if (t >= 1) opc.fin?.();
    });
  }

  // Aparece en su sitio como un popup: un pequeño rebote y una onda de luz
  aparecer(p: Pieza, x: number, y: number, dur = 0.9) {
    this.poner(p, x, y + 12, 0, 0.82);
    this.mover(p, x, y, dur, { ease: rebote });
    if (!this.quieto) p.el.classList.add("ping");
  }

  // Llega desde el lateral de la escena, con un giro que se endereza
  entrar(p: Pieza, x: number, y: number, dur = 1.6, ry = 0) {
    this.poner(p, this.entorno.medidas().ancho + 30, y + 16, 0, 0.94, -26);
    this.mover(p, x, y, dur, { arco: 16, ry });
  }

  // Surge del nodo que lo genera y viaja hasta su sitio
  brotar(p: Pieza, nodo: string, x: number, y: number, dur = 1.3) {
    const a = this.anclaNodo(nodo);
    this.poner(p, a.x, a.y - p.alto / 2, 0, 0.45);
    this.mover(p, x, y, dur, { arco: 12 });
  }

  desvanecer(p: Pieza, dur = 0.7) {
    this.mover(p, p.x, p.y - 6, dur, { o: 0, s: p.s, ry: p.ry });
  }

  // Añade un hijo con una entrada suave
  meter<T extends HTMLElement>(padre: HTMLElement, el: T) {
    el.classList.add("anim");
    const animar = !this.quieto;
    if (animar) el.classList.add("pre");
    padre.append(el);
    if (animar) {
      void el.offsetWidth;
      el.classList.remove("pre");
    }
    return el;
  }

  escribir(el: HTMLElement, texto: string, dur = 1.1) {
    el.classList.add("cursor");
    this.tw(dur, (p) => {
      el.textContent = texto.slice(0, Math.ceil(p * texto.length));
      if (p >= 1) el.classList.remove("cursor");
    });
  }

  // Un fragmento de texto se desprende y vuela a otro punto de la escena
  volarTexto(desde: HTMLElement, hacia: () => Punto, texto: string, dur: number, fin: () => void) {
    if (this.quieto) {
      fin();
      return;
    }
    const base = this.entorno.escenario.getBoundingClientRect();
    const a = desde.getBoundingClientRect();
    const vuelo = this.crear(null, "vuelo");
    vuelo.el.textContent = texto;
    this.poner(vuelo, a.left - base.left, a.top - base.top - 3, 1);
    const b = hacia();
    this.mover(vuelo, b.x, b.y, dur, {
      arco: 34,
      fin: () => {
        vuelo.el.remove();
        this.objetos = this.objetos.filter((o) => o !== vuelo);
        fin();
      },
    });
  }

  // ---------------- Posiciones ----------------

  // Punto del que surge lo que genera un nodo: al final de su texto (en
  // móvil, bajo el icono)
  anclaNodo(id: string): Punto {
    const { d } = this.disposicion;
    const n = this.mapa.punto(id);
    if (this.movil) return { x: n.x, y: n.y + d / 2 + 3 };
    const etiqueta = this.etiquetaDe.get(id);
    if (etiqueta && etiqueta.o > 0.05) return { x: etiqueta.x + etiqueta.ancho + 10, y: n.y };
    const boton = this.mapa.nodos[id];
    const ancho = Math.max(
      boton?.querySelector<HTMLElement>(".tit")?.offsetWidth ?? 0,
      boton?.querySelector<HTMLElement>(".sub")?.offsetWidth ?? 0,
    );
    return { x: n.x + d / 2 + 12 + ancho + 10, y: n.y };
  }

  // Columna junto a los nodos (escritorio) o parte alta de la zona (móvil)
  junto(id: string, p: Pieza): Punto {
    const z = this.zona;
    if (this.movil) return { x: z.x + (z.w - p.ancho) / 2, y: z.y + 4 };
    const { d, tw } = this.disposicion;
    const n = this.mapa.punto(id);
    const alto = this.entorno.medidas().alto;
    return { x: n.x + d / 2 + 12 + tw + 18, y: Math.max(14, Math.min(alto - 110 - p.alto, n.y - p.alto / 2)) };
  }

  // Coloca una burbuja en la conversación: el cliente a la izquierda; la IA
  // y el equipo, a la derecha
  enChat(p: Pieza, lado: "izq" | "der"): Punto {
    const z = this.zona;
    const punto = { x: lado === "izq" ? z.x : z.x + z.w - p.ancho, y: this.chatY };
    this.chatY += p.alto + 14;
    return punto;
  }

  // Indicación breve que surge junto a un nodo (en móvil, bajo la franja)
  etiqueta(nodo: string, id: string, clases: string, contenido: (el: HTMLElement) => void) {
    const p = this.crear(id, `etiqueta ${clases}`);
    contenido(p.el);
    this.etiquetaDe.set(nodo, p);
    this.etiquetas.push(p);
    const z = this.zona;
    if (this.movil) {
      if (this.etiquetaMovil) this.desvanecer(this.etiquetaMovil, 0.5);
      this.etiquetaMovil = p;
      p.el.style.maxWidth = `${z.w}px`;
      this.poner(p, z.x, 140, 0);
      this.mover(p, z.x, 132, 0.7);
    } else {
      const { d, tw } = this.disposicion;
      const n = this.mapa.punto(nodo);
      const x = n.x + d / 2 + 12 + tw + 18;
      p.el.style.maxWidth = `${Math.max(160, z.x - x - 18)}px`;
      const y = n.y - p.alto / 2;
      this.poner(p, x - 12, y, 0);
      this.mover(p, x, y, 0.8);
    }
    return p;
  }

  // ---------------- Luz compartida ----------------

  vincular(id: string | undefined, nodo: string | undefined, pieza: Pieza | null, fijo = false) {
    const existente = id ? this.vinculos.get(id) : undefined;
    if (existente) {
      this.destellar(existente);
      return;
    }
    if (!nodo && !pieza) return;
    const vinculo: Vinculo = { nodo, pieza: pieza ?? undefined, fijo, fuera: false };
    this.vinculos.set(id ?? `_${++this.anonimos}`, vinculo);
    pieza?.el.classList.add("vinculado");
    this.destellar(vinculo);
  }

  apagar(ids: readonly string[]) {
    for (const id of ids) {
      const vinculo = this.vinculos.get(id);
      if (vinculo) vinculo.fuera = true;
    }
  }

  // El nodo y el elemento se iluminan a la vez
  private destellar(vinculo: Vinculo) {
    if (this.quieto) return;
    if (vinculo.nodo) this.mapa.pulso(vinculo.nodo);
    const el = vinculo.pieza?.el;
    if (el) {
      el.classList.remove("luz");
      void el.offsetWidth;
      el.classList.add("luz");
    }
  }

  // Cuando una acción se completa, todo lo vinculado destella en cadena
  iluminar() {
    if (this.quieto) return;
    [...this.vinculos.values()]
      .filter((v) => !v.fuera)
      .forEach((v, i) => this.tw(i * 0.15, (k) => k >= 1 && this.destellar(v)));
  }

  // Al pasar de un paso a otro se retiran las indicaciones del anterior:
  // en cada momento solo se ve lo que está ocurriendo
  private cambioDePaso() {
    for (const v of this.vinculos.values()) if (!v.fijo) v.fuera = true;
    for (const o of this.objetos) o.el.classList.remove("vinculado");
    for (const v of this.vinculos.values()) if (v.fijo) v.pieza?.el.classList.add("vinculado");
    for (const e of this.etiquetas) this.desvanecer(e, 0.6);
    this.etiquetas = [];
    this.etiquetaDe.clear();
  }

  // ---------------- Reproducción ----------------

  cargar(ejemplos: readonly [Ejemplo, Ejemplo], titulos: readonly [string, string], tarea: string | null) {
    this.ejemplos = ejemplos;
    this.titulos = titulos;
    this.tarea = tarea;
    this.e = 0;
    this.reloj = 0;
  }

  limpiarEscena() {
    this.entorno.escena.replaceChildren();
    this.objetos = [];
    this.piezas.clear();
    this.vinculos.clear();
    this.etiquetas = [];
    this.etiquetaDe.clear();
    this.etiquetaMovil = null;
    this.tweens = [];
  }

  // Salta al paso i: reconstruye la escena aplicando al instante los
  // anteriores
  ir(i: number) {
    const def = this.def;
    if (!def) return;
    const { escena, rotulo } = this.entorno;
    const mapa = this.mapa;
    this.instante = true;
    escena.classList.add("instante");
    this.fin = 0;
    this.fundiendo = false;
    escena.classList.remove("saliendo");
    rotulo.style.opacity = "";
    this.limpiarEscena();
    this.chatY = this.zona.y + def.chat;
    for (let k = 0; k < i; k++) {
      for (const [, accion] of def.pasos[k].acciones) this.ejecutar(accion);
      this.cambioDePaso();
    }
    void escena.offsetWidth;
    escena.classList.remove("instante");
    this.instante = false;
    this.i = i;
    this.ini = this.reloj;
    this.hechas = 0;
    this.viaje = null;
    this.terminado = false;
    mapa.senal.setAttribute("opacity", "0");
    this.pintarMapa();
    mapa.pulso(def.pasos[i].nodo);
    this.rotular();
  }

  private avanzar() {
    const def = this.def!;
    const anterior = def.pasos[this.i].nodo;
    this.i++;
    this.cambioDePaso();
    const siguiente = def.pasos[this.i].nodo;
    this.hechas = 0;
    this.ini = this.reloj;
    this.viaje = this.reducido
      ? null
      : (this.mapa.enlaces.find((e) => e.desde === anterior && e.hasta === siguiente) ?? null);
    if (!this.viaje) this.mapa.pulso(siguiente);
    this.pintarMapa();
    this.rotular();
  }

  // Al terminar un ejemplo se queda unos segundos a la vista, se funde y
  // empieza el del otro camino
  private siguienteEjemplo() {
    this.e = (this.e + 1) % 2;
    this.ir(0);
    this.retardo = 0.4;
    this.entorno.anunciar(`Ejemplo ${this.e + 1} de 2: ${this.titulos[this.e]}.`);
  }

  tick(dt: number) {
    const def = this.def;
    if (!def || !this.jugando) return;
    if (this.retardo > 0) {
      this.retardo -= dt;
      return;
    }
    this.reloj += dt;
    const { escena, rotulo } = this.entorno;
    const mapa = this.mapa;
    if (this.terminado) {
      // Pausa final, fundido y cambio al otro ejemplo
      this.correrTweens();
      this.fin -= dt;
      if (this.fin < 1 && !this.fundiendo) {
        this.fundiendo = true;
        escena.classList.add("saliendo");
        rotulo.style.opacity = "0";
        mapa.limpiar();
      }
      if (this.fin <= 0) this.siguienteEjemplo();
      return;
    }
    const paso = def.pasos[this.i];
    let local = this.reloj - this.ini;
    if (this.viaje) {
      // La señal recorre la conexión hacia el nodo del nuevo paso
      const enlace = this.viaje;
      const k = sat(local / 0.9);
      const punto = enlace.trazo.getPointAtLength(enlace.largo * entraSale(k));
      mapa.senal.setAttribute("cx", `${punto.x}`);
      mapa.senal.setAttribute("cy", `${punto.y}`);
      mapa.senal.setAttribute("opacity", this.elegido ? "0.35" : "1");
      if (k < 1) return;
      mapa.senal.setAttribute("opacity", "0");
      this.viaje = null;
      this.ini = this.reloj;
      local = 0;
      mapa.pulso(paso.nodo);
      this.pintarMapa();
    }
    while (this.hechas < paso.acciones.length && paso.acciones[this.hechas][0] <= local) {
      this.ejecutar(paso.acciones[this.hechas][1]);
      this.hechas++;
    }
    this.correrTweens();
    if (local >= paso.dur && !this.tweens.length && this.hechas >= paso.acciones.length) {
      if (this.i >= def.pasos.length - 1) {
        this.terminado = true;
        this.fin = 3.2;
      } else this.avanzar();
    }
  }

  pintarMapa() {
    const def = this.def;
    if (!def) return;
    this.mapa.pintar(
      def.pasos.map((p) => p.nodo),
      this.i,
      Boolean(this.viaje),
    );
  }

  // Rótulo inferior: «Ejemplo 1 de 2 · Consulta habitual — Paso 2 de 5 · …»
  private rotular() {
    const def = this.def;
    if (!def) return;
    const nodo = this.mapa.mapa.nodos.find((n) => n.id === def.pasos[this.i].nodo);
    const { rotulo } = this.entorno;
    rotulo.replaceChildren(
      elemento("b", "", `Ejemplo ${this.e + 1} de 2 · ${this.titulos[this.e]}`),
      `Paso ${this.i + 1} de ${def.pasos.length} · ${nodo?.titulo ?? ""}`,
    );
  }

  // Empieza a reproducir tras una breve espera
  empezar(retardo: number) {
    this.jugando = true;
    this.retardo = retardo;
    this.rotular();
  }

  // Salta al momento de un nodo, cambiando de ejemplo si hace falta.
  // Devuelve en qué ejemplo y paso ha quedado (o null si no aparece).
  saltarA(nodo: string) {
    if (!this.ejemplos) return null;
    let k = this.def!.pasos.findIndex((p) => p.nodo === nodo);
    if (k < 0) {
      const otro = 1 - this.e;
      const j = this.ejemplos[otro].pasos.findIndex((p) => p.nodo === nodo);
      if (j < 0) return null;
      this.e = otro;
      k = j;
    }
    this.ir(k);
    this.jugando = true;
    this.retardo = 0;
    return { ejemplo: this.e, paso: k, total: this.def!.pasos.length };
  }

  detener() {
    this.jugando = false;
    this.ejemplos = null;
    this.viaje = null;
    this.entorno.mapa?.senal.setAttribute("opacity", "0");
  }
}
