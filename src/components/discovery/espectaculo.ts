import type { Rgb } from "./colores";
import { REPOSO, type ControlEsfera } from "./Esfera";

// Espectáculo de Scila Discovery. La ida: absorción (el texto elegido se
// deshace en luz que vuela a la esfera), carga (la seda gira cada vez más
// deprisa y la esfera se contrae y brilla), explosión (destello, onda
// expansiva y haces de luz hacia las etapas) y formación del mapa. La
// vuelta: lo mismo al revés.
// Aquí se calcula, para cada instante, dónde está la esfera y cómo brilla,
// y se dibuja la luz en un lienzo 2D. Las etapas y los textos los anima el
// CSS según el paso en curso (data-paso en la escena).

export type Punto = { x: number; y: number };
export type Circulo = Punto & { r: number };
export type Caja = { x: number; y: number; ancho: number; alto: number };

export type Paso =
  | "absorcion"
  | "carga"
  | "explosion"
  | "formando"
  | "deshaciendo"
  | "volviendo";

// Todo en píxeles, con el origen en la esquina superior izquierda de la
// escena
export type Geometria = {
  inicio: Circulo; // la esfera en su hueco inicial
  mapa: Circulo; // la esfera en su hueco del mapa
  origen: Caja | null; // el texto que se absorbe
  marcas: Punto[]; // Entrada, Acción y Resultado
};

export type Colores = Record<"blanco" | "cian" | "lavanda" | "violeta", Rgb>;

export type Fotograma = {
  centro: Punto;
  escala: number; // tamaño de la esfera respecto al inicial
  control: ControlEsfera;
  paso: Paso;
};

export type Espectaculo = {
  duracion: number;
  // Instante (ms desde el clic) en que cada marca recibe su haz de luz
  llegadas: number[];
  fotograma(t: number, lienzo: CanvasRenderingContext2D | null): Fotograma;
};

// Instantes de la ida y de la vuelta, en milisegundos
export const IDA = {
  impacto: 480, // la luz del texto llega a la esfera
  moverDesde: 520, // la esfera viaja a su sitio en el mapa…
  moverHasta: 1380,
  explosion: 1420,
  formar: 1700, // aparecen las etapas (CSS)
  fin: 2700,
} as const;

export const VUELTA = {
  moverDesde: 320,
  moverHasta: 1000,
  volver: 820, // reaparecen los temas (CSS)
  fin: 1350,
} as const;

const limitar = (valor: number) => Math.min(1, Math.max(0, valor));
const tramo = (t: number, desde: number, hasta: number) => limitar((t - desde) / (hasta - desde));
const mezclar = (a: number, b: number, k: number) => a + (b - a) * k;
const entrada2 = (k: number) => k * k;
const entrada3 = (k: number) => k * k * k;
const salida3 = (k: number) => 1 - (1 - k) ** 3;
const entradaSalida3 = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const distancia = (a: Punto, b: Punto) => Math.hypot(b.x - a.x, b.y - a.y);
const azar = (desde: number, hasta: number) => desde + Math.random() * (hasta - desde);

function elegirColor(colores: Colores) {
  const r = Math.random();
  return r < 0.45 ? colores.cian : r < 0.8 ? colores.lavanda : colores.blanco;
}

// Punto de una curva cuadrática de a a b con control c
function curva(a: Punto, c: Punto, b: Punto, k: number): Punto {
  const j = 1 - k;
  return {
    x: j * j * a.x + 2 * j * k * c.x + k * k * b.x,
    y: j * j * a.y + 2 * j * k * c.y + k * k * b.y,
  };
}

// Punto de control desviado hacia un lado de la recta de a a b
function controlDesviado(a: Punto, b: Punto, desvio: number): Punto {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return { x: (a.x + b.x) / 2 - dy * desvio, y: (a.y + b.y) / 2 + dx * desvio };
}

const rgba = ([r, g, b]: Rgb, alfa: number) => `rgba(${r},${g},${b},${limitar(alfa)})`;

function brillo(lienzo: CanvasRenderingContext2D, p: Punto, radio: number, color: Rgb, alfa: number) {
  if (alfa <= 0.004 || radio <= 0) return;
  const g = lienzo.createRadialGradient(p.x, p.y, 0, p.x, p.y, radio);
  g.addColorStop(0, rgba(color, alfa));
  g.addColorStop(0.3, rgba(color, alfa * 0.4));
  g.addColorStop(1, rgba(color, 0));
  lienzo.fillStyle = g;
  lienzo.beginPath();
  lienzo.arc(p.x, p.y, radio, 0, Math.PI * 2);
  lienzo.fill();
}

