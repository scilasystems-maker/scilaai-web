import type { Mapa, Tema } from "./esquema";

// Temas, preguntas, opciones y mapas de ejemplo de Scila Discovery (fase A,
// sin IA). Son flujos de ejemplo, nunca resultados reales. Se validan con
// Zod al compilar la página (ver Discovery.tsx).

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

export const TEMAS: Tema[] = [
  {
    id: "atencion-cliente",
    nombre: "Atención al cliente",
    pregunta: "¿Qué parte de la atención al cliente os quita más tiempo?",
    opciones: [
      {
        texto: "Responder siempre las mismas preguntas",
        mapa: mapa(
          "Pregunta recibida",
          ["WhatsApp", "Web", "Correo"],
          ["Comprende", "Busca", "Responde"],
          "Respuesta enviada",
          "Cliente atendido",
        ),
      },
      {
        texto: "Atender consultas fuera de horario",
        mapa: mapa(
          "Consulta fuera de horario",
          ["WhatsApp", "Web", "Correo"],
          ["Comprende", "Responde", "Anota"],
          "Consulta atendida",
          "Caso listo para el equipo",
        ),
      },
      {
        texto: "Clasificar y derivar cada consulta",
        mapa: mapa(
          "Consulta recibida",
          ["Correo", "Web", "Teléfono"],
          ["Comprende", "Clasifica", "Prioriza"],
          "Consulta derivada",
          "Cada caso en su sitio",
        ),
      },
    ],
    mapaGenerico: mapa(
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
    pregunta: "¿Qué parte de la gestión de citas te hace perder más tiempo?",
    opciones: [
      {
        texto: "Confirmar y recordar citas",
        mapa: mapa(
          "Cita programada",
          ["Agenda"],
          ["Revisa", "Avisa", "Confirma"],
          "Recordatorio enviado",
          "Cita confirmada",
        ),
      },
      {
        texto: "Atender solicitudes y buscar huecos",
        mapa: mapa(
          "Solicitud recibida",
          ["WhatsApp", "Web", "Correo"],
          ["Comprende", "Comprueba", "Organiza"],
          "Cita gestionada",
          "Recordatorio enviado",
        ),
      },
      {
        texto: "Registrar citas y actualizar sistemas",
        mapa: mapa(
          "Cita nueva o modificada",
          ["Web", "Correo", "Teléfono"],
          ["Lee", "Registra", "Sincroniza"],
          "Agenda actualizada",
          "Fichas al día",
        ),
      },
    ],
    mapaGenerico: mapa(
      "Petición de cita",
      ["WhatsApp", "Web", "Correo", "Teléfono"],
      ["Comprende", "Comprueba", "Organiza"],
      "Cita gestionada",
      "Agenda al día",
    ),
  },
  {
    id: "documentacion",
    nombre: "Documentación",
    pregunta: "¿Qué es lo que más os cuesta con la documentación?",
    opciones: [
      {
        texto: "Revisar documentos y extraer sus datos",
        mapa: mapa(
          "Documento recibido",
          ["Correo", "Web", "Carpeta compartida"],
          ["Lee", "Extrae", "Valida"],
          "Datos registrados",
          "Documento revisado",
        ),
      },
      {
        texto: "Pedir y reclamar documentos a los clientes",
        mapa: mapa(
          "Expediente incompleto",
          ["Correo", "WhatsApp", "Web"],
          ["Detecta", "Pide", "Recuerda"],
          "Documentos reclamados",
          "Expediente completo",
        ),
      },
      {
        texto: "Archivar y organizar documentos",
        mapa: mapa(
          "Documento nuevo",
          ["Correo", "Web", "Carpeta compartida"],
          ["Identifica", "Clasifica", "Nombra"],
          "Documento archivado",
          "Todo fácil de encontrar",
        ),
      },
    ],
    mapaGenerico: mapa(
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
    pregunta: "¿Dónde se os escapan más oportunidades de venta?",
    opciones: [
      {
        texto: "Responder rápido a los nuevos contactos",
        mapa: mapa(
          "Nuevo contacto",
          ["Web", "WhatsApp", "Correo"],
          ["Comprende", "Cualifica", "Responde"],
          "Primera respuesta enviada",
          "Oportunidad para el comercial",
        ),
      },
      {
        texto: "Hacer seguimiento de los presupuestos",
        mapa: mapa(
          "Presupuesto enviado",
          ["Correo", "WhatsApp"],
          ["Vigila", "Recuerda", "Avisa"],
          "Seguimiento enviado",
          "Ningún presupuesto olvidado",
        ),
      },
      {
        texto: "Preparar propuestas y presupuestos",
        mapa: mapa(
          "Petición de presupuesto",
          ["Web", "Correo", "Teléfono"],
          ["Reúne", "Calcula", "Redacta"],
          "Borrador preparado",
          "Propuesta revisada y enviada",
        ),
      },
    ],
    mapaGenerico: mapa(
      "Oportunidad de venta",
      ["Web", "WhatsApp", "Correo", "Teléfono"],
      ["Comprende", "Prioriza", "Prepara"],
      "Siguiente paso en marcha",
      "Más tiempo para vender",
    ),
  },
  {
    id: "tareas-administrativas",
    nombre: "Tareas administrativas",
    pregunta: "¿Qué tarea administrativa se repite más en vuestro día a día?",
    opciones: [
      {
        texto: "Registrar facturas y gastos",
        mapa: mapa(
          "Factura o ticket",
          ["Correo", "Foto", "Carpeta compartida"],
          ["Lee", "Extrae", "Registra"],
          "Gasto registrado",
          "Contabilidad al día",
        ),
      },
      {
        texto: "Pasar datos de un programa a otro",
        mapa: mapa(
          "Datos en un programa",
          ["Formulario", "Hoja de cálculo", "Correo"],
          ["Lee", "Transforma", "Sincroniza"],
          "Datos traspasados",
          "Sin teclear dos veces",
        ),
      },
      {
        texto: "Preparar informes periódicos",
        mapa: mapa(
          "Datos de varias fuentes",
          ["Hojas de cálculo", "Programas de gestión", "Correo"],
          ["Reúne", "Resume", "Redacta"],
          "Informe preparado",
          "Informe en manos de quien decide",
        ),
      },
    ],
    mapaGenerico: mapa(
      "Tarea repetitiva",
      ["Correo", "Formularios", "Hojas de cálculo"],
      ["Lee", "Procesa", "Registra"],
      "Tarea completada",
      "Menos trabajo manual",
    ),
  },
  {
    id: "procesos-internos",
    nombre: "Procesos internos",
    pregunta: "¿Qué proceso interno os frena más?",
    opciones: [
      {
        texto: "Coordinar tareas entre el equipo",
        mapa: mapa(
          "Tarea nueva",
          ["Correo", "Chat interno", "Reuniones"],
          ["Asigna", "Avisa", "Sigue"],
          "Tarea con responsable",
          "Equipo coordinado",
        ),
      },
      {
        texto: "Gestionar solicitudes internas (vacaciones, compras…)",
        mapa: mapa(
          "Solicitud interna",
          ["Formulario", "Correo", "Chat interno"],
          ["Comprueba", "Enruta", "Registra"],
          "Aprobación pedida",
          "Solicitud resuelta",
        ),
      },
      {
        texto: "Incorporar a nuevos empleados",
        mapa: mapa(
          "Nueva incorporación",
          ["Formulario", "Correo"],
          ["Prepara", "Pide", "Organiza"],
          "Accesos y tareas preparados",
          "Primer día listo",
        ),
      },
    ],
    mapaGenerico: mapa(
      "Petición del equipo",
      ["Correo", "Chat interno", "Formulario"],
      ["Comprende", "Enruta", "Sigue"],
      "Proceso en marcha",
      "Menos coordinación manual",
    ),
  },
  {
    id: "otro-proceso",
    nombre: "Otro proceso",
    pregunta: "¿Qué te gustaría dejar de hacer manualmente?",
    opciones: [],
    // Mapa universal, válido para cualquier proceso
    mapaGenerico: mapa(
      "Tarea recibida",
      ["Correo", "Web", "WhatsApp", "Documentos"],
      ["Comprende", "Decide", "Ejecuta"],
      "Tarea resuelta",
      "Más tiempo para lo importante",
    ),
  },
];
