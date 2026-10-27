import type { IdTema } from "../esquema";
import { ATENCION } from "./atencion";
import { CITAS } from "./citas";
import { DOCUMENTACION } from "./documentacion";
import { INTERNOS } from "./internos";
import { TAREAS } from "./tareas";
import type { Ejemplo } from "./tipos";
import { VENTAS } from "./ventas";

// Los dos ejemplos de cada proceso: el camino principal y el alternativo
export const ESCENARIOS: Record<IdTema, readonly [Ejemplo, Ejemplo]> = {
  "atencion-cliente": ATENCION,
  "gestion-citas": CITAS,
  "tareas-administrativas": TAREAS,
  documentacion: DOCUMENTACION,
  ventas: VENTAS,
  "procesos-internos": INTERNOS,
};
