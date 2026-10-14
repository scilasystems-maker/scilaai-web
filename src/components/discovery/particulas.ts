import type { Rgb } from "./colores";
import { LLEGADAS, TIPO, type Circulo, type Luz, type Punto } from "./espectaculo";
import {
  FRAGMENTOS_LUZ,
  FRAGMENTOS_PARTICULAS,
  VERTICES_LUZ,
  VERTICES_PARTICULAS,
} from "./sombreadorParticulas";

// Capa del espectáculo: un lienzo WebGL 2 a pantalla completa, transparente y
// sin capturar el ratón, que solo está en la página mientras dura la
// animación. Se prepara antes, cuando el visitante se acerca a los temas: al
// hacer clic ya tiene los shaders compilados y las partículas en la GPU.

// Cuántas partículas: menos en pantallas táctiles y pequeñas, para que vaya
// fluido en un móvil de gama media
export type Presupuesto = { chispas: number; polvo: number; estallido: number };

export function calcularPresupuesto(): Presupuesto {
  const ancho = window.innerWidth;
  if (window.matchMedia("(pointer: coarse)").matches || ancho < 640) {
    return { chispas: 200, polvo: 120, estallido: 1800 };
  }
  if (ancho < 1100) return { chispas: 300, polvo: 180, estallido: 3000 };
  return { chispas: 400, polvo: 240, estallido: 4400 };
}

// Lo que cambia en cada fotograma
export type Fotograma = {
  tiempo: number; // segundos desde el clic
  vuelta: boolean;
  scroll: Punto;
  esfera: Circulo; // hueco inicial de la esfera, en la página
  mapa: Circulo; // hueco de la esfera en el mapa, en la página
  estallido: Punto; // dónde estalló, en la pantalla
  luz: Luz | null; // en la pantalla
};

export type Capa = {
  presupuesto: Presupuesto;
  mostrar(): void;
  ocultar(): void;
  ponerPolvo(puntos: Punto[]): void;
  ponerDestinos(datos: Float32Array): void;
  dibujar(fotograma: Fotograma): void;
  destruir(): void;
};

export type Colores = Record<"blanco" | "cian" | "lavanda" | "violeta", Rgb>;

const OPCIONES: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
  // Sin aceleración gráfica no hay partículas: el mapa aparece sin ellas
  failIfMajorPerformanceCaveat: true,
};

// Luz difusa y puntos con halo: no ganan nada con más densidad de píxel
const DENSIDAD_MAXIMA = 1.5;

const azar = (desde: number, hasta: number) => desde + Math.random() * (hasta - desde);

// Colores de la paleta (uColores): blanco, cian, lavanda, violeta
function elegirColor(pesos: readonly number[]) {
  let r = Math.random();
  for (let i = 0; i < pesos.length; i++) {
    r -= pesos[i];
    if (r <= 0) return i;
  }
  return 0;
}
const COLORES_CHISPA = [0.3, 0.45, 0.25, 0] as const;
const COLORES_ESTALLIDO = [0.22, 0.36, 0.32, 0.1] as const;

