import { useSyncExternalStore } from "react";
import type { Exploracion } from "./esquema";

// Almacén en memoria de lo que el visitante explora en Discovery: el tema o
// el texto libre, el mapa que vio y la sesión. El formulario de contacto lo
// lee con useExploraciones() para adjuntarlo al lead. No se guarda en el
// navegador ni se envía a ningún sitio hasta que el visitante manda el
// formulario.

const SIN_EXPLORACIONES: readonly Exploracion[] = [];

let exploraciones = SIN_EXPLORACIONES;
let sesionId: string | null = null;
const oyentes = new Set<() => void>();

// Identificador de esta visita: agrupa las exploraciones y, en la fase B,
// el consumo de Claude
export function idDeSesion() {
  sesionId ??=
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return sesionId;
}

export function guardarExploracion(
  datos: Omit<Exploracion, "sesionId" | "fecha">,
) {
  exploraciones = [
    ...exploraciones,
    { ...datos, sesionId: idDeSesion(), fecha: new Date().toISOString() },
  ];
  oyentes.forEach((avisar) => avisar());
}

function suscribir(avisar: () => void) {
  oyentes.add(avisar);
  return () => {
    oyentes.delete(avisar);
  };
}

// Todas las exploraciones de la visita, de la más antigua a la más reciente
export function useExploraciones() {
  return useSyncExternalStore(
    suscribir,
    () => exploraciones,
    () => SIN_EXPLORACIONES,
  );
}
