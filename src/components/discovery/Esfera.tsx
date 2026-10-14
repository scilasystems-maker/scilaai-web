"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import { leerTokens, type Rgb } from "./colores";
import imagenEsfera from "./esfera.webp";
import { FRAGMENTOS, VERTICES } from "./sombreadorEsfera";
import styles from "./Discovery.module.css";

// Lo que la experiencia cambia en cada fotograma (el espectáculo), sin
// volver a renderizar React
export type ControlEsfera = {
  energia: number; // 0–1: brillo y agitación
  giro: number; // velocidad de giro de la seda, en radianes por segundo
  contraccion: number; // 0–1: la esfera se encoge
  destello: number; // 0–1: fogonazo de luz
  oculta: boolean; // estallada en partículas: no hace falta dibujarla
};

export const REPOSO: Readonly<ControlEsfera> = {
  energia: 0.25,
  giro: 0.12,
  contraccion: 0,
  destello: 0,
  oculta: false,
};

// Lo que puede girar la seda en un fotograma: más allá, el barrido del
// shader ya no lo suaviza
const BARRIDO_MAXIMO = 0.6;

// Densidad de píxel máxima: el interior es suave y no gana nada con más.
// En móvil, menos todavía.
const DENSIDAD_MAXIMA = 1.5;
const DENSIDAD_MAXIMA_TACTIL = 1.25;
// En reposo el movimiento es muy lento: bastan 30 fotogramas por segundo
const PASO_EN_REPOSO = 1 / 30;

const OPCIONES: WebGLContextAttributes = {
  alpha: true,
  premultipliedAlpha: true,
  antialias: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
  // Sin aceleración gráfica se usa la imagen: dibujar el shader con el
  // procesador haría lenta la página
  failIfMajorPerformanceCaveat: true,
};

const UNIFORMS = [
  "uTiempo",
  "uGiro",
  "uBarrido",
  "uEnergia",
  "uContraccion",
  "uDestello",
  "uPixel",
  "uRaton",
  "uIndigo",
  "uIndigoClaro",
  "uBlanco",
  "uCian",
  "uLila",
  "uVioleta",
  "uRosa",
] as const;

// Colores del shader, de los tokens de globals.css (de 0 a 1)
function leerColores() {
  const t = leerTokens([
    "indigo",
    "azul",
    "blanco",
    "cian",
    "lavanda",
    "violeta",
    "magenta",
  ] as const);
  const normal = (rgb: Rgb) => rgb.map((canal) => canal / 255);
  return {
    uIndigo: normal(t.indigo),
    // El cristal se aclara hacia el borde: índigo mezclado con azul
    uIndigoClaro: normal(t.indigo).map((canal, i) => canal * 0.4 + (t.azul[i] / 255) * 0.6),
    uBlanco: normal(t.blanco),
    uCian: normal(t.cian),
    uLila: normal(t.lavanda),
    uVioleta: normal(t.violeta),
    uRosa: normal(t.magenta),
  };
}

// Compila y enlaza sin esperar: con KHR_parallel_shader_compile el
// navegador lo hace en otro hilo y no bloquea la página
function crearPrograma(gl: WebGLRenderingContext) {
  const programa = gl.createProgram();
  if (!programa) return null;
  const fuentes = [
    [gl.VERTEX_SHADER, VERTICES],
    [gl.FRAGMENT_SHADER, FRAGMENTOS],
  ] as const;
  for (const [tipo, fuente] of fuentes) {
    const shader = gl.createShader(tipo);
    if (!shader) return null;
    gl.shaderSource(shader, fuente);
    gl.compileShader(shader);
    gl.attachShader(programa, shader);
  }
  gl.linkProgram(programa);
  return programa;
}