// Trazo que se desvanece hacia la cola
function estela(
  lienzo: CanvasRenderingContext2D,
  cola: Punto,
  cabeza: Punto,
  ancho: number,
  color: Rgb,
  alfa: number,
) {
  if (alfa <= 0.004) return;
  const g = lienzo.createLinearGradient(cola.x, cola.y, cabeza.x, cabeza.y);
  g.addColorStop(0, rgba(color, 0));
  g.addColorStop(1, rgba(color, alfa));
  lienzo.strokeStyle = g;
  lienzo.lineWidth = ancho;
  lienzo.lineCap = "round";
  lienzo.beginPath();
  lienzo.moveTo(cola.x, cola.y);
  lienzo.lineTo(cabeza.x, cabeza.y);
  lienzo.stroke();
}

function anillo(
  lienzo: CanvasRenderingContext2D,
  centro: Punto,
  radio: number,
  ancho: number,
  color: Rgb,
  alfa: number,
) {
  if (alfa <= 0.004) return;
  lienzo.beginPath();
  lienzo.arc(centro.x, centro.y, radio, 0, Math.PI * 2);
  // Un halo ancho y tenue y un filo fino y brillante
  lienzo.strokeStyle = rgba(color, alfa * 0.12);
  lienzo.lineWidth = ancho * 6;
  lienzo.stroke();
  lienzo.strokeStyle = rgba(color, alfa);
  lienzo.lineWidth = ancho;
  lienzo.stroke();
}

// Rastro de luz a lo largo de una curva: la cabeza brilla y la cola se
// apaga
function cometa(
  lienzo: CanvasRenderingContext2D,
  a: Punto,
  c: Punto,
  b: Punto,
  k: number,
  largo: number,
  colores: Colores,
  alfa: number,
) {
  const pasos = 12;
  let anterior = curva(a, c, b, Math.max(0, k - largo));
  for (let i = 1; i <= pasos; i++) {
    const j = Math.max(0, k - largo + (largo * i) / pasos);
    const punto = curva(a, c, b, j);
    const peso = i / pasos;
    lienzo.strokeStyle = rgba(peso > 0.7 ? colores.blanco : colores.lavanda, alfa * peso * peso);
    lienzo.lineWidth = 0.6 + peso * 2.4;
    lienzo.lineCap = "round";
    lienzo.beginPath();
    lienzo.moveTo(anterior.x, anterior.y);
    lienzo.lineTo(punto.x, punto.y);
    lienzo.stroke();
    anterior = punto;
  }
  brillo(lienzo, anterior, 16, colores.cian, alfa * 0.55);
  brillo(lienzo, anterior, 6, colores.blanco, alfa);
}

// Motas que la esfera atrae hacia su centro
type Mota = {
  angulo: number;
  lejos: number; // distancia inicial, en radios de la esfera
  inicio: number;
  duracion: number;
  ancho: number;
  color: Rgb;
};

function crearMotas(cantidad: number, desde: number, hasta: number, colores: Colores): Mota[] {
  return Array.from({ length: cantidad }, () => ({
    angulo: azar(0, Math.PI * 2),
    lejos: azar(1.8, 3.2),
    inicio: azar(desde, hasta),
    duracion: azar(300, 500),
    ancho: azar(1, 2.4),
    color: elegirColor(colores),
  }));
}

function dibujarMotas(
  lienzo: CanvasRenderingContext2D,
  motas: Mota[],
  t: number,
  centro: Punto,
  radio: number,
  intensidad: number,
) {
  for (const mota of motas) {
    const k = tramo(t, mota.inicio, mota.inicio + mota.duracion);
    if (k <= 0 || k >= 1) continue;
    const u = entrada2(k);
    const lejos = mezclar(mota.lejos, 0.4, u);
    const dx = Math.cos(mota.angulo);
    const dy = Math.sin(mota.angulo);
    const cabeza = { x: centro.x + dx * radio * lejos, y: centro.y + dy * radio * lejos };
    const largo = radio * (0.12 + 0.5 * u);
    const cola = { x: cabeza.x + dx * largo, y: cabeza.y + dy * largo };
    estela(lienzo, cola, cabeza, mota.ancho, mota.color, intensidad * Math.min(1, k / 0.2));
  }
}

