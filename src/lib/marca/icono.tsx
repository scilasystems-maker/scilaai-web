import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Logo de Scila AI (src/lib/marca/logo.png, sin fondo y recortado). El favicon
// (app/icon.tsx), el icono para móvil (app/apple-icon.tsx) y las imágenes para
// redes (imagenes.tsx) salen de aquí. La cabecera usa public/marca/logo.png.
// Se lee al importar el módulo: estas imágenes se generan al compilar.
const LOGO = await readFile(path.join(process.cwd(), "src/lib/marca/logo.png"));
export const LOGO_URL = `data:image/png;base64,${LOGO.toString("base64")}`;
// Proporción del logo (ancho / alto) en el archivo de 600 px de alto
export const LOGO_PROPORCION = 490 / 600;

export function iconoDeMarca(lado: number) {
  const pequeno = lado <= 64;
  // En la pestaña, el logo sin fondo; en el móvil, sobre blanco (iOS pone
  // negro detrás de las transparencias y ya redondea las esquinas)
  const alto = Math.round(lado * (pequeno ? 0.94 : 0.64));
  const ancho = Math.round(alto * LOGO_PROPORCION);
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: pequeno ? "transparent" : "#FFFFFF",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og solo admite <img> */}
        <img src={LOGO_URL} width={ancho} height={alto} alt="" />
      </div>
    ),
    { width: lado, height: lado },
  );
}
