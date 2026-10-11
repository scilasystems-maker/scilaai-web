// Datos de la empresa: los usan las páginas legales, el pie y el contacto.
// Los que aún no tenemos quedan en null: se muestran como «[Pendiente]» y
// `npm run build` avisa mientras falte alguno. Nunca inventarlos.

type DatoPendiente = string | null;

export const EMPRESA: {
  nombreComercial: string;
  titular: DatoPendiente;
  nif: DatoPendiente;
  domicilio: DatoPendiente;
  datosRegistrales: DatoPendiente;
  email: string;
  telefono: string;
  fechaActualizacion: string;
} = {
  nombreComercial: "Scila AI",
  titular: null,
  nif: null,
  domicilio: null,
  datosRegistrales: null,
  email: "info@scilaai.com",
  telefono: "+34 641 429 738",
  // Fecha de la última actualización de los textos legales
  fechaActualizacion: "11 de octubre de 2026",
};

export const PENDIENTE = "[Pendiente]";

export function dato(valor: DatoPendiente) {
  return valor ?? PENDIENTE;
}

const NOMBRES_DE_LOS_DATOS = {
  titular: "titular",
  nif: "NIF",
  domicilio: "domicilio",
  datosRegistrales: "datos registrales",
} as const;

// Datos legales que faltan, para avisar antes de publicar
export function datosPendientes() {
  return Object.entries(NOMBRES_DE_LOS_DATOS)
    .filter(([clave]) => EMPRESA[clave as keyof typeof NOMBRES_DE_LOS_DATOS] === null)
    .map(([, nombre]) => nombre);
}
