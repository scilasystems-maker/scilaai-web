import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Imágenes para compartir en redes (Open Graph y Twitter), generadas con
// código al compilar: el papel de día, el eslogan y la línea de Scila. La
// fuente es Familjen Grotesk 500 en woff (next/og no admite woff2 ni fuentes
// variables).

export const TAMANO_IMAGEN = { width: 1200, height: 630 };

// Mismos valores que los tokens de src/app/globals.css
const COLOR = { papel: "#F4F2FA", tinta: "#17142E", dim: "#625D7A", violeta: "#7865FF" };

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
      <svg width={36} height={23} viewBox="0 0 22 14">
        <path
          d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3"
          fill="none"
          stroke={COLOR.violeta}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </svg>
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