// Datos fijos de cada partícula (ver sombreadorParticulas.ts). El polvo se
// rellena al elegir y los sitios del esquema, al medir el mapa.
function generar({ chispas, polvo, estallido }: Presupuesto) {
  const total = chispas + polvo + estallido;
  const a = new Float32Array(total * 4);
  const b = new Float32Array(total * 4);
  const c = new Float32Array(total * 4);
  for (let i = 0; i < total; i++) {
    const j = i * 4;
    if (i < chispas) {
      // Nacen cada vez más seguidas hasta el final de la carga y todas
      // giran en el mismo sentido: un remolino que entra en la esfera
      const nace = 0.62 * Math.sqrt(Math.random());
      a.set([Math.random(), 0, azar(0.1, 0.32), nace], j);
      b.set([0, 0, Math.max(0.12, Math.min(azar(0.3, 0.5), 0.79 - nace)), TIPO.chispa], j);
      c.set([Math.random(), Math.random(), azar(0.9, 1.7), elegirColor(COLORES_CHISPA)], j);
    } else if (i < chispas + polvo) {
      b[j + 3] = TIPO.vacia;
    } else {
      // Desde un punto de la esfera, en cualquier dirección: muchas cerca y
      // pocas muy lejos
      const radio = Math.sqrt(Math.random());
      const angulo = Math.random() * Math.PI * 2;
      a.set(
        [
          Math.cos(angulo) * radio,
          Math.sin(angulo) * radio,
          Math.random() * Math.PI * 2,
          0.06 + 0.95 * Math.random() ** 2,
        ],
        j,
      );
      b.set([0, 0, azar(LLEGADAS.bolaDesde, LLEGADAS.bolaHasta) / 1000, TIPO.extra], j);
      c.set([Math.random(), Math.random(), azar(0.9, 2), elegirColor(COLORES_ESTALLIDO)], j);
    }
  }
  return { total, a, b, c };
}

const UNIFORMS_PARTICULAS = [
  "uTiempo",
  "uModo",
  "uVista",
  "uScroll",
  "uEsfera",
  "uRadio",
  "uMapa",
  "uRadioMapa",
  "uEstallido",
  "uColores",
] as const;

const UNIFORMS_LUZ = [
  "uVista",
  "uDensidad",
  "uCentro",
  "uRadio",
  "uLuz",
  "uLuz2",
  "uColores",
] as const;

