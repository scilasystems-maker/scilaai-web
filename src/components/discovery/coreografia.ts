import { entraSale, sale, suave, tramo } from "./curvas";
import type { MapaVivo } from "./mapa";
import { tNodo } from "./particulas";

// Coreografía de Scila Intelligent, como en la referencia
// (docs/referencias/giro-tinta.html). La escena 3D es una función del
// tiempo: se puede calcular en cualquier instante.
// - Transformación (9,6 s, no se puede saltar): de la luz del eclipse salen
//   partículas que forman un disco de tinta inclinado que gira a su
//   alrededor mientras la bola se encoge; el disco se endereza, se abre en
//   órbitas (y viaja al centro del mapa, que aquí no rodea al eclipse) y
//   cada partícula aterriza en su sitio del mapa. Al posarse la tinta de un
//   nodo aparece su botón y después se dibujan sus conexiones.
// - Vuelta (2,6 s): la tinta que queda se apaga, el mapa se funde y el
//   eclipse reaparece.
// - Con movimiento reducido: un fundido sencillo entre el eclipse y el mapa;
//   al terminar se abre la escena viva.
// - En reposo, la luz del eclipse respira (docs/referencias/esfera-respira.html).

export const DURACION_TRANSFORMACION = 9.6;
export const DURACION_VUELTA = 2.6;
const DURACION_FUNDIDO = 1;
// La escena viva se abre cuando el mapa ya casi está formado
const ABRE_ESCENA = 8.6;

// Lo que necesita escena3d.ts para dibujar un cuadro
export type EstadoEscena = {
  // Partículas: su tiempo, su brillo (0: no se dibujan), la inclinación y
  // el giro del disco de tinta y cuánto ha viajado su centro del eclipse al
  // del mapa (de 0 a 1)
  t: number;
  tinta: number;
  inclinacion: number;
  giro: number;
  viaje: number;
  // Cámara: 0, de frente; 1, algo girada y más cerca
  camara: number;
  // Eclipse: reloj de su luz, energía, brillo de la corona y escalas de la
  // corona y del disco oscuro
  reloj: number;
  energia: number;
  corona: number;
  escala: number;
  disco: number;
};

export interface Animacion {
  // Actualiza el mapa (HTML) en el segundo t de la animación; true al terminar
  actualizar(t: number): boolean;
  escena(t: number, reloj: number): EstadoEscena;
}

// Tamaño de la bola, de 1 a 0,3: se encoge durante el efecto (la misma
// cuenta que en el shader de las partículas)
const bola = (t: number) => 1 - 0.7 * entraSale(tramo(0.8, 6.0, t));

// Durante la transformación la luz del eclipse gira más deprisa: su reloj
// avanza 3 unidades más
export const relojExtra = (t: number) => 3 * suave(0.6, 6, t);

export function escenaReposo(reloj: number): EstadoEscena {
  return {
    t: 0,
    tinta: 0,
    inclinacion: 1.2,
    giro: -0.32,
    viaje: 0,
    camara: 0,
    reloj,
    energia: 0,
    corona: 1,
    escala: 1,
    disco: 1,
  };
}

// t: segundos desde que empezó la transformación (siguen contando con el
// mapa formado: la tinta posada se queda, tenue)
export function escenaTransformacion(t: number, reloj: number): EstadoEscena {
  // El disco se endereza y se abre en órbitas (como el radio en el shader)
  const abre = entraSale(tramo(3.4, 5.4, t));
  const escala = bola(t) * (1 - 0.5 * entraSale(tramo(5.6, 6.6, t)));
  return {
    t,
    tinta: 1,
    inclinacion: 1.2 * (1 - abre),
    giro: -0.32 * (1 - abre),
    // Mientras se abre, el disco viaja del eclipse al centro del mapa: en la
    // referencia el mapa rodea al eclipse; aquí está a un lado
    viaje: abre,
    // Un leve giro y acercamiento que vuelve a quedar de frente a los 6 s
    camara: suave(0.5, 3.0, t) * (1 - suave(4.0, 6.0, t)),
    reloj: reloj + relojExtra(t),
    energia: 0.3 + 0.7 * suave(0.6, 3.0, t) * (1 - suave(4.4, 5.8, t)),
    corona: 1 - suave(5.0, 6.4, t),
    escala,
    disco: escala * (1 - suave(6.0, 6.6, t)),
  };
}

// v: segundos de vuelta; t: tiempo de las partículas
export function escenaVuelta(v: number, t: number, reloj: number): EstadoEscena {
  const escala = 0.86 + 0.14 * sale(tramo(0.8, 2.4, v));
  return {
    ...escenaTransformacion(t, reloj),
    tinta: 1 - suave(0, 1.2, v),
    energia: 0,
    corona: suave(0.8, 2.4, v),
    escala,
    disco: escala * suave(0.8, 1.6, v),
  };
}

// Con movimiento reducido el eclipse no se mueve: k = 0, entero; k = 1,
// apagado (el mapa a la vista)
export function escenaQuieta(k: number, reloj: number): EstadoEscena {
  return { ...escenaReposo(reloj), corona: 1 - k, disco: 1 - k };
}

