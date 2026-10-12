import type { Mapa, Tema } from "./esquema";

// Temas y mapas de ejemplo de Scila Discovery (fase A, sin IA). Son flujos
// de ejemplo, nunca resultados reales. Se validan con Zod al compilar la
// página (ver Discovery.tsx).

function mapa(
  entrada: string,
  canales: string[],
  verbos: [string, string, string],
  accion: string,
  resultado: string,
): Mapa {
  return {
    entrada: { titulo: entrada, canales },
    sistema: { verbos },
    accion: { titulo: accion },
    resultado: { titulo: resultado },
  };
}

// En el orden de ID_TEMAS: los tres primeros a la vista y el resto tras
// «···»
export const TEMAS: Tema[] = [
  {
    id: "atencion-cliente",
    nombre: "Atención al cliente",
    mapa: mapa(
      "Consulta de un cliente",
      ["WhatsApp", "Web", "Correo", "Teléfono"],
      ["Comprende", "Decide", "Responde"],
      "Consulta resuelta o derivada",
      "Cliente atendido",
    ),
  },
  {
    id: "gestion-citas",
    nombre: "Gestión de citas",
    mapa: mapa(
      "Petición de cita",
      ["WhatsApp", "Web", "Correo", "Teléfono"],
      ["Comprende", "Comprueba", "Organiza"],
      "Cita gestionada",
      "Agenda al día",
    ),
  },
  {
    id: "tareas-administrativas",
    nombre: "Tareas administrativas",
    mapa: mapa(
      "Tarea repetitiva",
      ["Correo", "Formularios", "Hojas de cálculo"],
      ["Lee", "Procesa", "Registra"],
      "Tarea completada",
      "Menos trabajo manual",
    ),
  },
  {
    id: "documentacion",
    nombre: "Documentación",
    mapa: mapa(
      "Documento recibido",
      ["Correo", "Web", "Carpeta compartida"],
      ["Lee", "Entiende", "Organiza"],
      "Documento procesado",
      "Documentación en orden",
    ),
  },
  {
    id: "ventas",
    nombre: "Ventas",
    mapa: mapa(
      "Oportunidad de venta",
      ["Web", "WhatsApp", "Correo", "Teléfono"],
      ["Comprende", "Prioriza", "Prepara"],
      "Siguiente paso en marcha",
      "Más tiempo para vender",
    ),
  },
  {
    id: "procesos-internos",
    nombre: "Procesos internos",
    mapa: mapa(
      "Petición del equipo",
      ["Correo", "Chat interno", "Formulario"],
      ["Comprende", "Enruta", "Sigue"],
      "Proceso en marcha",
      "Menos coordinación manual",
    ),
  },
];

// Mapa universal, válido para cualquier proceso: el que se muestra cuando
// el visitante cuenta el suyo con sus palabras
export const MAPA_UNIVERSAL: Mapa = mapa(
  "Tarea recibida",
  ["Correo", "Web", "WhatsApp", "Documentos"],
  ["Comprende", "Decide", "Ejecuta"],
  "Tarea resuelta",
  "Más tiempo para lo importante",
);
