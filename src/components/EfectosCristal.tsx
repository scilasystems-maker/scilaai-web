"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const SVG = "http://www.w3.org/2000/svg";

// Cada botón de cristal lleva un data-cristal propio (navegacion, hablemos,
// principal…): identifica su filtro y sus reglas de estilo
const SELECTOR = "[data-cristal]";

// Cada canal de color se desplaza un poco distinto: en el borde aparece una
// ligera dispersión, como en una lente
const CANALES = [
  { factor: 1, matriz: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { factor: 0.92, matriz: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { factor: 0.84, matriz: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
];

// Mapa de desplazamiento de una píldora (rojo = x, verde = y; 128 = quieto).
// En el centro no desplaza nada. En la franja del borde toma el fondo de más
// adentro, cada vez más cerca del borde y con el perfil de un canto
// redondeado: el fondo se curva y se amplía como a través de una gota.
// Se calcula a media resolución (el mapa es suave y el filtro lo amplía) y
// se codifica como PNG fuera del hilo principal.
function mapaDeRefraccion(ancho: number, alto: number, borde: number) {
  const escala = 0.5;
  const w = Math.ceil(ancho * escala);
  const h = Math.ceil(alto * escala);
  const lienzo = document.createElement("canvas");
  lienzo.width = w;
  lienzo.height = h;
  const contexto = lienzo.getContext("2d");
  if (!contexto) return Promise.resolve(null);
  const imagen = contexto.createImageData(w, h);
  const radio = alto / 2;
  const recta = ancho / 2 - radio; // mitad del tramo recto
  for (let y = 0; y < h; y++) {
    const py = (y + 0.5) / escala - radio;
    for (let x = 0; x < w; x++) {
      const px = (x + 0.5) / escala - ancho / 2;
      // Distancia al borde y dirección hacia fuera
      const qx = Math.abs(px) - recta;
      let distancia: number;
      let nx = 0;
      let ny = Math.sign(py);
      if (qx > 0) {
        const l = Math.sqrt(qx * qx + py * py) || 1;
        distancia = radio - l;
        nx = (Math.sign(px) * qx) / l;
        ny = py / l;
      } else {
        distancia = radio - Math.abs(py);
      }
      let dx = 0;
      let dy = 0;
      if (distancia > 0 && distancia < borde) {
        const t = 1 - distancia / borde;
        const fuerza = 1 - Math.sqrt(1 - t * t);
        dx = -nx * fuerza;
        dy = -ny * fuerza;
      }
      const i = (y * w + x) * 4;
      imagen.data[i] = 128 + dx * 127;
      imagen.data[i + 1] = 128 + dy * 127;
      imagen.data[i + 2] = 128;
      imagen.data[i + 3] = 255;
    }
  }
  contexto.putImageData(imagen, 0, 0);
  return new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver)).then(
    async (png) => {
      if (!png) return null;
      // Decodificado antes de usarlo: un feImage sin imagen desplazaría
      // todo el fondo durante un instante
      const url = URL.createObjectURL(png);
      const prueba = new Image();
      prueba.src = url;
      await prueba.decode().catch(() => undefined);
      return url;
    },
  );
}

// Trabajo no urgente: cuando el navegador esté desocupado
function cuandoHayaTiempo(tarea: () => void) {
  if ("requestIdleCallback" in window) {
    const id = requestIdleCallback(tarea, { timeout: 3000 });
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(tarea, 300);
  return () => clearTimeout(id);
}

// Filtro de refracción: el fondo pasa por el mapa una vez por canal y los
// tres canales se vuelven a juntar
function crearFiltro(id: string, escala: number) {
  const filtro = document.createElementNS(SVG, "filter");
  filtro.id = id;
  filtro.setAttribute("x", "0");
  filtro.setAttribute("y", "0");
  filtro.setAttribute("filterUnits", "userSpaceOnUse");
  // Sin esto, los valores del mapa se leerían en RGB lineal y también se
  // desplazaría el centro
  filtro.setAttribute("color-interpolation-filters", "sRGB");

  const mapa = document.createElementNS(SVG, "feImage");
  mapa.setAttribute("x", "0");
  mapa.setAttribute("y", "0");
  mapa.setAttribute("preserveAspectRatio", "none");
  mapa.setAttribute("result", "mapa");
  filtro.append(mapa);

  CANALES.forEach(({ factor, matriz }, i) => {
    const desplazamiento = document.createElementNS(SVG, "feDisplacementMap");
    desplazamiento.setAttribute("in", "SourceGraphic");
    desplazamiento.setAttribute("in2", "mapa");
    desplazamiento.setAttribute("scale", String(escala * factor));
    desplazamiento.setAttribute("xChannelSelector", "R");
    desplazamiento.setAttribute("yChannelSelector", "G");
    const canal = document.createElementNS(SVG, "feColorMatrix");
    canal.setAttribute("type", "matrix");
    canal.setAttribute("values", matriz);
    canal.setAttribute("result", `canal${i}`);
    filtro.append(desplazamiento, canal);
  });

  const mezcla = document.createElementNS(SVG, "feBlend");
  mezcla.setAttribute("in", "canal0");
  mezcla.setAttribute("in2", "canal1");
  mezcla.setAttribute("mode", "screen");
  mezcla.setAttribute("result", "mezcla");
  const final = document.createElementNS(SVG, "feBlend");
  final.setAttribute("in", "mezcla");
  final.setAttribute("in2", "canal2");
  final.setAttribute("mode", "screen");
  filtro.append(mezcla, final);

  return { filtro, mapa };
}

// Reglas [data-cristal="clave"] { … } en la hoja propia de este componente.
// Las variables se escriben ahí y no en el atributo style de los botones:
// tocar el HTML de React antes de que se hidrate la página rompería la
// hidratación.
function crearReglas(hoja: CSSStyleSheet) {
  const reglas = new Map<string, CSSStyleRule>();
  return {
    de(clave: string) {
      let regla = reglas.get(clave);
      if (!regla) {
        const i = hoja.insertRule(`[data-cristal="${clave}"] {}`, hoja.cssRules.length);
        regla = hoja.cssRules[i] as CSSStyleRule;
        reglas.set(clave, regla);
      }
      return regla;
    },
    borrar() {
      for (const regla of reglas.values()) {
        const i = Array.prototype.indexOf.call(hoja.cssRules, regla);
        if (i >= 0) hoja.deleteRule(i);
      }
      reglas.clear();
    },
  };
}

// Solo Chromium (Chrome, Edge) aplica filtros SVG en backdrop-filter. Es
// también el único que expone navigator.userAgentData: Safari y Firefox
// aceptarían la sintaxis, pero se quedarían sin desenfoque.
function admiteRefraccion() {
  return "userAgentData" in navigator && CSS.supports("backdrop-filter", "url(#a) blur(1px)");
}

// Efectos de los botones de cristal (Cristal.module.css), para toda la web:
// el reflejo que sigue al cursor y la refracción del borde en Chromium.
export function EfectosCristal() {
  const ruta = usePathname();
  const contenedor = useRef<SVGSVGElement>(null);
  const estilos = useRef<HTMLStyleElement>(null);

  // El brillo sigue ligeramente al cursor: un solo oyente escribe
  // --reflejo-x y --reflejo-y (de -1 a 1) para el cristal que hay bajo el
  // ratón, sin volver a renderizar React. El CSS solo los usa mientras el
  // ratón está encima, así que no hace falta borrarlos al salir. Solo con
  // ratón y sin movimiento reducido.
  useEffect(() => {
    const hoja = estilos.current?.sheet;
    const conRaton = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!hoja || !conRaton.matches) return;
    const reglas = crearReglas(hoja);

    const mover = (evento: PointerEvent) => {
      if (evento.pointerType !== "mouse" || !(evento.target instanceof Element)) {
        return;
      }
      const cristal = evento.target.closest<HTMLElement>(SELECTOR);
      const clave = cristal?.dataset.cristal;
      if (!cristal || !clave) return;
      const caja = cristal.getBoundingClientRect();
      const x = ((evento.clientX - caja.left) / caja.width) * 2 - 1;
      const y = ((evento.clientY - caja.top) / caja.height) * 2 - 1;
      const regla = reglas.de(clave);
      regla.style.setProperty("--reflejo-x", x.toFixed(3));
      regla.style.setProperty("--reflejo-y", y.toFixed(3));
    };

    document.addEventListener("pointermove", mover, { passive: true });
    return () => {
      document.removeEventListener("pointermove", mover);
      reglas.borrar();
    };
  }, []);

  // Refracción: un filtro a la medida de cada botón, que se rehace si cambia
  // de tamaño. No es urgente: los mapas se generan de uno en uno cuando el
  // navegador está desocupado, fuera de la carga de la página. Se vuelve a
  // buscar los botones al cambiar de página.
  useEffect(() => {
    const svg = contenedor.current;
    const hoja = estilos.current?.sheet;
    if (!svg || !hoja || !admiteRefraccion()) return;
    const reglas = crearReglas(hoja);
    const filtros = new Map<
      string,
      { filtro: SVGFilterElement; mapa: SVGFEImageElement; medida: string; url: string }
    >();
    const pendientes = new Set<HTMLElement>();
    let cancelar: (() => void) | null = null;
    let activo = true;

    const ajustar = async (boton: HTMLElement) => {
      const clave = boton.dataset.cristal;
      const ancho = boton.offsetWidth;
      const alto = boton.offsetHeight;
      if (!clave || !ancho || !alto) return; // oculto (la cápsula en móvil)
      const medida = `${ancho}x${alto}`;
      let datos = filtros.get(clave);
      if (datos?.medida === medida) return;
      const estilo = getComputedStyle(boton);
      const borde = parseFloat(estilo.getPropertyValue("--refraccion-borde")) || 12;
      const url = await mapaDeRefraccion(ancho, alto, Math.min(borde, alto / 2));
      if (!url) return;
      if (!activo) {
        URL.revokeObjectURL(url);
        return;
      }
      if (!datos) {
        const escala = parseFloat(estilo.getPropertyValue("--refraccion-escala")) || 18;
        datos = { ...crearFiltro(`cristal-${clave}`, escala), medida: "", url: "" };
        svg.append(datos.filtro);
        filtros.set(clave, datos);
      }
      if (datos.url) URL.revokeObjectURL(datos.url);
      datos.url = url;
      datos.medida = medida;
      for (const elemento of [datos.filtro, datos.mapa]) {
        elemento.setAttribute("width", String(ancho));
        elemento.setAttribute("height", String(alto));
      }
      datos.mapa.setAttribute("href", url);
      // El filtro se activa cuando ya tiene su mapa
      reglas.de(clave).style.setProperty("--refraccion", `url(#${datos.filtro.id})`);
    };

    // Un botón por turno, cada uno cuando haya tiempo
    const siguiente = () => {
      cancelar = null;
      const boton = pendientes.values().next().value;
      if (!boton) return;
      pendientes.delete(boton);
      void ajustar(boton).finally(() => {
        if (activo && pendientes.size > 0) cancelar = cuandoHayaTiempo(siguiente);
      });
    };

    const observador = new ResizeObserver((entradas) => {
      for (const entrada of entradas) {
        const boton = entrada.target as HTMLElement;
        // Un cristal que ya no está en la página deja de observarse (su
        // filtro sigue ahí para el siguiente con la misma clave)
        if (boton.isConnected) pendientes.add(boton);
        else observador.unobserve(boton);
      }
      if (pendientes.size > 0) cancelar ??= cuandoHayaTiempo(siguiente);
    });
    document
      .querySelectorAll<HTMLElement>(SELECTOR)
      .forEach((boton) => observador.observe(boton));

    // Cristales que aparecen después (el cuadro de texto de Discovery se
    // descarga al acercarse a la sección)
    const novedades = new MutationObserver((cambios) => {
      for (const cambio of cambios) {
        for (const nodo of cambio.addedNodes) {
          if (!(nodo instanceof HTMLElement)) continue;
          if (nodo.matches(SELECTOR)) observador.observe(nodo);
          nodo.querySelectorAll<HTMLElement>(SELECTOR).forEach((boton) => observador.observe(boton));
        }
      }
    });
    novedades.observe(document.body, { childList: true, subtree: true });

    return () => {
      activo = false;
      cancelar?.();
      observador.disconnect();
      novedades.disconnect();
      reglas.borrar();
      for (const { filtro, url } of filtros.values()) {
        filtro.remove();
        if (url) URL.revokeObjectURL(url);
      }
    };
  }, [ruta]);

  // Aquí viven los filtros y las reglas. React no toca lo que se añade.
  return (
    <>
      <svg
        ref={contenedor}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 size-0 overflow-hidden"
      />
      <style ref={estilos} />
    </>
  );
}
