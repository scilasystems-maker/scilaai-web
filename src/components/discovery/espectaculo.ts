import { REPOSO, type ControlEsfera } from "./Esfera";

// Espectáculo de Scila Discovery, unos 4 s. La ida:
// 1. Carga: la esfera se contrae, la seda gira a toda velocidad, la esfera
//    tiembla y absorbe chispas que llegan desde los bordes de la pantalla.
// 2. Explosión: destello blanco, onda expansiva y la esfera estalla en miles
//    de partículas que cruzan toda la pantalla.
// 3. Vuelo: las partículas frenan y se arremolinan como un enjambre.
// 4. Ensamblaje: van a su sitio y construyen el esquema (haces, círculos y
//    textos de puntos de luz), etapa a etapa y con un pequeño rebote.
// 5. Revelado: el texto de luz deja paso al real con un destello y la
//    esfera renace en el centro como «Sistema inteligente».
// La vuelta: el esquema se deshace en partículas que vuelven a la esfera.
//
// Aquí se calcula, para cada instante, dónde está la esfera, cómo brilla y
// la luz de fondo (destellos, ondas y anillos). Las partículas las mueve la
// GPU (sombreadorParticulas.ts) y los textos, el CSS según el paso.

export type Punto = { x: number; y: number };
export type Circulo = Punto & { r: number };

export type Paso =
  | "carga"
  | "explosion"
  | "vuelo"
  | "ensamblaje"
  | "revelado"
  | "deshaciendo"
  | "regreso"
  | "volviendo";

// Instantes de la ida, en milisegundos desde el clic
export type TiemposIda = {
  explosion: number;
  vuelo: number; // las partículas frenan y se arremolinan
  ensamblaje: number; // empiezan a ir a su sitio
  revelado: number; // texto real y esfera renacida
  fin: number;
};

export const IDA: TiemposIda = {
  explosion: 800,
  vuelo: 1100,
  ensamblaje: 2300,
  revelado: 3800,
  fin: 4300,
};

// Sin partículas (el navegador no tiene WebGL 2) no hay enjambre: tras el
// estallido el mapa aparece directamente, etapa a etapa
export const IDA_SIN_PARTICULAS: TiemposIda = {
  explosion: 800,
  vuelo: 950,
  ensamblaje: 950,
  revelado: 950,
  fin: 1900,
};

// Instantes de la vuelta
export type TiemposVuelta = {
  estallido: number; // la esfera del mapa estalla en partículas
  regreso: number; // las partículas vuelan a la esfera
  implosion: number; // llegan y la esfera se recompone en su sitio
  volver: number; // reaparecen los temas (CSS)
  fin: number;
};

export const VUELTA: TiemposVuelta = {
  estallido: 150,
  regreso: 350,
  implosion: 1480,
  volver: 1600,
  fin: 2150,
};

export const VUELTA_SIN_PARTICULAS: TiemposVuelta = {
  estallido: 150,
  regreso: 350,
  implosion: 450,
  volver: 550,
  fin: 1100,
};

// Ensamblaje: cada partícula sale hacia su sitio en ensamblaje + orden ×
// escalonado (el orden va de 0, la primera etapa, a 1, la última), más un
// poco de azar, y tarda `viaje`. Las que forman la bola central salen entre
// bolaDesde y bolaHasta.
export const LLEGADAS = {
  escalonado: 780,
  azar: 70,
  viaje: 700,
  bolaDesde: 2900,
  bolaHasta: 3250,
} as const;

// Clases de partícula (los shaders las comparan como números)
export const TIPO = {
  vacia: -1,
  chispa: 0, // de los bordes de la pantalla a la esfera, durante la carga
  polvo: 1, // del texto elegido a la esfera
  texto: 2, // textos del esquema
  marca: 3, // círculo de cada etapa
  haz: 4, // haz que une las etapas
  bola: 5, // círculo de la esfera del mapa
  extra: 6, // el resto: forman la bola de la que renace la esfera
} as const;

const limitar = (valor: number) => Math.min(1, Math.max(0, valor));
const mezclar = (a: number, b: number, k: number) => a + (b - a) * k;
const salida3 = (k: number) => 1 - (1 - k) ** 3;

// La seda, a toda velocidad (radianes por segundo)
const GIRO_MAXIMO = 16;
// El fogonazo con que estalla la esfera
const ESTALLA = 70;