// Compila y enlaza sin esperar: con KHR_parallel_shader_compile el
// navegador lo hace en otro hilo
function crearPrograma(gl: WebGL2RenderingContext, vertices: string, fragmentos: string) {
  const programa = gl.createProgram();
  if (!programa) return null;
  for (const [tipo, fuente] of [
    [gl.VERTEX_SHADER, vertices],
    [gl.FRAGMENT_SHADER, fragmentos],
  ] as const) {
    const shader = gl.createShader(tipo);
    if (!shader) return null;
    gl.shaderSource(shader, fuente);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  return programa;
}

type Ubicaciones<T extends string> = Record<T, WebGLUniformLocation | null>;

function ubicar<T extends string>(gl: WebGL2RenderingContext, programa: WebGLProgram, nombres: readonly T[]) {
  const u = {} as Ubicaciones<T>;
  for (const nombre of nombres) u[nombre] = gl.getUniformLocation(programa, nombre);
  return u;
}

export function crearCapa(presupuesto: Presupuesto, colores: Colores): Capa | null {
  const lienzo = document.createElement("canvas");
  lienzo.setAttribute("aria-hidden", "true");
  Object.assign(lienzo.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    // Por encima de todo, también de la navegación: la luz cruza la pantalla
    zIndex: "55",
  });
  lienzo.width = 1;
  lienzo.height = 1;

  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = lienzo.getContext("webgl2", OPCIONES);
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const contexto = gl;

  const programaParticulas = crearPrograma(contexto, VERTICES_PARTICULAS, FRAGMENTOS_PARTICULAS);
  const programaLuz = crearPrograma(contexto, VERTICES_LUZ, FRAGMENTOS_LUZ);
  if (!programaParticulas || !programaLuz) return null;
  const paralelo = contexto.getExtension("KHR_parallel_shader_compile");

  // Partículas: un cuadrado (4 esquinas) instanciado una vez por partícula
  const { total, a, b, c } = generar(presupuesto);
  const inicioPolvo = presupuesto.chispas;
  const inicioEstallido = presupuesto.chispas + presupuesto.polvo;
  const vao = contexto.createVertexArray();
  contexto.bindVertexArray(vao);
  const atributo = (ubicacion: number, datos: Float32Array, tamano: number, divisor: number) => {
    const buffer = contexto.createBuffer();
    contexto.bindBuffer(contexto.ARRAY_BUFFER, buffer);
    contexto.bufferData(contexto.ARRAY_BUFFER, datos, divisor ? contexto.DYNAMIC_DRAW : contexto.STATIC_DRAW);
    contexto.enableVertexAttribArray(ubicacion);
    contexto.vertexAttribPointer(ubicacion, tamano, contexto.FLOAT, false, 0, 0);
    contexto.vertexAttribDivisor(ubicacion, divisor);
    return buffer;
  };
  const buffers = [
    atributo(0, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2, 0),
    atributo(1, a, 4, 1),
    atributo(2, b, 4, 1),
    atributo(3, c, 4, 1),
  ];
  contexto.bindVertexArray(null);
  // La luz de fondo no lleva atributos: los vértices salen de gl_VertexID
  const vaoLuz = contexto.createVertexArray();

  let lista = false;
  let fallo = false;
  let perdida = false;
  let uParticulas: Ubicaciones<(typeof UNIFORMS_PARTICULAS)[number]> | null = null;
  let uLuz: Ubicaciones<(typeof UNIFORMS_LUZ)[number]> | null = null;

  // ¿Ya están compilados? Sin la extensión, la primera consulta espera
  const comprobar = () => {
    if (lista || fallo) return lista;
    if (
      paralelo &&
      !(
        contexto.getProgramParameter(programaParticulas, paralelo.COMPLETION_STATUS_KHR) &&
        contexto.getProgramParameter(programaLuz, paralelo.COMPLETION_STATUS_KHR)
      )
    ) {
      return false;
    }
    if (
      !contexto.getProgramParameter(programaParticulas, contexto.LINK_STATUS) ||
      !contexto.getProgramParameter(programaLuz, contexto.LINK_STATUS)
    ) {
      fallo = true;
      if (process.env.NODE_ENV !== "production") {
        console.warn(
          "[Partículas]",
          contexto.getProgramInfoLog(programaParticulas),
          contexto.getProgramInfoLog(programaLuz),
        );
      }
      return false;
    }
    const paleta = [colores.blanco, colores.cian, colores.lavanda, colores.violeta].flatMap((rgb) =>
      rgb.map((canal) => canal / 255),
    );
    uParticulas = ubicar(contexto, programaParticulas, UNIFORMS_PARTICULAS);
    contexto.useProgram(programaParticulas);
    contexto.uniform3fv(uParticulas.uColores, paleta);
    uLuz = ubicar(contexto, programaLuz, UNIFORMS_LUZ);
    contexto.useProgram(programaLuz);
    contexto.uniform3fv(uLuz.uColores, paleta);
    lista = true;
    return true;
  };

  const alPerder = (evento: Event) => {
    evento.preventDefault();
    perdida = true;
  };
  lienzo.addEventListener("webglcontextlost", alPerder);

  // Medida del lienzo en la pantalla y de su memoria
  let ancho = 0;
  let alto = 0;
  let densidad = 1;
  const ajustar = () => {
    ancho = lienzo.clientWidth || document.documentElement.clientWidth;
    alto = lienzo.clientHeight || window.innerHeight;
    densidad = Math.min(window.devicePixelRatio || 1, DENSIDAD_MAXIMA);
    const w = Math.max(1, Math.round(ancho * densidad));
    const h = Math.max(1, Math.round(alto * densidad));
    if (lienzo.width !== w || lienzo.height !== h) {
      lienzo.width = w;
      lienzo.height = h;
    }
  };

  const subir = (buffer: WebGLBuffer | null, desde: number, datos: Float32Array) => {
    contexto.bindBuffer(contexto.ARRAY_BUFFER, buffer);
    contexto.bufferSubData(contexto.ARRAY_BUFFER, desde * 16, datos);
  };

  return {
    presupuesto,

    mostrar() {
      if (!lienzo.isConnected) document.body.append(lienzo);
      ajustar();
    },

    // Fuera de la página y sin memoria para la imagen hasta la próxima vez
    ocultar() {
      lienzo.remove();
      lienzo.width = 1;
      lienzo.height = 1;
    },

    // El texto elegido se deshace en polvo de luz de izquierda a derecha
    ponerPolvo(puntos) {
      const n = presupuesto.polvo;
      const elegidos = puntos.length > n ? puntos.filter(() => Math.random() < n / puntos.length) : puntos;
      const pa = new Float32Array(n * 4);
      const pb = new Float32Array(n * 4);
      const pc = new Float32Array(n * 4);
      let izquierda = Infinity;
      let derecha = -Infinity;
      for (const p of elegidos) {
        izquierda = Math.min(izquierda, p.x);
        derecha = Math.max(derecha, p.x);
      }
      const anchura = Math.max(1, derecha - izquierda);
      for (let i = 0; i < n; i++) {
        const j = i * 4;
        const p = elegidos[i];
        if (!p) {
          pb[j + 3] = TIPO.vacia;
          continue;
        }
        const fx = (p.x - izquierda) / anchura;
        pa.set([p.x, p.y, azar(-0.3, 0.3), 0.05 + 0.3 * fx ** 0.8 + azar(0, 0.04)], j);
        pb.set([0, 0, azar(0.3, 0.42), TIPO.polvo], j);
        pc.set([Math.random(), Math.random(), azar(0.8, 1.4), elegirColor(COLORES_CHISPA)], j);
      }
      subir(buffers[1], inicioPolvo, pa);
      subir(buffers[2], inicioPolvo, pb);
      subir(buffers[3], inicioPolvo, pc);
    },

    // Sitio en el esquema de cada partícula del estallido (aB)
    ponerDestinos(datos) {
      subir(buffers[2], inicioEstallido, datos.subarray(0, presupuesto.estallido * 4));
    },

    dibujar(f) {
      if (perdida || !comprobar() || !uParticulas || !uLuz) return;
      ajustar();
      contexto.viewport(0, 0, lienzo.width, lienzo.height);
      contexto.clearColor(0, 0, 0, 0);
      contexto.clear(contexto.COLOR_BUFFER_BIT);
      contexto.enable(contexto.BLEND);
      contexto.blendFunc(contexto.ONE, contexto.ONE);

      if (f.luz) {
        const l = f.luz;
        contexto.useProgram(programaLuz);
        contexto.bindVertexArray(vaoLuz);
        contexto.uniform2f(uLuz.uVista, ancho, alto);
        contexto.uniform1f(uLuz.uDensidad, lienzo.width / ancho);
        contexto.uniform2f(uLuz.uCentro, l.centro.x, l.centro.y);
        contexto.uniform1f(uLuz.uRadio, l.radio);
        contexto.uniform4f(uLuz.uLuz, l.carga, l.destello, l.onda, l.ondaAlfa);
        contexto.uniform4f(uLuz.uLuz2, l.onda2, l.onda2Alfa, l.anillo, l.anilloAlfa);
        contexto.drawArrays(contexto.TRIANGLES, 0, 3);
      }

      const u = uParticulas;
      contexto.useProgram(programaParticulas);
      contexto.bindVertexArray(vao);
      contexto.uniform1f(u.uTiempo, f.tiempo);
      contexto.uniform1f(u.uModo, f.vuelta ? 1 : 0);
      contexto.uniform2f(u.uVista, ancho, alto);
      contexto.uniform2f(u.uScroll, f.scroll.x, f.scroll.y);
      contexto.uniform2f(u.uEsfera, f.esfera.x, f.esfera.y);
      contexto.uniform1f(u.uRadio, f.esfera.r);
      contexto.uniform2f(u.uMapa, f.mapa.x, f.mapa.y);
      contexto.uniform1f(u.uRadioMapa, f.mapa.r);
      contexto.uniform2f(u.uEstallido, f.estallido.x, f.estallido.y);
      contexto.drawArraysInstanced(contexto.TRIANGLE_STRIP, 0, 4, total);
      contexto.bindVertexArray(null);
    },

    destruir() {
      lienzo.removeEventListener("webglcontextlost", alPerder);
      lienzo.remove();
      contexto.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