// Trabajo no urgente: cuando el navegador esté desocupado
function cuandoHayaTiempo(tarea: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(tarea, { timeout: 600 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(tarea, 60);
  return () => clearTimeout(id);
}

// Esfera de cristal índigo con cintas de luz líquida dentro: un fragment
// shader propio de WebGL sobre un rectángulo, sin librerías 3D. Se dibuja
// solo mientras está en pantalla, con la densidad de píxel limitada y a 30
// fotogramas por segundo en reposo.
// Con movimiento reducido, sin WebGL o si el navegador pierde el contexto
// gráfico, se muestra la misma esfera como imagen fija (WebP con
// transparencia, renderizada con este shader en reposo).
export function Esfera({
  control,
  estatica,
}: {
  control: RefObject<ControlEsfera>;
  estatica: boolean;
}) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [estado, setEstado] = useState<"cargando" | "lista" | "fallo">("cargando");
  const conImagen = estatica || estado === "fallo";

  useEffect(() => {
    const elemento = lienzo.current;
    if (conImagen || !elemento) return;

    let cancelado = false;
    let gl: WebGLRenderingContext | null = null;
    let programa: WebGLProgram | null = null;
    let triangulo: WebGLBuffer | null = null;
    const u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

    let fotograma = 0;
    let espera = 0;
    let preparado = false;
    let visible = false;
    let pintado = false;
    let ultimo = 0;
    let acumulado = 0;
    let tiempo = 0;
    let giro = 0;
    // Ratón: posición del puntero (en píxeles de la pantalla) y paralaje
    // suavizado, de -1 a 1
    let puntero: { x: number; y: number } | null = null;
    const raton = { x: 0, y: 0, objetivoX: 0, objetivoY: 0 };

    const tactil = window.matchMedia("(pointer: coarse)").matches;
    const conRaton = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;

    const ajustarTamano = () => {
      if (!gl) return;
      const densidad = Math.min(
        window.devicePixelRatio || 1,
        tactil ? DENSIDAD_MAXIMA_TACTIL : DENSIDAD_MAXIMA,
      );
      // Medida de maquetación: no cambia al escalar la esfera con transform
      const ancho = Math.max(1, Math.round(elemento.clientWidth * densidad));
      const alto = Math.max(1, Math.round(elemento.clientHeight * densidad));
      if (elemento.width !== ancho || elemento.height !== alto) {
        elemento.width = ancho;
        elemento.height = alto;
      }
      gl.viewport(0, 0, ancho, alto);
      gl.uniform1f(u.uPixel, 2 / ancho);
      // Al cambiar el tamaño el lienzo se borra: se repinta enseguida
      pintado = false;
    };

    const dibujar = (ahora: number) => {
      fotograma = requestAnimationFrame(dibujar);
      if (!gl) return;
      const dt = ultimo ? Math.min((ahora - ultimo) / 1000, 0.1) : 0;
      ultimo = ahora;
      acumulado += dt;
      const c = control.current;
      // Estallada en partículas no se ve: no se dibuja, pero el tiempo sigue
      if (c.oculta) {
        tiempo += acumulado * (0.5 + 1.5 * c.energia);
        acumulado = 0;
        return;
      }
      const enReposo =
        c.energia <= REPOSO.energia + 0.02 &&
        c.giro <= REPOSO.giro + 0.01 &&
        c.contraccion === 0 &&
        c.destello === 0;
      if (enReposo && pintado && acumulado < PASO_EN_REPOSO) return;
      const paso = acumulado;
      acumulado = 0;

      tiempo += paso * (0.5 + 1.5 * c.energia);
      giro = (giro + paso * c.giro) % (Math.PI * 2);

      if (puntero) {
        const caja = elemento.getBoundingClientRect();
        const x = (puntero.x - (caja.left + caja.width / 2)) / (window.innerWidth / 2);
        const y = (puntero.y - (caja.top + caja.height / 2)) / (window.innerHeight / 2);
        raton.objetivoX = Math.max(-1, Math.min(1, x));
        raton.objetivoY = Math.max(-1, Math.min(1, -y));
        puntero = null;
      }
      const suavizado = 1 - Math.exp(-paso * 3);
      raton.x += (raton.objetivoX - raton.x) * suavizado;
      raton.y += (raton.objetivoY - raton.y) * suavizado;

      gl.uniform1f(u.uTiempo, tiempo);
      gl.uniform1f(u.uGiro, giro);
      // Girando muy deprisa, el shader reparte tres muestras en lo que gira
      // en este fotograma
      gl.uniform1f(u.uBarrido, Math.min(paso * c.giro, BARRIDO_MAXIMO));
      gl.uniform1f(u.uEnergia, c.energia);
      gl.uniform1f(u.uContraccion, c.contraccion);
      gl.uniform1f(u.uDestello, c.destello);
      gl.uniform2f(u.uRaton, raton.x, raton.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!pintado) {
        pintado = true;
        setEstado("lista");
      }
    };

    const arrancar = () => {
      if (fotograma || !preparado || !visible || document.hidden) return;
      ultimo = 0;
      fotograma = requestAnimationFrame(dibujar);
    };
    const parar = () => {
      cancelAnimationFrame(fotograma);
      fotograma = 0;
    };

    const alCambiarVisibilidad = () => (document.hidden ? parar() : arrancar());
    const alMoverRaton = (evento: PointerEvent) => {
      if (evento.pointerType === "mouse") {
        puntero = { x: evento.clientX, y: evento.clientY };
      }
    };
    const alPerderContexto = (evento: Event) => {
      evento.preventDefault();
      parar();
      setEstado("fallo");
    };

    const observadorTamano = new ResizeObserver(ajustarTamano);
    const observadorVista = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      if (visible) arrancar();
      else parar();
    });

    const preparar = () => {
      if (!gl || !programa) return;
      gl.useProgram(programa);
      triangulo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, triangulo);
      // Un triángulo que cubre todo el lienzo
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const posicion = gl.getAttribLocation(programa, "aPosicion");
      gl.enableVertexAttribArray(posicion);
      gl.vertexAttribPointer(posicion, 2, gl.FLOAT, false, 0, 0);
      for (const nombre of UNIFORMS) u[nombre] = gl.getUniformLocation(programa, nombre);
      for (const [nombre, color] of Object.entries(leerColores())) {
        gl.uniform3fv(u[nombre as keyof typeof u], color);
      }
      gl.clearColor(0, 0, 0, 0);
      preparado = true;
      ajustarTamano();
      observadorTamano.observe(elemento);
      observadorVista.observe(elemento);
      document.addEventListener("visibilitychange", alCambiarVisibilidad);
      if (conRaton) window.addEventListener("pointermove", alMoverRaton, { passive: true });
    };

    const iniciar = () => {
      if (cancelado) return;
      gl = elemento.getContext("webgl", OPCIONES) as WebGLRenderingContext | null;
      programa = gl && !gl.isContextLost() ? crearPrograma(gl) : null;
      if (!gl || !programa) {
        setEstado("fallo");
        return;
      }
      elemento.addEventListener("webglcontextlost", alPerderContexto);
      const paralelo = gl.getExtension("KHR_parallel_shader_compile");
      const comprobar = () => {
        if (cancelado || !gl || !programa) return;
        if (paralelo && !gl.getProgramParameter(programa, paralelo.COMPLETION_STATUS_KHR)) {
          espera = requestAnimationFrame(comprobar);
          return;
        }
        if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
          if (process.env.NODE_ENV !== "production") {
            console.warn("[Esfera]", gl.getProgramInfoLog(programa));
          }
          setEstado("fallo");
          return;
        }
        preparar();
      };
      comprobar();
    };

    const cancelarInicio = cuandoHayaTiempo(iniciar);

    return () => {
      cancelado = true;
      cancelarInicio();
      cancelAnimationFrame(espera);
      parar();
      observadorTamano.disconnect();
      observadorVista.disconnect();
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      window.removeEventListener("pointermove", alMoverRaton);
      elemento.removeEventListener("webglcontextlost", alPerderContexto);
      if (gl && !gl.isContextLost()) {
        gl.deleteBuffer(triangulo);
        gl.deleteProgram(programa);
      }
    };
  }, [conImagen, control]);

  if (conImagen) {
    return (
      <Image
        src={imagenEsfera}
        alt=""
        unoptimized
        loading="eager"
        draggable={false}
        className={styles.imagenEsfera}
      />
    );
  }

  return (
    <canvas
      ref={lienzo}
      aria-hidden="true"
      data-lista={estado === "lista" || undefined}
      className={styles.lienzoEsfera}
    />
  );
}