// Crece desde una bola pequeña, se pasa un poco y se asienta
function renacer(k: number) {
  return k >= 1 ? 1 : 1 - 0.8 * Math.exp(-5 * k) * Math.cos(7 * k);
}

// La esfera en cada instante: dónde está (en la escena), su tamaño respecto
// al inicial, si se ve y cómo brilla
export type FotogramaEsfera = {
  centro: Punto;
  escala: number;
  visible: boolean;
  control: ControlEsfera;
  paso: Paso;
};

// Huecos de la esfera, en coordenadas de la escena
export type Geometria = { inicio: Circulo; mapa: Circulo };

export function esferaIda(t: number, geo: Geometria, T: TiemposIda): FotogramaEsfera {
  const { inicio, mapa } = geo;
  const control: ControlEsfera = { ...REPOSO };
  let centro: Punto = { x: inicio.x, y: inicio.y };
  let escala = 1;
  let visible = true;

  if (t < T.explosion) {
    // Carga: se contrae, gira cada vez más deprisa y tiembla
    const k = t / T.explosion;
    control.energia = mezclar(REPOSO.energia, 1, k * k);
    control.giro = mezclar(REPOSO.giro, GIRO_MAXIMO, k ** 2.2);
    control.contraccion = k ** 1.5;
    const temblor = inicio.r * 0.024 * k * k;
    centro = {
      x: inicio.x + temblor * (Math.sin(t * 0.053) + 0.5 * Math.sin(t * 0.091 + 1)),
      y: inicio.y + temblor * (Math.cos(t * 0.061) + 0.5 * Math.cos(t * 0.097 + 2)),
    };
  } else if (t < T.explosion + ESTALLA) {
    // Estalla: un fogonazo blanco de un instante
    const k = (t - T.explosion) / ESTALLA;
    control.energia = 1;
    control.giro = GIRO_MAXIMO;
    control.destello = k;
    control.contraccion = 1 - k;
    escala = 1 + 0.15 * k;
  } else if (t < T.revelado) {
    visible = false;
    control.oculta = true;
  } else {
    // Renace en el centro del mapa
    const e = t - T.revelado;
    centro = { x: mapa.x, y: mapa.y };
    escala = (mapa.r / inicio.r) * renacer(e / 520);
    control.destello = e < 50 ? 1 : Math.exp(-(e - 50) / 170);
    control.energia = mezclar(1, REPOSO.energia, salida3(limitar(e / 700)));
    control.giro = mezclar(6, REPOSO.giro, salida3(limitar(e / 800)));
  }
  if (control.destello < 0.01) control.destello = 0;

  const paso: Paso =
    t < T.explosion
      ? "carga"
      : t < T.vuelo
        ? "explosion"
        : t < T.ensamblaje
          ? "vuelo"
          : t < T.revelado
            ? "ensamblaje"
            : "revelado";
  return { centro, escala, visible, control, paso };
}

export function esferaVuelta(t: number, geo: Geometria, T: TiemposVuelta): FotogramaEsfera {
  const { inicio, mapa } = geo;
  const control: ControlEsfera = { ...REPOSO };
  let centro: Punto = { x: mapa.x, y: mapa.y };
  let escala = mapa.r / inicio.r;
  let visible = true;

  if (t < T.estallido) {
    // La esfera del mapa se carga un instante y estalla
    const k = t / T.estallido;
    control.destello = 0.9 * k;
    control.energia = mezclar(REPOSO.energia, 1, k);
    control.giro = mezclar(REPOSO.giro, 8, k);
    escala *= 1 + 0.12 * k;
  } else if (t < T.implosion) {
    visible = false;
    control.oculta = true;
  } else {
    // Se recompone en su sitio con la luz que le llega
    const e = t - T.implosion;
    centro = { x: inicio.x, y: inicio.y };
    escala = renacer(e / 520);
    control.destello = 0.9 * Math.exp(-e / 170);
    control.energia = mezclar(1, REPOSO.energia, salida3(limitar(e / 650)));
    control.giro = mezclar(5, REPOSO.giro, salida3(limitar(e / 700)));
  }
  if (control.destello < 0.01) control.destello = 0;

  const paso: Paso = t < T.regreso ? "deshaciendo" : t < T.volver ? "regreso" : "volviendo";
  return { centro, escala, visible, control, paso };
}

