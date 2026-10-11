import { ImageResponse } from "next/og";

// Icono provisional de Scila AI: un punto de luz violeta sobre negro. El
// favicon (app/icon.tsx) y el icono para móvil (app/apple-icon.tsx) salen de
// aquí: para poner el logo definitivo basta con cambiar este archivo.
// Colores: los tokens negro, blanco, violeta y azul de globals.css.
export function iconoDeMarca(lado: number) {
  const pequeno = lado <= 64;
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background: "#08090D",
          // En la pestaña, cuadrado redondeado; en el móvil, el sistema ya
          // redondea las esquinas
          borderRadius: pequeno ? lado * 0.22 : 0,
        }}
      >
        <div
          style={{
            display: "flex",
            width: lado * (pequeno ? 0.84 : 0.7),
            height: lado * (pequeno ? 0.84 : 0.7),
            borderRadius: "50%",
            background:
              "radial-gradient(closest-side, #F5F5F7 0%, rgba(120, 101, 255, 1) 30%, rgba(120, 101, 255, 0.4) 56%, rgba(79, 107, 255, 0) 100%)",
          }}
        />
      </div>
    ),
    { width: lado, height: lado },
  );
}
