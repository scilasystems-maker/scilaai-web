import { procesoPorId } from "@/components/discovery/datos";
import type { Exploracion, Mapa } from "@/components/discovery/esquema";
import type { DatosContacto } from "./esquema";

// Un lead: lo que deja el visitante en el formulario más lo que exploró en
// Scila Intelligent. Es lo que reciben todos los destinos (correo y, más
// adelante, el CRM del panel).
export type Lead = {
  nombre: string;
  empresa: string;
  email: string;
  proceso: string;
  exploracion: Exploracion | null;
  recibido: Date;
};

export function crearLead(datos: DatosContacto, recibido = new Date()): Lead {
  return {
    nombre: datos.nombre,
    empresa: datos.empresa,
    email: datos.email,
    proceso: datos.proceso,
    exploracion: datos.exploracion,
    recibido,
  };
}

const fechaEnMadrid = (fecha: Date) =>
  new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(fecha);

// Los pasos del mapa y las ramas de cada decisión
function describirMapa(mapa: Mapa) {
  const titulo = (id: string) => mapa.nodos.find((nodo) => nodo.id === id)?.titulo ?? id;
  return [
    ...mapa.nodos.map(
      (nodo) =>
        `  - ${nodo.titulo}: ${nodo.subtitulo}${nodo.alternativo ? " (camino alternativo)" : ""}`,
    ),
    ...mapa.enlaces
      .filter((enlace) => enlace.rama)
      .map((enlace) => `  Si «${enlace.rama}»: ${titulo(enlace.desde)} → ${titulo(enlace.hasta)}`),
  ];
}

// Asunto sin saltos de línea: el nombre lo escribe el visitante
export function asuntoDe(lead: Lead) {
  const quien = lead.empresa ? `${lead.nombre} (${lead.empresa})` : lead.nombre;
  return `Nuevo contacto en la web: ${quien}`.replace(/[\r\n]+/g, " ");
}

// Texto del correo, legible en cualquier programa de correo
export function componerMensaje(lead: Lead) {
  const lineas = [
    "Nuevo contacto desde scilaai.com",
    "",
    `Nombre: ${lead.nombre}`,
    `Empresa: ${lead.empresa || "—"}`,
    `Correo electrónico: ${lead.email}`,
    "",
    "¿Qué proceso te gustaría automatizar?",
    lead.proceso,
    "",
  ];

  const exploracion = lead.exploracion;
  if (exploracion) {
    lineas.push(
      "— Lo que exploró en Scila Intelligent —",
      exploracion.eleccion.tipo === "tema"
        ? `Tema: ${exploracion.eleccion.nombre}`
        : `Lo contó con sus palabras: «${exploracion.eleccion.texto}»`,
      `Mapa de ejemplo que vio (${procesoPorId(exploracion.proceso).nombre}):`,
      ...describirMapa(exploracion.mapa),
      `Sesión: ${exploracion.sesionId}`,
      `Explorado el ${fechaEnMadrid(new Date(exploracion.fecha))}`,
      "",
    );
  } else {
    lineas.push("No adjunta nada de Scila Intelligent.", "");
  }

  lineas.push(`Recibido el ${fechaEnMadrid(lead.recibido)} (hora de Madrid)`);
  return lineas.join("\n");
}