// Haz de luz que sale de la esfera hacia una marca (o vuelve de ella)
function haz(
  lienzo: CanvasRenderingContext2D,
  desde: Punto,
  hasta: Punto,
  colores: Colores,
  alfa: number,
) {
  if (alfa <= 0.004) return;
  estela(lienzo, desde, hasta, 6, colores.violeta, alfa * 0.35);
  estela(lienzo, desde, hasta, 1.6, colores.blanco, alfa);
  brillo(lienzo, hasta, 14, colores.cian, alfa * 0.6);
}

// Punto del borde de la esfera en dirección a p
function bordeHacia(centro: Punto, radio: number, p: Punto): Punto {
  const d = distancia(centro, p) || 1;
  return { x: centro.x + ((p.x - centro.x) / d) * radio, y: centro.y + ((p.y - centro.y) / d) * radio };
}

export function crearIda(geo: Geometria, colores: Colores): Espectaculo {
  const { inicio, mapa, origen, marcas } = geo;

  // Polvo de luz: sale del texto de izquierda a derecha, como si las letras
  // se deshicieran por orden
  const polvo = origen
    ? Array.from({ length: Math.round(Math.min(44, Math.max(18, origen.ancho / 6))) }, () => {
        const fx = Math.random();
        return {
          x: origen.x + fx * origen.ancho,
          y: origen.y + azar(0.2, 0.8) * origen.alto,
          desvio: azar(-0.28, 0.28),
          inicio: fx * 190 + azar(0, 60),
          duracion: azar(320, 460),
          ancho: azar(1, 2.4),
          color: elegirColor(colores),
        };
      })
    : [];
  const salidaCometa = origen
    ? { x: origen.x + Math.min(origen.ancho, 160) / 2, y: origen.y + origen.alto / 2 }
    : null;

  const motas = crearMotas(52, IDA.impacto + 40, IDA.explosion - 110, colores);

  // Rayos cortos de la explosión
  const rayos = Array.from({ length: 16 }, (_, i) => ({
    angulo: (i / 16) * Math.PI * 2 + azar(-0.15, 0.15),
    largo: azar(0.7, 1.6),
    ancho: azar(1, 2.2),
    color: i % 3 === 0 ? colores.cian : i % 3 === 1 ? colores.blanco : colores.lavanda,
  }));

  // Los haces tardan más cuanto más lejos está la marca
  const lejanias = marcas.map((marca) => distancia(mapa, marca));
  const masLejos = Math.max(1, ...lejanias);
  const llegadas = lejanias.map((d) => IDA.explosion + 30 + 260 + 200 * (d / masLejos));
  const alcance = Math.max(inicio.r * 3.2, masLejos * 1.1);

  return {
    duracion: IDA.fin,
    llegadas,
    fotograma(t, lienzo) {
      const m = entradaSalida3(tramo(t, IDA.moverDesde, IDA.moverHasta));
      const centro = { x: mezclar(inicio.x, mapa.x, m), y: mezclar(inicio.y, mapa.y, m) };
      const escala = mezclar(1, mapa.r / inicio.r, m);
      const radio = inicio.r * escala;

      const control: ControlEsfera = { ...REPOSO };
      const carga = tramo(t, IDA.impacto, IDA.explosion);
      const e = t - IDA.explosion;
      if (t < IDA.impacto) {
        const k = t / IDA.impacto;
        control.energia = mezclar(REPOSO.energia, 0.45, entrada2(k));
        control.giro = mezclar(REPOSO.giro, 0.8, k);
      } else if (e < 0) {
        control.energia = mezclar(0.45, 1, entrada2(carga));
        control.giro = mezclar(0.8, 7.5, entrada3(carga));
        control.contraccion = entrada2(carga);
      } else if (t < IDA.fin) {
        const destello = e < 60 ? e / 60 : Math.exp(-(e - 60) / 170);
        control.destello = destello < 0.01 ? 0 : destello;
        // Se suelta de golpe, se pasa un poco y vuelve a su tamaño
        control.contraccion =
          e < 160
            ? mezclar(1, -0.1, salida3(e / 160))
            : mezclar(-0.1, 0, entradaSalida3(tramo(e, 160, 480)));
        control.energia = mezclar(1, REPOSO.energia, salida3(tramo(e, 0, IDA.fin - IDA.explosion - 120)));
        control.giro = mezclar(7.5, REPOSO.giro, salida3(tramo(e, 0, 900)));
      }

      const paso: Paso =
        t < IDA.impacto ? "absorcion" : e < 0 ? "carga" : t < IDA.formar ? "explosion" : "formando";

      if (lienzo && t < IDA.fin) {
        lienzo.globalCompositeOperation = "lighter";

        // Absorción: polvo y rastro de luz del texto a la esfera
        for (const mota of polvo) {
          const k = tramo(t, mota.inicio, mota.inicio + mota.duracion);
          if (k <= 0 || k >= 1) continue;
          const a = { x: mota.x, y: mota.y };
          const c = controlDesviado(a, centro, mota.desvio);
          const u = entrada3(k);
          const cabeza = curva(a, c, centro, u);
          const cola = curva(a, c, centro, Math.max(0, u - 0.06 - 0.14 * k));
          const alfa = Math.min(1, k / 0.15) * 0.9;
          estela(lienzo, cola, cabeza, mota.ancho, mota.color, alfa);
          brillo(lienzo, cabeza, mota.ancho * 4, mota.color, alfa * 0.7);
        }
        if (salidaCometa) {
          const k = tramo(t, 40, IDA.impacto);
          if (k > 0 && k < 1) {
            const c = controlDesviado(salidaCometa, centro, 0.18);
            cometa(lienzo, salidaCometa, c, centro, entrada2(k), 0.35, colores, Math.min(1, k / 0.1));
          }
        }

        // Impacto: un anillo breve alrededor de la esfera
        const impacto = tramo(t, IDA.impacto, IDA.impacto + 340);
        if (impacto > 0 && impacto < 1) {
          anillo(lienzo, centro, radio * (1.02 + 0.32 * salida3(impacto)), 1.5, colores.lavanda, 0.55 * (1 - impacto));
        }

        // Carga: la esfera atrae motas de luz, su resplandor crece y unos
        // anillos se cierran sobre ella cada vez más deprisa
        if (e < 0 && carga > 0) {
          brillo(lienzo, centro, radio * (1.7 + 0.6 * carga), colores.violeta, 0.16 + 0.5 * carga * carga);
          brillo(lienzo, centro, radio * 1.25, colores.lavanda, 0.25 * carga * carga);
          dibujarMotas(lienzo, motas, t, centro, radio, 0.4 + 0.6 * carga);
          const ciclos = entrada2(carga) * 4;
          const fase = ciclos % 1;
          if (ciclos > 0.15) {
            anillo(lienzo, centro, radio * (1.05 + 1.3 * (1 - fase)), 1, colores.lavanda, 0.4 * fase * carga);
          }
        }

        // Explosión: destello, onda expansiva, rayos y haces hacia las marcas
        if (e >= 0) {
          if (control.destello > 0) {
            const crece = salida3(Math.min(1, e / 450));
            brillo(lienzo, centro, radio * (2.2 + 5 * crece), colores.lavanda, 0.45 * control.destello);
            brillo(lienzo, centro, radio * (1.4 + 2 * crece), colores.blanco, 0.5 * control.destello);
          }
          const onda = tramo(e, 0, 620);
          if (onda < 1) {
            anillo(
              lienzo,
              centro,
              radio * 1.05 + (alcance - radio) * salida3(onda),
              1 + 3 * (1 - onda) ** 2,
              colores.lavanda,
              0.75 * (1 - onda) ** 1.5,
            );
          }
          const onda2 = tramo(e, 70, 780);
          if (onda2 > 0 && onda2 < 1) {
            anillo(
              lienzo,
              centro,
              radio * 1.05 + (alcance * 0.8 - radio) * salida3(onda2),
              0.8 + 1.6 * (1 - onda2) ** 2,
              colores.cian,
              0.4 * (1 - onda2) ** 1.5,
            );
          }
          const rayo = tramo(e, 0, 430);
          if (rayo < 1) {
            for (const r of rayos) {
              const dx = Math.cos(r.angulo);
              const dy = Math.sin(r.angulo);
              const lejosCabeza = radio * (1.05 + r.largo * salida3(rayo));
              const lejosCola = radio * (1.05 + r.largo * salida3(Math.max(0, rayo - 0.35)));
              estela(
                lienzo,
                { x: centro.x + dx * lejosCola, y: centro.y + dy * lejosCola },
                { x: centro.x + dx * lejosCabeza, y: centro.y + dy * lejosCabeza },
                r.ancho,
                r.color,
                (1 - rayo) ** 2,
              );
            }
          }
          marcas.forEach((marca, i) => {
            const llegada = llegadas[i];
            const salida = IDA.explosion + 30;
            const k = tramo(t, salida, llegada);
            if (k <= 0) return;
            const desde = bordeHacia(centro, radio, marca);
            const cabeza = {
              x: mezclar(desde.x, marca.x, salida3(k)),
              y: mezclar(desde.y, marca.y, salida3(k)),
            };
            haz(lienzo, desde, cabeza, colores, 1 - tramo(t, llegada + 60, llegada + 420));
            // Al llegar, la marca se enciende
            const chispa = tramo(t, llegada, llegada + 320);
            if (chispa > 0 && chispa < 1) {
              brillo(lienzo, marca, 8 + 26 * salida3(chispa), colores.blanco, 0.9 * (1 - chispa));
              anillo(lienzo, marca, 4 + 18 * salida3(chispa), 1, colores.cian, 0.7 * (1 - chispa));
            }
          });
        }
      }

      return { centro, escala, control, paso };
    },
  };
}

