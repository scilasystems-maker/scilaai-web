import { ImageResponse } from "next/og";

// Icono provisional de Scila AI: la línea violeta de Scila sobre la noche.
// El favicon (app/icon.tsx) y el icono para móvil (app/apple-icon.tsx) salen
// de aquí: para poner el logo definitivo basta con cambiar este archivo.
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
          background: "#0B0C1F",
          // En la pestaña, cuadrado redondeado; en el móvil, el sistema ya
          // redondea las esquinas
          borderRadius: pequeno ? lado * 0.24 : 0,
        }}
      >
        <svg width={lado * 0.72} height={lado * 0.46} viewBox="0 0 22 14">
          <path
            d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3"
            fill="none"
            stroke="#9C8CFF"
            strokeWidth={pequeno ? 2.4 : 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    { width: lado, height: lado },
  );
}
