// Límite de envíos por IP, en la memoria del servidor: basta con un único
// proceso de Node (el contenedor de EasyPanel). Cuenta todos los intentos.

const VENTANA_MS = 10 * 60 * 1000;
const MAXIMO_POR_VENTANA = 5;
const intentos = new Map<string, number[]>();

export function superaElLimite(ip: string, ahora = Date.now()) {
  const recientes = (intentos.get(ip) ?? []).filter(
    (momento) => ahora - momento < VENTANA_MS,
  );
  const supera = recientes.length >= MAXIMO_POR_VENTANA;
  if (!supera) recientes.push(ahora);
  intentos.set(ip, recientes);

  // Limpieza de vez en cuando para que el mapa no crezca sin fin
  if (intentos.size > 5000) {
    for (const [clave, momentos] of intentos) {
      if (momentos.every((momento) => ahora - momento >= VENTANA_MS)) {
        intentos.delete(clave);
      }
    }
  }
  return supera;
}

// IP del visitante tras el proxy de EasyPanel. El proxy pone X-Real-IP y
// añade la IP real al final de X-Forwarded-For: la primera de esa lista la
// puede inventar cualquiera, así que no se usa.
export function ipDe(peticion: Request) {
  const reenviada = peticion.headers.get("x-forwarded-for")?.split(",");
  return (
    peticion.headers.get("x-real-ip")?.trim() ||
    reenviada?.at(-1)?.trim() ||
    "desconocida"
  );
}