export function crearVuelta(geo: Geometria, colores: Colores): Espectaculo {
  const { inicio, mapa, marcas } = geo;
  const motas = crearMotas(14, 150, 620, colores);

  return {
    duracion: VUELTA.fin,
    llegadas: [],
    fotograma(t, lienzo) {
      const m = entradaSalida3(tramo(t, VUELTA.moverDesde, VUELTA.moverHasta));
      const centro = { x: mezclar(mapa.x, inicio.x, m), y: mezclar(mapa.y, inicio.y, m) };
      const escala = mezclar(mapa.r / inicio.r, 1, m);
      const radio = inicio.r * escala;

      // La esfera recoge el mapa: toma aire, se contrae un poco y se suelta
      const control: ControlEsfera = { ...REPOSO };
      if (t < VUELTA.fin) {
        const sube = tramo(t, 0, 520);
        const baja = tramo(t, 520, 1250);
        control.energia =
          t < 520 ? mezclar(REPOSO.energia, 0.65, entrada2(sube)) : mezclar(0.65, REPOSO.energia, salida3(baja));
        control.giro = t < 520 ? mezclar(REPOSO.giro, 3, entrada2(sube)) : mezclar(3, REPOSO.giro, salida3(baja));
        control.contraccion =
          t < 520 ? 0.4 * entrada2(sube) : 0.4 * (1 - salida3(tramo(t, 520, 820)));
        const e = t - 520;
        const destello = e < 0 ? 0 : e < 70 ? (0.3 * e) / 70 : 0.3 * Math.exp(-(e - 70) / 150);
        control.destello = destello < 0.01 ? 0 : destello;
      }

      const paso: Paso = t < VUELTA.volver ? "deshaciendo" : "volviendo";

      if (lienzo && t < VUELTA.fin) {
        lienzo.globalCompositeOperation = "lighter";
        // Los haces vuelven de las marcas a la esfera
        marcas.forEach((marca, i) => {
          const desde = 80 + 50 * i;
          const k = tramo(t, desde, desde + 380);
          if (k <= 0 || k >= 1) return;
          const borde = bordeHacia(centro, radio, marca);
          const u = entrada3(k);
          const cabeza = { x: mezclar(marca.x, borde.x, u), y: mezclar(marca.y, borde.y, u) };
          const v = Math.max(0, u - 0.45);
          const cola = { x: mezclar(marca.x, borde.x, v), y: mezclar(marca.y, borde.y, v) };
          haz(lienzo, cola, cabeza, colores, Math.min(1, k / 0.15));
        });
        dibujarMotas(lienzo, motas, t, centro, radio, 0.55);
        if (control.destello > 0) {
          brillo(lienzo, centro, radio * 2.4, colores.lavanda, 0.4 * control.destello);
        }
      }

      return { centro, escala, control, paso };
    },
  };
}
