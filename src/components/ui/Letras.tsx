import { Fragment } from "react";

// Texto partido en letras para el efecto del pie (cada letra cae por su cuenta: ver
// «derrumbe» en globals.css y DerrumbePie.tsx). Los lectores de pantalla leen el texto
// entero de la copia oculta; las letras sueltas van con aria-hidden. Cada palabra va
// en un bloque que no se parte, así el texto salta de línea igual que antes.
// `soloVisual`: sin la copia para lectores (cuando el enlace ya lleva aria-label).
export function Letras({ children, soloVisual = false }: { children: string; soloVisual?: boolean }) {
  const palabras = children.split(" ");
  return (
    <>
      {!soloVisual && <span className="sr-only">{children}</span>}
      <span aria-hidden="true" className="letras">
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
    </>
  );
}
