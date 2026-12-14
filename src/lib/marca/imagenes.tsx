import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Ilustracion, PALETA_CLARA, type IdIlustracion } from "@/components/blog/Ilustraciones";
import { LOGO_PROPORCION, LOGO_URL } from "@/lib/marca/icono";

// Imágenes para compartir en redes (Open Graph y Twitter), generadas con
// código al compilar: el papel de día, el eslogan y la línea de Scila. La
// fuente es Familjen Grotesk 500 en woff (next/og no admite woff2 ni fuentes
// variables).

export const TAMANO_IMAGEN = { width: 1200, height: 630 };

// Mismos valores que los tokens de src/app/globals.css
const COLOR = { papel: "#FFFFFF", tinta: "#120F2A", dim: "#5B5775", violeta: "#5A16E8" };

// La fuente se carga al importar el módulo: las imágenes se generan una sola
// vez al compilar y sus rutas son estáticas
const FAMILJEN = await readFile(
  path.join(process.cwd(), "src/lib/marca/familjen-grotesk-500.woff"),
);
const FUENTES = [
  { name: "Familjen Grotesk", data: FAMILJEN, weight: 500 as const, style: "normal" as const },
];

// La línea de Scila cruzando la imagen
function linea() {
  return (
    <svg
      width={1200}
      height={630}
      viewBox="0 0 1200 630"
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <path
        d="M-20 214 C 160 176, 260 250, 420 214 S 700 120, 860 196 S 1080 286, 1220 232"
        fill="none"
        stroke={COLOR.violeta}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M-20 228 C 170 196, 280 268, 430 230 S 690 150, 860 214 S 1070 300, 1220 250"
        fill="none"
        stroke={COLOR.violeta}
        strokeOpacity={0.3}
        strokeWidth={2}
      />
    </svg>
  );
}

function marca() {
  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        top: 60,
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontSize: 30,
        color: COLOR.tinta,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og solo admite <img> */}
      <img src={LOGO_URL} width={Math.round(44 * LOGO_PROPORCION)} height={44} alt="" />
      Scila AI
    </div>
  );
}

export function imagenPrincipal() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          background: COLOR.papel,
          fontFamily: "Familjen Grotesk",
        }}
      >
        {linea()}
        {marca()}
        <div
          style={{
            position: "absolute",
            left: 72,
            bottom: 70,
            display: "flex",
            flexDirection: "column",
            fontSize: 118,
            lineHeight: 0.94,
            letterSpacing: "-0.035em",
          }}
        >
          <span style={{ color: COLOR.tinta }}>Tú cierras.</span>
          <span style={{ color: COLOR.violeta }}>Scila sigue.</span>
        </div>
      </div>
    ),
    { ...TAMANO_IMAGEN, fonts: FUENTES },
  );
}

export function imagenSencilla(titulo: string) {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          background: COLOR.papel,
          fontFamily: "Familjen Grotesk",
        }}
      >
        {linea()}
        {marca()}
        <div
          style={{
            position: "absolute",
            left: 72,
            bottom: 80,
            fontSize: 96,
            letterSpacing: "-0.03em",
            color: COLOR.tinta,
          }}
        >
          {titulo}
        </div>
      </div>
    ),
    { ...TAMANO_IMAGEN, fonts: FUENTES },
  );
}

// next/og solo admite etiquetas SVG de verdad dentro de <svg>: aquí se
// llaman las piezas de la ilustración hasta que solo quedan etiquetas
function aplanar(nodo: ReactNode): ReactNode {
  if (Array.isArray(nodo)) return nodo.map(aplanar);
  if (!isValidElement(nodo)) return nodo;
  const el = nodo as ReactElement<{ children?: ReactNode }>;
  if (typeof el.type === "function") return aplanar((el.type as (p: unknown) => ReactNode)(el.props));
  if ((el.type as unknown) === Fragment) return aplanar(el.props.children);
  if (el.props.children === undefined) return el;
  return cloneElement(el, undefined, aplanar(el.props.children));
}

// Artículos del blog: su ilustración arriba a la derecha y, abajo, el tema
// en violeta y el titular en hasta tres líneas
export function imagenArticulo(titulo: string, tema: string, imagen: IdIlustracion) {
  const tamano = titulo.length > 70 ? 54 : titulo.length > 45 ? 62 : 74;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          position: "relative",
          background: COLOR.papel,
          fontFamily: "Familjen Grotesk",
        }}
      >
        {marca()}
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 44,
            display: "flex",
            width: 552,
            height: 290,
            borderRadius: 28,
            overflow: "hidden",
            border: "2px solid #E7E4F0",
          }}
        >
          {aplanar(<Ilustracion id={imagen} paleta={PALETA_CLARA} ancho={552} alto={290} />)}
        </div>
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: 64,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <span style={{ fontSize: 28, color: COLOR.violeta }}>Blog · {tema}</span>
          <span
            style={{
              fontSize: tamano,
              lineHeight: 1.03,
              letterSpacing: "-0.03em",
              color: COLOR.tinta,
            }}
          >
            {titulo}
          </span>
        </div>
      </div>
    ),
    { ...TAMANO_IMAGEN, fonts: FUENTES },
  );
}
