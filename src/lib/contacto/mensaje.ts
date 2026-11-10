import type { DatosContacto } from "./esquema";

// Un lead: lo que deja el visitante en el formulario más lo que vio en la
// demostración de Scila. Es lo que reciben todos los destinos (hoy, el correo).
export type Lead = {
  nombre: string;
  negocio: string;
  contacto: string;
  mensaje: string;
  demo: DatosContacto["demo"];
  recibido: Date;
};

export function crearLead(datos: DatosContacto, recibido = new Date()): Lead {
  return {
    nombre: datos.nombre,
    negocio: datos.negocio,
    contacto: datos.contacto,
    mensaje: datos.mensaje,
    demo: datos.demo,
    recibido,
  };
}

const fechaEnMadrid = (fecha: Date) =>
  new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(fecha);

// Asunto sin saltos de línea: el nombre lo escribe el visitante
export function asuntoDe(lead: Lead) {
  return `Nuevo contacto en la web: ${lead.nombre} (${lead.negocio})`.replace(/[\r\n]+/g, " ");
}

// Texto del correo, legible en cualquier programa de correo
export function componerMensaje(lead: Lead) {
  const lineas = [
    "Nuevo contacto desde scilaai.com",
    "",
    `Nombre: ${lead.nombre}`,
    `Negocio: ${lead.negocio}`,
    `Teléfono o correo: ${lead.contacto}`,
    "",
    "¿Qué le gustaría que hiciera Scila?",
    lead.mensaje || "—",
    "",
  ];

  const demo = lead.demo;
  if (demo) {
    lineas.push(
      "— Lo que vio en la demostración de Scila —",
      `Negocio: ${demo.negocio}${demo.sector ? ` (${demo.sector})` : ""}`,
      `Trabajo: ${demo.trabajo}`,
      ...(demo.caso ? [`Lo pidió con sus palabras: «${demo.caso}»`] : []),
      "",
    );
  } else {
    lineas.push("No probó la demostración de Scila.", "");
  }

  lineas.push(`Recibido el ${fechaEnMadrid(lead.recibido)} (hora de Madrid)`);
  return lineas.join("\n");
}
