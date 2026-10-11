import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Imágenes para compartir en redes (Open Graph y Twitter), generadas con
// código al compilar. Se usa Sora desde @fontsource (next/og no admite woff2
// ni lee variables CSS).

export const TAMANO_IMAGEN = { width: 1200, height: 630 };

// Mismos valores que los tokens de src/app/globals.css: si cambian allí, hay
// que cambiarlos aquí
const COLOR = {
  negro: "#08090D",
  violeta: "120, 101, 255",
  azul: "79, 107, 255",
  magenta: "229, 51, 110",
  blanco: "#F5F5F7",
  gris: "#8E8E9A",
};

const rgba = (rgb: string, alfa: number) => `rgba(${rgb}, ${alfa})`;

// La fuente se carga al importar el módulo, no dentro de cada imagen: así las
// imágenes se generan una sola vez al compilar y sus rutas son estáticas
const SORA = await readFile(
  path.join(process.cwd(), "node_modules/@fontsource/sora/files/sora-latin-600-normal.woff"),
);
const FUENTES = [
  { name: "Sora", data: SORA, weight: 600 as const, style: "normal" as const },
];

// Imagen general: el horizonte de luz de la portada con su titular
export async function imagenPrincipal() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          alignItems: "center",
          background: COLOR.negro,
          color: COLOR.blanco,
          fontFamily: "Sora",
        }}
      >
        {/* Los resplandores acaban transparentes antes del borde de su caja:
            next/og no interpreta bien closest-side */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 160,
            width: 1200,
            height: 680,
            background: `radial-gradient(${rgba(COLOR.violeta, 0.5)}, ${rgba(COLOR.azul, 0.16)} 36%, ${rgba(COLOR.azul, 0)} 68%)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -300,
            bottom: -360,
            width: 900,
            height: 700,
            background: `radial-gradient(${rgba(COLOR.magenta, 0.32)}, ${rgba(COLOR.magenta, 0)} 66%)`,
          }}
        />
        {/* Planeta: su borde es el horizonte iluminado */}
        <div
          style={{
            position: "absolute",
            left: -700,
            top: 500,
            width: 2600,
            height: 2600,
            borderRadius: "50%",
            background: COLOR.negro,
            borderTop: `2px solid ${rgba("245, 245, 247", 0.85)}`,
            boxShadow: `0 -18px 70px ${rgba(COLOR.violeta, 0.85)}`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 330,
            top: 499,
            width: 540,
            height: 2,
            background: `linear-gradient(90deg, ${rgba("245, 245, 247", 0)}, ${COLOR.blanco}, ${rgba("245, 245, 247", 0)})`,
          }}
        />
        <div style={{ position: "absolute", top: 52, left: 64, display: "flex", fontSize: 30, letterSpacing: "-0.02em" }}>
          Scila AI
        </div>
        <div style={{ display: "flex", marginTop: 150, fontSize: 18, letterSpacing: "0.24em", color: COLOR.gris }}>
          INTELIGENCIA ARTIFICIAL A MEDIDA
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 960,
            marginTop: 28,
            fontSize: 64,
            lineHeight: 1.08,
            letterSpacing: "-0.035em",
            textAlign: "center",
          }}
        >
          Tu empresa tiene un potencial que aún no está aprovechando.
        </div>
      </div>
    ),
    { ...TAMANO_IMAGEN, fonts: FUENTES },
  );
}

// Imagen sencilla para las páginas legales: la marca y el título
export async function imagenSencilla(titulo: string) {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          background: COLOR.negro,
          color: COLOR.blanco,
          fontFamily: "Sora",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -320,
            bottom: -380,
            width: 1100,
            height: 820,
            background: `radial-gradient(${rgba(COLOR.violeta, 0.34)}, ${rgba(COLOR.azul, 0.1)} 38%, ${rgba(COLOR.azul, 0)} 68%)`,
          }}
        />
        <div style={{ position: "absolute", top: 52, left: 96, display: "flex", fontSize: 30, letterSpacing: "-0.02em" }}>
          Scila AI
        </div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.08, letterSpacing: "-0.035em" }}>
          {titulo}
        </div>
        <div
          style={{
            display: "flex",
            width: 360,
            height: 2,
            marginTop: 40,
            background: `linear-gradient(90deg, ${rgba(COLOR.violeta, 1)}, ${rgba(COLOR.azul, 0)})`,
          }}
        />
      </div>
    ),
    { ...TAMANO_IMAGEN, fonts: FUENTES },
  );
}
