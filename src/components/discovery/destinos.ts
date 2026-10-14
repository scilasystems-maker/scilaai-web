import { IDA, LLEGADAS, TIPO, type Punto } from "./espectaculo";

// Puntos de luz del espectáculo, medidos en la maqueta real y en coordenadas
// de la página:
// - el texto elegido, que se deshace en polvo hacia la esfera;
// - el esquema del mapa (ya maquetado aunque aún no se vea): sus textos, el
//   círculo de cada etapa, el de la esfera y los haces que las unen. Cada
//   elemento lleva data-luz con lo que dibujan sus partículas.

export type Destino = Punto & { orden: number; tipo: number };

// Píxeles con tinta: alfa por encima de este valor
const TINTA = 110;
const MARGEN = 4;
// Separación de los puntos en círculos, haces y bordes de las etiquetas
const SEPARACION = 3.5;

let lienzo: HTMLCanvasElement | null = null;

// Lienzo aparte donde se pinta el texto para leer sus píxeles
function lienzoDeTrabajo(ancho: number, alto: number) {
  lienzo ??= document.createElement("canvas");
  if (lienzo.width < ancho || lienzo.height < alto) {
    lienzo.width = Math.max(lienzo.width, ancho);
    lienzo.height = Math.max(lienzo.height, alto);
  }
  const contexto = lienzo.getContext("2d", { willReadFrequently: true });
  if (!contexto) return null;
  contexto.setTransform(1, 0, 0, 1, 0, 0);
  contexto.clearRect(0, 0, ancho, alto);
  contexto.fillStyle = "#fff";
  return contexto;
}

// Un punto por cada `paso` píxeles con tinta, algo movido para que no se
// note la rejilla
function leerTinta(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  origen: Punto,
  paso: number,
) {
  const datos = contexto.getImageData(0, 0, ancho, alto).data;
  const puntos: Punto[] = [];
  for (let y = paso / 2; y < alto; y += paso) {
    for (let x = paso / 2; x < ancho; x += paso) {
      if (datos[(Math.floor(y) * ancho + Math.floor(x)) * 4 + 3] > TINTA) {
        puntos.push({
          x: origen.x + x + (Math.random() - 0.5) * paso * 0.4,
          y: origen.y + y + (Math.random() - 0.5) * paso * 0.4,
        });
      }
    }
  }
  return puntos;
}

