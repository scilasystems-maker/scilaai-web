"use client";

import { useSyncExternalStore } from "react";
import { Icono } from "@/components/ui/Icono";

// Claro / oscuro. El script del <head> (layout.tsx) pone data-theme antes de
// pintar; aquí solo se cambia y se recuerda (localStorage, clave scila-tema).
// Es lo único que la web guarda en el navegador (lo dice la política de cookies).

function suscribir(aviso: () => void) {
  const observador = new MutationObserver(aviso);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observador.disconnect();
}
const temaActual = () => document.documentElement.dataset.theme ?? "light";
const temaServidor = () => "light";

export function BotonTema({ className = "" }: { className?: string }) {
  const tema = useSyncExternalStore(suscribir, temaActual, temaServidor);
  const oscuro = tema === "dark";

  function cambiar() {
    const nuevo = oscuro ? "light" : "dark";
    document.documentElement.dataset.theme = nuevo;
    try {
      localStorage.setItem("scila-tema", nuevo);
    } catch {
      // Sin almacenamiento (modo privado estricto): el cambio vale para esta visita
    }
  }

  return (
    <button
      type="button"
      onClick={cambiar}
      aria-label={oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      className={`grid h-11 w-11 place-items-center rounded-xl text-muted transition-colors hover:bg-surface hover:text-ink ${className}`}
    >
      <Icono nombre={oscuro ? "sol" : "luna"} />
    </button>
  );
}