// Luz de fondo de la capa de partículas: resplandor de carga, anillos que
// se cierran, destellos y ondas. Todo en píxeles de la pantalla.
export type Luz = {
  centro: Punto;
  radio: number;
  carga: number;
  destello: number;
  onda: number;
  ondaAlfa: number;
  onda2: number;
  onda2Alfa: number;
  anillo: number;
  anilloAlfa: number;
};

const SIN_LUZ = {
  carga: 0,
  destello: 0,
  onda: 0,
  ondaAlfa: 0,
  onda2: 0,
  onda2Alfa: 0,
  anillo: 0,
  anilloAlfa: 0,
};

// Dónde está cada cosa en la pantalla en este fotograma
export type EnPantalla = { esfera: Circulo; mapa: Circulo; estallido: Punto };

export function luzIda(t: number, p: EnPantalla, diagonal: number, T: TiemposIda): Luz | null {
  const { esfera, mapa, estallido } = p;
  if (t < T.explosion) {
    // Carga: un resplandor violeta que crece y anillos que se cierran sobre
    // la esfera cada vez más deprisa
    const k = t / T.explosion;
    const ciclos = 4.5 * k * k;
    const fase = ciclos % 1;
    return {
      ...SIN_LUZ,
      centro: esfera,
      radio: esfera.r,
      carga: k * k,
      anillo: esfera.r * (1.05 + 1.8 * (1 - fase)),
      anilloAlfa: ciclos > 0.2 ? 0.5 * fase * k : 0,
    };
  }
  const e = t - T.explosion;
  if (e < 1100) {
    // Explosión: destello blanco y dos ondas que salen de la pantalla
    const onda = limitar(e / 800);
    const onda2 = limitar((e - 90) / 900);
    return {
      ...SIN_LUZ,
      centro: estallido,
      radio: esfera.r,
      carga: Math.max(0, 1 - e / 120),
      destello: e < 40 ? e / 40 : Math.exp(-(e - 40) / 150),
      onda: esfera.r + diagonal * 1.3 * salida3(onda),
      ondaAlfa: 0.85 * (1 - onda) ** 1.5,
      onda2: esfera.r + diagonal * salida3(onda2),
      onda2Alfa: onda2 > 0 ? 0.4 * (1 - onda2) ** 1.5 : 0,
    };
  }
  const r = t - T.revelado;
  if (r >= 0 && r < 600) {
    // Revelado: la esfera renace con un destello y un anillo
    const onda = limitar(r / 550);
    return {
      ...SIN_LUZ,
      centro: mapa,
      radio: mapa.r,
      destello: 0.4 * (r < 40 ? r / 40 : Math.exp(-(r - 40) / 160)),
      onda: mapa.r * (1 + 1.6 * salida3(onda)),
      ondaAlfa: 0.55 * (1 - onda) ** 1.5,
    };
  }
  return null;
}

export function luzVuelta(t: number, p: EnPantalla, T: TiemposVuelta): Luz | null {
  const { esfera, mapa } = p;
  const e = t - T.estallido;
  if (e >= -60 && e < 450) {
    // La esfera del mapa estalla
    const onda = limitar(e / 420);
    return {
      ...SIN_LUZ,
      centro: mapa,
      radio: mapa.r,
      destello: e < 0 ? 0.35 * (1 + e / 60) : 0.35 * Math.exp(-e / 160),
      onda: mapa.r * (1 + 1.8 * salida3(onda)),
      ondaAlfa: e < 0 ? 0 : 0.55 * (1 - onda) ** 1.5,
    };
  }
  const i = t - T.implosion;
  if (i >= -320 && i < 600) {
    // Llegan las partículas: un anillo se cierra sobre su hueco y la esfera
    // se recompone con un destello
    const cierra = limitar((i + 320) / 320);
    const onda = limitar(i / 500);
    return {
      ...SIN_LUZ,
      centro: esfera,
      radio: esfera.r,
      carga: i < 0 ? 0.6 * cierra * cierra : 0.6 * Math.exp(-i / 200),
      anillo: esfera.r * (1.05 + 2 * (1 - cierra)),
      anilloAlfa: i < 0 ? 0.55 * cierra : 0,
      destello: i < 0 ? 0 : 0.4 * Math.exp(-i / 160),
      onda: esfera.r * (1 + 1.2 * salida3(onda)),
      ondaAlfa: i < 0 ? 0 : 0.5 * (1 - onda) ** 1.5,
    };
  }
  return null;
}
