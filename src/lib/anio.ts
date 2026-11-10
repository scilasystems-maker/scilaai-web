import { cacheLife } from "next/cache";

// El año se calcula en el servidor y queda en caché un día: la página sigue
// siendo estática y el © cambia solo al empezar el año (cacheComponents no
// permite leer la fecha al prerenderizar sin caché)
export async function anioActual() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
