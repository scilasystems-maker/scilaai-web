"use client";

import { useEffect, useRef } from "react";

// Vídeo corto en bucle para una tarjeta del carrusel 3D (30-12-2026).
// Solo se descarga y se reproduce en la tarjeta del frente (data-activa) y si se ve en
// pantalla; las de los lados enseñan la imagen fija final (poster, que se pide al acercarse). Con «reducir
// movimiento» no se reproduce nunca. Al volver al frente empieza desde el principio.
export function VideoTarjeta({ src, poster, titulo }: { src: string; poster: string; titulo: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const tarjeta = v.closest(".carrusel-tarjeta");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let activa = false;

    const decidir = () => {
      const ahoraActiva = tarjeta?.hasAttribute("data-activa") ?? true;
      const debe = ahoraActiva && visible && !quieto.matches && !document.hidden;
      if (ahoraActiva && !activa) v.currentTime = 0;
      activa = ahoraActiva;
      if (debe) {
        if (!v.getAttribute("src")) v.setAttribute("src", src);
        v.play().catch(() => {});
      } else if (!ahoraActiva && v.getAttribute("src")) {
        // Al salir del frente vuelve a la imagen fija final (si no, se quedaría congelado a medias)
        v.pause();
        v.removeAttribute("src");
        v.load();
      } else if (!v.paused) {
        v.pause();
      }
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      decidir();
    });
    io.observe(v);
    // La imagen fija tampoco se descarga al abrir la página: solo cuando el carrusel se acerca
    const cerca = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        v.setAttribute("poster", poster);
        cerca.disconnect();
      },
      { rootMargin: "600px 0px" },
    );
    cerca.observe(v);
    const mo = tarjeta ? new MutationObserver(decidir) : null;
    if (tarjeta && mo) mo.observe(tarjeta, { attributes: true, attributeFilter: ["data-activa"] });
    quieto.addEventListener("change", decidir);
    document.addEventListener("visibilitychange", decidir);
    return () => {
      io.disconnect();
      cerca.disconnect();
      mo?.disconnect();
      quieto.removeEventListener("change", decidir);
      document.removeEventListener("visibilitychange", decidir);
    };
  }, [src, poster]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-label={`Vídeo de ejemplo: ${titulo.toLowerCase()}`}
    />
  );
}
