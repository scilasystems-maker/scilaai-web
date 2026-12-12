"use client";

import type { ReactNode } from "react";

// Abre el chat de Scila desde cualquier sitio, con una pregunta ya escrita si
// se pasa. El chat vive en components/chat/Flotantes.tsx.
export function abrirChat(pregunta?: string) {
  window.dispatchEvent(new CustomEvent("scila:chat", { detail: { pregunta } }));
}

export function BotonPreguntar({
  pregunta,
  className = "",
  children,
}: {
  pregunta?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className={className} onClick={() => abrirChat(pregunta)}>
      {children}
    </button>
  );
}
