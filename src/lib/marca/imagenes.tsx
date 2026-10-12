import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { azarConSemilla } from "@/lib/azar";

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
  purpura: "139, 61, 255",
  lavanda: "205, 189, 255",
  rojo: "255, 69, 56",
  blanco: "#F5F5F7",
  gris: "#8E8E9A",
};

const rgba = (rgb: string, alfa: number) => `rgba(${rgb}, ${alfa})`;

// Resplandor centrado en (x, y). Acaba transparente antes del borde de su
// caja: next/og no interpreta bien closest-side. La caja no puede empezar a
// la izquierda de la imagen: next/og recortaría el degradado por la derecha.
function resplandor(x: number, y: number, ancho: number, alto: number, rgb: string, alfa: number) {
  return (
    <div
      style={{
        position: "absolute",
        left: x - ancho / 2,
        top: y - alto / 2,
        width: ancho,
        height: alto,
        background: `radial-gradient(${rgba(rgb, alfa)}, ${rgba(rgb, alfa * 0.62)} 26%, ${rgba(rgb, alfa * 0.24)} 48%, ${rgba(rgb, 0)} 70%)`,
      }}
    />
  );
}

// Estrellas finas en la mitad superior, siempre en el mismo sitio
const ESTRELLAS = (() => {
  const azar = azarConSemilla(1987);
  return Array.from({ length: 110 }, () => {
    const tamano = azar() ** 3;
    return {
      x: Math.round(azar() * 1200),
      y: Math.round(azar() ** 1.6 * 360),
      lado: 1 + tamano * 2,
      opacidad: 0.25 + tamano * 0.5 + azar() * 0.2,
    };
  });
})();

// La fuente se carga al importar el módulo, no dentro de cada imagen: así las
// imágenes se generan una sola vez al compilar y sus rutas son estáticas
const SORA = await readFile(
  path.join(process.cwd(), "node_modules/@fontsource/sora/files/sora-latin-600-normal.woff"),
);
const FUENTES = [
  { name: "Sora", data: SORA, weight: 600 as const, style: "normal" as const },
];

const BLANCO = "245, 245, 247";

// Imagen general: la portada con su titular. La nebulosa de luz púrpura con
// su núcleo casi blanco, el cuenco luminoso y el resplandor rojo de la
// esquina, como en src/components/portada/HorizonteDeLuz.module.css.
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
        {ESTRELLAS.map((e, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: e.x,
              top: e.y,
              width: e.lado,
              height: e.lado,
              borderRadius: "50%",
              background: COLOR.blanco,
              opacity: e.opacidad,
            }}
          />
        ))}

        {/* Atmósfera y neblina que cruza a la altura del subtítulo */}
        {resplandor(600, 400, 1200, 640, COLOR.purpura, 0.42)}
        {resplandor(320, 330, 640, 190, COLOR.purpura, 0.6)}
        {resplandor(150, 340, 300, 200, COLOR.azul, 0.35)}
        {resplandor(930, 325, 640, 190, COLOR.purpura, 0.6)}

        {/* Púrpura eléctrico que rellena el cuenco y se derrama por debajo */}
        {resplandor(600, 425, 900, 330, COLOR.purpura, 0.95)}
        {resplandor(390, 400, 420, 260, COLOR.purpura, 0.6)}
        {resplandor(820, 395, 420, 260, COLOR.purpura, 0.85)}
        {resplandor(600, 560, 760, 230, COLOR.purpura, 0.85)}

        {/* Esquina: rojo en el borde que se abre en magenta */}
        {resplandor(1200, 470, 460, 600, COLOR.rojo, 0.85)}
        {resplandor(1010, 545, 600, 400, COLOR.magenta, 0.6)}

        {/* Núcleo casi blanco, algo desplazado a la derecha */}
        {resplandor(640, 410, 560, 300, COLOR.lavanda, 0.75)}
        {resplandor(630, 415, 340, 200, BLANCO, 1)}
        {resplandor(720, 385, 230, 140, BLANCO, 0.9)}

        {/* Cuenco: arco de una elipse más ancha que la imagen (centro en
            600, −63; semiejes 780 × 568). Más brillante en el centro y con
            un halo difuminado. */}
        <svg
          width={1200}
          height={630}
          viewBox="0 0 1200 630"
          style={{ position: "absolute", left: 0, top: 0 }}
        >
          <defs>
            <linearGradient id="borde" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={COLOR.blanco} stopOpacity={0.12} />
              <stop offset="0.22" stopColor={COLOR.blanco} stopOpacity={0.55} />
              <stop offset="0.4" stopColor={COLOR.blanco} stopOpacity={1} />
              <stop offset="0.6" stopColor={COLOR.blanco} stopOpacity={1} />
              <stop offset="0.78" stopColor={COLOR.blanco} stopOpacity={0.55} />
              <stop offset="1" stopColor={COLOR.blanco} stopOpacity={0.12} />
            </linearGradient>
            <filter id="halo" x="-10%" y="-50%" width="120%" height="200%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          <path d="M 0 300 A 780 568 0 0 0 1200 300" fill="none" stroke={`rgb(${COLOR.lavanda})`} strokeOpacity={0.7} strokeWidth={12} filter="url(#halo)" />
          <path d="M 0 300 A 780 568 0 0 0 1200 300" fill="none" stroke="url(#borde)" strokeWidth={2.5} />
        </svg>
        {resplandor(600, 505, 420, 40, BLANCO, 0.7)}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 520,
            width: 1200,
            height: 110,
            background: `linear-gradient(to bottom, ${rgba("8, 9, 13", 0)}, ${rgba("8, 9, 13", 0.7)})`,
          }}
        />

        <div style={{ position: "absolute", top: 48, left: 64, display: "flex", fontSize: 28, letterSpacing: "-0.02em" }}>
          Scila AI
        </div>
        <div style={{ display: "flex", marginTop: 108, fontSize: 16, letterSpacing: "0.24em", color: COLOR.gris }}>
          INTELIGENCIA ARTIFICIAL A MEDIDA
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 940,
            marginTop: 22,
            fontSize: 58,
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
