"use client";

import { useEffect } from "react";

// Pone la cabecera de la web de noche (html.cabecera-noche, como en la
// portada) mientras la sección con este id está debajo de ella.
export function CabeceraNoche({ id }: { id: string }) {
  useEffect(() => {
    const seccion = document.getElementById(id);
    if (!seccion) return;
    const html = document.documentElement;
    const io = new IntersectionObserver(
      ([e]) => html.classList.toggle("cabecera-noche", e.isIntersecting),
      // Solo la franja de arriba de la pantalla, donde está la cabecera
      { rootMargin: "0px 0px -88% 0px" },
    );
    io.observe(seccion);
    return () => {
      io.disconnect();
      html.classList.remove("cabecera-noche");
    };
  }, [id]);
  return null;
}
