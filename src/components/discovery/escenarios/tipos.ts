import type { Icono } from "../iconos";

// Lenguaje de las escenas de Scila Intelligent. Cada ejemplo es una lista de
// pasos (uno por nodo del mapa) y cada paso, una lista de acciones con su
// segundo de inicio. El motor (motor.ts) las interpreta; aquí solo hay
// contenido y tiempos.

// Texto con resaltados: trozos de texto, palabras que la IA marca y negritas
export type Trozo = string | { marca: string } | { negrita: string };
export type Texto = string | readonly Trozo[];

// Identificador de un elemento de la escena dentro de un ejemplo
type Id = string;

// Contenido de una indicación junto a un nodo: una línea de texto o una
// fila de análisis (con icono)
export type Linea = { texto: Texto } | { fila: Texto; icono?: Icono };

export type Campo = "tipo" | "nombre" | "fecha" | "ref";

export type EstadoFranja = "visto" | "libre" | "eligiendo" | "nohay";

export type Responsable = { icono: Icono; area: string; nombre: string };

// Semana de la agenda: días con su número, horas y franjas ocupadas
// (ocupadas[día][hora] = 1)
export type Agenda = {
  dias: readonly (readonly [string, number])[];
  horas: readonly string[];
  ocupadas: readonly (readonly (0 | 1)[])[];
};

export type Accion =
  // ---- Conversación (el cliente a la izquierda; la IA y el equipo, a la derecha)
  | { hacer: "mensaje"; id: Id; texto: Texto; quien?: string; hora?: string; ancla?: string }
  | { hacer: "respuesta"; id: Id; nodo: string; texto: string; hora?: string; escritura?: number; adjunto?: string }
  | { hacer: "equipo"; id: Id; nodo: string; quien: string; texto: string; hora: string }
  | { hacer: "unirse"; id: Id; nodo: string; icono: Icono; texto: Texto }
  // La conversación sigue debajo de otro elemento
  | { hacer: "chatBajo"; de: Id; separacion: number }
  // ---- Indicaciones que surgen junto a un nodo
  | { hacer: "etiqueta"; id: Id; nodo: string; icono: Icono; titulo: string; tono?: "ok" | "falta"; pensando?: true; chips?: true; lineas?: readonly Linea[] }
  | { hacer: "concluir"; id: Id; titulo: string; fila: Texto }
  | { hacer: "fila"; en: Id; texto: Texto; icono?: Icono; falta?: true }
  // Resalta una palabra de un mensaje (o todas)
  | { hacer: "marcar"; en: Id; marca?: number }
  // La palabra resaltada vuela hasta la indicación y queda como etiqueta
  | { hacer: "chip"; desde: Id; marca: number; en: Id; dx: number; texto: string; icono: Icono }
  // ---- Comunes
  | { hacer: "pasado"; ids: readonly Id[] }
  | { hacer: "desvanecer"; id: Id; dur?: number }
  // Luz compartida entre un nodo y un elemento: los dos destellan. Si el
  // vínculo ya existe, vuelve a destellar. Los fijos no se apagan al
  // cambiar de paso.
  | { hacer: "vincular"; id?: Id; nodo?: string; con?: Id; fijo?: true }
  | { hacer: "apagar"; vinculos: readonly Id[] }
  // Todo lo vinculado destella en cadena: la acción se ha completado
  | { hacer: "iluminar" }
  // ---- Agenda
  | { hacer: "calendario"; id: Id; agenda: Agenda; bajoDe: Id; separacion: number; banda: number }
  | { hacer: "rotular"; en: Id }
  | { hacer: "banda"; en: Id; ver: boolean }
  | { hacer: "franja"; en: Id; dia: number; hora: number; poner?: readonly EstadoFranja[]; quitar?: readonly EstadoFranja[] }
  | { hacer: "cita"; en: Id; dia: number; hora: number; servicio: string; horaTexto: string }
  | { hacer: "confirmacion"; id: Id; titulo: string; cuando: string; nota: string; desde?: { calendario: Id; dia: number; hora: number } }
  // ---- Oportunidad de venta
  // estados: el primero es el actual al crearla
  | { hacer: "ficha"; id: Id; iniciales: string; nombre: string; empresa: string; estados: readonly string[] }
  | { hacer: "dato"; en: Id; etiqueta: string; valor: string; vuela?: { desde: Id; texto: string }; estado?: number }
  | { hacer: "estado"; en: Id; paso: number }
  // ---- Documento
  | { hacer: "documento"; id: Id; tipo: string; emisor: string; fecha: string; referencia: { etiqueta: string; valor: string }; borroso?: true }
  | { hacer: "escanear"; en: Id }
  | { hacer: "resaltarDato"; en: Id; campo: Campo; dudoso?: true }
  | { hacer: "validarDato"; en: Id; campo: Campo; duda?: true }
  | { hacer: "confirmarDato"; en: Id; campo: Campo }
  | { hacer: "extraer"; en: Id; campo: Campo; etiqueta: string; valor: string; indice: number; nodo: string; vinculo: Id }
  | { hacer: "archivar"; en: Id }
  | { hacer: "registro"; en: Id; titulo: string; ruta: string }
  // ---- Revisión por una persona
  | { hacer: "revision"; id: Id; nodo: string; icono: Icono; titulo: string; texto: Texto; botones: readonly string[]; ancho: number; junto: Id; lugar: "documento" | "tarea" }
  | { hacer: "elegir"; en: Id }
  // ---- Tarea que viaja de nodo en nodo
  | { hacer: "hechas"; id: Id; titulo: string; items: readonly string[] }
  // libre: si el visitante escribió su propia tarea, el título es su texto
  | { hacer: "tarea"; id: Id; nodo: string; icono: Icono; titulo: string; detalle: string; estado?: string; libre?: true; revisiones?: true }
  | { hacer: "seguir"; en: Id; nodo: string; arriba?: true; hacia?: Id; dur?: number }
  | { hacer: "pasosTarea"; en: Id; pasos: readonly string[]; libres?: readonly string[] }
  | { hacer: "estadoTarea"; en: Id; estado: "proc" | "hecha"; texto: string }
  | { hacer: "progreso"; en: Id; dur: number }
  | { hacer: "marcarPaso"; en: Id; paso: number }
  | { hacer: "plegar"; en: Id }
  | { hacer: "nota"; en: Id; icono: Icono; texto: string; aviso?: true }
  | { hacer: "aHechas"; en: Id; hechas: Id }
  // ---- Solicitud interna
  | { hacer: "revisada"; en: Id; texto: string; icono?: Icono; aviso?: true; chip?: true }
  // Crea id0, id1, id2…
  | { hacer: "responsables"; id: Id; lista: readonly Responsable[] }
  | { hacer: "destino"; en: Id; indice: number }
  | { hacer: "aviso"; id: Id; nodo: string; icono: Icono; texto: Texto; cerca?: { de: Id; dx: number } }
  | { hacer: "cambiarTexto"; en: Id; texto: Texto };

// [segundo desde que empieza el paso, acción]
export type Momento = readonly [number, Accion];

export type Paso = { nodo: string; dur: number; acciones: readonly Momento[] };

// chat: separación de la conversación respecto al borde superior de la zona
export type Ejemplo = { chat: number; pasos: readonly Paso[] };