function prepararFuente(contexto: CanvasRenderingContext2D, estilo: CSSStyleDeclaration) {
  contexto.font = `${estilo.fontStyle} ${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
  if ("letterSpacing" in contexto) {
    contexto.letterSpacing = estilo.letterSpacing === "normal" ? "0px" : estilo.letterSpacing;
  }
}

// El texto de un elemento: cada palabra se pinta donde la maqueta el
// navegador (así se respetan los saltos de línea) y se toman sus píxeles
function puntosDeTexto(elemento: HTMLElement, paso: number) {
  const caja = elemento.getBoundingClientRect();
  if (caja.width < 1 || caja.height < 1) return [];
  const ancho = Math.ceil(caja.width) + MARGEN * 2;
  const alto = Math.ceil(caja.height) + MARGEN * 2;
  const contexto = lienzoDeTrabajo(ancho, alto);
  if (!contexto) return [];
  const estilo = getComputedStyle(elemento);
  prepararFuente(contexto, estilo);
  const mayusculas = estilo.textTransform === "uppercase";
  const rango = document.createRange();
  const recorrido = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT);
  for (let nodo = recorrido.nextNode(); nodo; nodo = recorrido.nextNode()) {
    for (const palabra of (nodo.textContent ?? "").matchAll(/\S+/g)) {
      const inicio = palabra.index ?? 0;
      rango.setStart(nodo, inicio);
      rango.setEnd(nodo, inicio + palabra[0].length);
      const r = rango.getBoundingClientRect();
      // Lo que el elemento recorta (las líneas de más del título) no cuenta
      if (r.width < 1 || r.bottom > caja.bottom + 1) continue;
      const escrita = mayusculas ? palabra[0].toLocaleUpperCase("es") : palabra[0];
      const medida = contexto.measureText(escrita);
      const sube = Number.isFinite(medida.fontBoundingBoxAscent) ? medida.fontBoundingBoxAscent : r.height * 0.78;
      const baja = Number.isFinite(medida.fontBoundingBoxDescent) ? medida.fontBoundingBoxDescent : r.height * 0.22;
      const base = r.top + (r.height - sube - baja) / 2 + sube;
      // Ajustada al ancho real de la palabra (por si el lienzo no aplica el
      // espaciado entre letras)
      const escala = medida.width > 0 ? r.width / medida.width : 1;
      contexto.setTransform(escala, 0, 0, 1, r.left - caja.left + MARGEN, 0);
      contexto.fillText(escrita, 0, base - caja.top + MARGEN);
    }
  }
  contexto.setTransform(1, 0, 0, 1, 0, 0);
  const origen = { x: caja.left + window.scrollX - MARGEN, y: caja.top + window.scrollY - MARGEN };
  return leerTinta(contexto, ancho, alto, origen, paso);
}

// Lo escrito en el cuadro de texto, con su misma fuente y donde se ve
function puntosDeCampo(entrada: HTMLInputElement, paso: number) {
  const caja = entrada.getBoundingClientRect();
  const estilo = getComputedStyle(entrada);
  const izquierda = parseFloat(estilo.paddingLeft) || 0;
  const visible = caja.width - izquierda - (parseFloat(estilo.paddingRight) || 0);
  const ancho = Math.ceil(visible) + MARGEN * 2;
  const alto = Math.ceil(caja.height) + MARGEN * 2;
  const contexto = lienzoDeTrabajo(ancho, alto);
  if (!contexto || visible < 1) return [];
  prepararFuente(contexto, estilo);
  contexto.textBaseline = "middle";
  contexto.fillText(entrada.value, MARGEN, alto / 2);
  contexto.textBaseline = "alphabetic";
  const origen = {
    x: caja.left + izquierda + window.scrollX - MARGEN,
    y: caja.top + window.scrollY - MARGEN,
  };
  return leerTinta(contexto, ancho, alto, origen, paso);
}

// El texto elegido (un tema o lo escrito), del que sale el polvo de luz
export function puntosDelOrigen(fuente: HTMLElement) {
  return fuente instanceof HTMLInputElement ? puntosDeCampo(fuente, 2.5) : puntosDeTexto(fuente, 2.5);
}

// Caja de un elemento en la página
function cajaEnPagina(elemento: Element) {
  const r = elemento.getBoundingClientRect();
  return { x: r.left + window.scrollX, y: r.top + window.scrollY, ancho: r.width, alto: r.height };
}

type Caja = ReturnType<typeof cajaEnPagina>;

function anillo(centro: Punto, radio: number) {
  const n = Math.max(10, Math.round((2 * Math.PI * radio) / SEPARACION));
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { x: centro.x + Math.cos(a) * radio, y: centro.y + Math.sin(a) * radio };
  });
}

// Borde de una etiqueta con forma de píldora
function pildora(c: Caja) {
  const r = c.alto / 2 - 0.5;
  const recta = Math.max(0, c.ancho - c.alto);
  const largo = 2 * recta + 2 * Math.PI * r;
  const n = Math.max(8, Math.round(largo / SEPARACION));
  const izquierda = { x: c.x + c.alto / 2, y: c.y + c.alto / 2 };
  const derecha = { x: izquierda.x + recta, y: izquierda.y };
  return Array.from({ length: n }, (_, i) => {
    let s = (i / n) * largo;
    if (s < recta) return { x: izquierda.x + s, y: izquierda.y - r };
    s -= recta;
    if (s < Math.PI * r) {
      const a = -Math.PI / 2 + s / r;
      return { x: derecha.x + Math.cos(a) * r, y: derecha.y + Math.sin(a) * r };
    }
    s -= Math.PI * r;
    if (s < recta) return { x: derecha.x - s, y: derecha.y + r };
    const a = Math.PI / 2 + (s - recta) / r;
    return { x: izquierda.x + Math.cos(a) * r, y: izquierda.y + Math.sin(a) * r };
  });
}

// Haz entre dos etapas: puntos a lo largo de la línea
function linea(c: Caja) {
  const horizontal = c.ancho >= c.alto;
  const largo = horizontal ? c.ancho : c.alto;
  const n = Math.max(2, Math.round(largo / (SEPARACION + 0.5)));
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n;
    const desvio = (Math.random() - 0.5) * 1.2;
    return horizontal
      ? { x: c.x + k * c.ancho, y: c.y + c.alto / 2 + desvio }
      : { x: c.x + c.ancho / 2 + desvio, y: c.y + k * c.alto };
  });
}

const centroDe = (c: Caja) => ({ x: c.x + c.ancho / 2, y: c.y + c.alto / 2 });
const limitar = (valor: number) => Math.min(1, Math.max(0, valor));

// Tareas pequeñas (una por etapa) para repartir el trabajo entre varios
// fotogramas: el espectáculo empieza en el mismo fotograma del clic
export function prepararMuestreo(capaMapa: HTMLElement, paso: number) {
  const puntos: Destino[] = [];
  const tareas: Array<() => void> = [];
  const etapas = Array.from(capaMapa.querySelectorAll<HTMLElement>("li[data-tipo]"));
  // En escritorio el esquema va de izquierda a derecha; en móvil, de arriba
  // abajo
  const a = etapas[0]?.getBoundingClientRect();
  const b = etapas[1]?.getBoundingClientRect();
  const horizontal = !!a && !!b && Math.abs(b.left - a.left) > Math.abs(b.top - a.top);
  const avance = (p: Punto, c: Caja) =>
    limitar(horizontal ? (p.x - c.x) / Math.max(1, c.ancho) : (p.y - c.y) / Math.max(1, c.alto));
  const anadir = (lista: Punto[], tipo: number, orden: (p: Punto) => number) => {
    for (const p of lista) puntos.push({ ...p, orden: orden(p), tipo });
  };

  const titulo = capaMapa.querySelector<HTMLElement>("h3[data-luz]");
  if (titulo) {
    tareas.push(() => {
      const caja = cajaEnPagina(titulo);
      anadir(puntosDeTexto(titulo, paso), TIPO.texto, (p) => 0.04 * limitar((p.x - caja.x) / caja.ancho));
    });
  }

  etapas.forEach((etapa, i) => {
    // Cada etapa empieza a formarse un poco después que la anterior; su haz,
    // entre ella y la siguiente
    const base = 0.07 + i * 0.25;
    tareas.push(() => {
      const caja = cajaEnPagina(etapa);
      const orden = (p: Punto) => base + 0.06 * avance(p, caja);
      for (const elemento of etapa.querySelectorAll<HTMLElement>("[data-luz]")) {
        const tipo = elemento.dataset.luz;
        if (tipo === "texto") {
          anadir(puntosDeTexto(elemento, paso), TIPO.texto, orden);
        } else if (tipo === "pildora") {
          anadir(puntosDeTexto(elemento, paso), TIPO.texto, orden);
          anadir(pildora(cajaEnPagina(elemento)), TIPO.texto, orden);
        } else if (tipo === "marca") {
          anadir(anillo(centroDe(cajaEnPagina(elemento)), 11), TIPO.marca, orden);
        } else if (tipo === "hueco") {
          const hueco = cajaEnPagina(elemento);
          anadir(anillo(centroDe(hueco), hueco.ancho / 2), TIPO.bola, orden);
        } else if (tipo === "haz") {
          const tramo = cajaEnPagina(elemento);
          anadir(linea(tramo), TIPO.haz, (p) => base + 0.08 + 0.15 * avance(p, tramo));
        }
      }
    });
  });

  return { tareas, puntos };
}

// Sitio de cada partícula del estallido (aB): las primeras van al esquema y
// el resto forma la bola central. Los círculos y haces entran enteros; el
// texto, si no cabe, se aclara.
export function destinosParaParticulas(puntos: Destino[], cantidad: number) {
  const maximo = Math.floor(cantidad * 0.62);
  const estructura = puntos.filter((p) => p.tipo !== TIPO.texto);
  const texto = puntos.filter((p) => p.tipo === TIPO.texto);
  const sitio = Math.max(0, maximo - estructura.length);
  const elegidos = estructura.concat(
    texto.length > sitio ? texto.filter(() => Math.random() < sitio / texto.length) : texto,
  );
  const datos = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    const p = elegidos[i];
    const llegada = p
      ? IDA.ensamblaje + p.orden * LLEGADAS.escalonado + Math.random() * LLEGADAS.azar
      : LLEGADAS.bolaDesde + Math.random() * (LLEGADAS.bolaHasta - LLEGADAS.bolaDesde);
    datos.set(p ? [p.x, p.y, llegada / 1000, p.tipo] : [0, 0, llegada / 1000, TIPO.extra], i * 4);
  }
  return datos;
}
