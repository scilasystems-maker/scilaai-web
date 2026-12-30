import { Fragment } from "react";

// Texto partido en letras para el efecto del pie (cada letra cae por su cuenta: ver
// «derrumbe» en globals.css y DerrumbePie.tsx). Las letras van seguidas, sin espacios
// entre ellas, y quietas son texto normal (inline): los lectores de pantalla y Google
// leen la palabra entera, sin copias. Solo mientras se mueven pasan a ser piezas
// sueltas. Cada palabra va en un bloque que no se parte, así el texto salta de línea
// igual que antes.
export function Letras({ children }: { children: string }) {
  const palabras = children.split(" ");
  return (
    <span className="letras">
      {palabras.map((palabra, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="palabra">
            {Array.from(palabra).map((letra, j) => (
              <span key={j} className="l">
                {letra}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}