// Respiración del eclipse en reposo: toda su luz sube y baja, despacio y sin
// apagarse nunca. bajo y alto: intensidad mínima y máxima (1, la de
// siempre); esfera: brillo extra de la esfera arriba; periodo: segundos por
// respiración; fundido: segundos en que entra al llegar al reposo y se va
// al salir de él.
export const RESPIRA = { bajo: 0.35, alto: 1.65, esfera: 0.6, periodo: 4.2, fundido: 0.5 };

// Momento de la respiración (uRes) con el que la intensidad es 1, y segundo
// en que pasa por él subiendo: la respiración empieza ahí
const NEUTRO = (1 - RESPIRA.bajo) / (RESPIRA.alto - RESPIRA.bajo);
const INICIO = (RESPIRA.periodo / (2 * Math.PI)) * Math.acos(1 - 2 * NEUTRO);

// Solo respira en reposo: al salir de él (transformación, mapa y vuelta) se
// funde con la luz de siempre, y al volver entra igual de suave. El
// escenario solo la avanza con la sección en pantalla; su reloj, solo
// mientras se nota, y ya fundida vuelve al principio. Con movimiento
// reducido no se avanza nunca: no respira, y el momento se queda en NEUTRO
// (k = 1).
export class Respiracion {
  private reloj = INICIO;
  private entrada = 0;

  avanzar(dt: number, enReposo: boolean) {
    const paso = dt / RESPIRA.fundido;
    this.entrada = enReposo ? Math.min(1, this.entrada + paso) : Math.max(0, this.entrada - paso);
    this.reloj = this.entrada > 0 ? (this.reloj + dt) % RESPIRA.periodo : INICIO;
  }

  // uRes: de 0 (lo más bajo) a 1 (lo más alto) y vuelta, cada periodo
  get momento() {
    return 0.5 - 0.5 * Math.cos((2 * Math.PI * this.reloj) / RESPIRA.periodo);
  }

  // uRespira: 0, la luz de siempre; 1, la respiración entera
  get cuanto() {
    return suave(0, 1, this.entrada);
  }
}

export class Transformacion implements Animacion {
  // Segundo en que aparece cada nodo: cuando su tinta termina de posarse
  private aparece: Record<string, number> = {};
  private formados = new Set<string>();
  private abierta = false;

  constructor(
    private mapa: MapaVivo,
    private abrirEscena: () => void,
  ) {
    const nodos = mapa.disposicion!.nodos;
    for (const { id } of mapa.mapa.nodos) this.aparece[id] = tNodo(nodos[id].nivel) - 0.25;
  }

  actualizar(t: number) {
    const mapa = this.mapa;
    for (const [id, cuando] of Object.entries(this.aparece)) {
      if (t < cuando || this.formados.has(id)) continue;
      this.formados.add(id);
      mapa.formar(id);
    }
    // Cada conexión se dibuja cuando ya están sus dos nodos
    for (const enlace of mapa.enlaces) {
      const t0 = Math.max(this.aparece[enlace.desde], this.aparece[enlace.hasta]) + 0.15;
      const k = entraSale(tramo(t0, t0 + 1.1, t));
      mapa.avance(enlace, k);
      if (k > 0.6) mapa.mostrarRama(enlace, true);
    }
    if (t >= ABRE_ESCENA && !this.abierta) {
      this.abierta = true;
      this.abrirEscena();
    }
    return t >= DURACION_TRANSFORMACION;
  }

  escena(t: number, reloj: number) {
    return escenaTransformacion(t, reloj);
  }
}

export class Vuelta implements Animacion {
  // desde: tiempo de las partículas al empezar la vuelta
  constructor(
    private mapa: MapaVivo,
    private desde: number,
  ) {}

  actualizar(v: number) {
    this.mapa.opacidad(1 - suave(0, 1.4, v));
    return v >= DURACION_VUELTA;
  }

  escena(v: number, reloj: number) {
    return escenaVuelta(v, this.desde + v, reloj);
  }
}

// Movimiento reducido: el mapa aparece (o se va) con un fundido sencillo
// mientras el eclipse se apaga (o vuelve), sin partículas ni movimiento. Al
// terminar el fundido hacia el mapa se abre la escena viva (abrirEscena),
// como hace la transformación.
export class Fundido implements Animacion {
  constructor(
    private mapa: MapaVivo,
    private haciaMapa: boolean,
    private abrirEscena?: () => void,
  ) {
    if (!haciaMapa) return;
    for (const enlace of mapa.enlaces) {
      mapa.avance(enlace, 1);
      mapa.mostrarRama(enlace, true);
    }
    for (const nodo of mapa.mapa.nodos) mapa.formar(nodo.id);
    mapa.opacidad(0);
  }

  actualizar(t: number) {
    this.mapa.opacidad(this.haciaMapa ? suave(0.3, 1, t) : 1 - suave(0, 0.6, t));
    if (t < DURACION_FUNDIDO) return false;
    this.abrirEscena?.();
    return true;
  }

  escena(t: number, reloj: number) {
    return escenaQuieta(this.haciaMapa ? suave(0, 0.6, t) : 1 - suave(0.4, 1, t), reloj);
  }
}
