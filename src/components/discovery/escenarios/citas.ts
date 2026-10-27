import type { Agenda, Ejemplo, Paso } from "./tipos";

// Gestión de citas: la agenda se dibuja en el propio espacio

const SEMANA: Agenda = {
  dias: [["Lun", 12], ["Mar", 13], ["Mié", 14], ["Jue", 15], ["Vie", 16]],
  horas: ["9:00", "10:30", "12:00", "16:30"],
  ocupadas: [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 1], [1, 0, 0, 1], [0, 1, 1, 1]],
};

const CONFIRMADA = { titulo: "Cita confirmada", nota: "Recordatorio programado para el día antes" };

// Entiende la petición: las dos palabras clave vuelan a la indicación
const entiende = (dia: string, hora: string, dx: number): Paso => ({
  nodo: "b",
  dur: 3.6,
  acciones: [
    [0.2, { hacer: "etiqueta", id: "eb", nodo: "b", icono: "chispa", titulo: "Entiende la petición", chips: true }],
    [0.6, { hacer: "marcar", en: "s", marca: 0 }],
    [0.9, { hacer: "chip", desde: "s", marca: 0, en: "eb", dx: 0, texto: dia, icono: "calendario" }],
    [1.5, { hacer: "marcar", en: "s", marca: 1 }],
    [1.8, { hacer: "chip", desde: "s", marca: 1, en: "eb", dx, texto: hora, icono: "reloj" }],
  ],
});

// Hay hueco: reserva la primera franja libre y confirma
const hayHueco: Ejemplo = {
  chat: 6,
  pasos: [
    {
      nodo: "a",
      dur: 3.6,
      acciones: [
        [0.1, { hacer: "mensaje", id: "s", hora: "9:41", texto: ["Quiero una cita el ", { marca: "jueves" }, " por la ", { marca: "mañana" }] }],
      ],
    },
    entiende("Jueves 15", "Por la mañana", 96),
    {
      nodo: "c",
      dur: 4.4,
      acciones: [
        [0.1, { hacer: "pasado", ids: ["eb", "s"] }],
        [0.1, { hacer: "apagar", vinculos: ["s"] }],
        [0.1, { hacer: "calendario", id: "cal", agenda: SEMANA, bajoDe: "s", separacion: 34, banda: 3 }],
        [0.1, { hacer: "vincular", id: "h2", nodo: "c", con: "cal" }],
        [1.9, { hacer: "rotular", en: "cal" }],
        [2.5, { hacer: "banda", en: "cal", ver: true }],
        [2.9, { hacer: "franja", en: "cal", dia: 3, hora: 0, poner: ["visto"] }],
        [3.3, { hacer: "franja", en: "cal", dia: 3, hora: 1, poner: ["libre"] }],
        [3.7, { hacer: "franja", en: "cal", dia: 3, hora: 2, poner: ["libre"] }],
      ],
    },
    {
      nodo: "d",
      dur: 3.4,
      acciones: [
        [0.3, { hacer: "apagar", vinculos: ["h2"] }],
        [0.3, { hacer: "franja", en: "cal", dia: 3, hora: 1, poner: ["eligiendo"] }],
        [0.3, { hacer: "vincular", id: "h3", nodo: "d", con: "cal" }],
        [1.6, { hacer: "cita", en: "cal", dia: 3, hora: 1, servicio: "Primera consulta", horaTexto: "10:30" }],
        [1.6, { hacer: "franja", en: "cal", dia: 3, hora: 2, quitar: ["libre"] }],
        [1.6, { hacer: "banda", en: "cal", ver: false }],
      ],
    },
    {
      nodo: "f",
      dur: 4.0,
      acciones: [
        [0.2, { hacer: "confirmacion", id: "conf", ...CONFIRMADA, cuando: "Jueves · 10:30", desde: { calendario: "cal", dia: 3, hora: 1 } }],
        [0.5, { hacer: "pasado", ids: ["cal"] }],
        [0.5, { hacer: "apagar", vinculos: ["h3"] }],
        [1.6, { hacer: "vincular", id: "h4", nodo: "f", con: "conf" }],
        [2.6, { hacer: "iluminar" }],
      ],
    },
  ],
};

// Sin hueco: propone alternativas y reserva la que elige el cliente
const sinHueco: Ejemplo = {
  chat: 6,
  pasos: [
    {
      nodo: "a",
      dur: 3.6,
      acciones: [
        [0.1, { hacer: "mensaje", id: "s", hora: "11:05", texto: ["¿Tenéis hueco el ", { marca: "viernes" }, " a las ", { marca: "12:00" }, "?"] }],
      ],
    },
    entiende("Viernes 16", "12:00", 100),
    {
      nodo: "c",
      dur: 4.0,
      acciones: [
        [0.1, { hacer: "pasado", ids: ["s"] }],
        [0.1, { hacer: "calendario", id: "cal", agenda: SEMANA, bajoDe: "s", separacion: 30, banda: 4 }],
        [0.1, { hacer: "vincular", nodo: "c", con: "cal" }],
        [1.9, { hacer: "rotular", en: "cal" }],
        [2.5, { hacer: "banda", en: "cal", ver: true }],
        [3.0, { hacer: "franja", en: "cal", dia: 4, hora: 2, poner: ["nohay"] }],
      ],
    },
    {
      nodo: "e",
      dur: 8.6,
      acciones: [
        [0.2, { hacer: "franja", en: "cal", dia: 4, hora: 0, poner: ["libre"] }],
        [0.2, { hacer: "franja", en: "cal", dia: 3, hora: 2, poner: ["libre"] }],
        [0.6, { hacer: "chatBajo", de: "cal", separacion: 24 }],
        [0.6, { hacer: "respuesta", id: "r1", nodo: "e", hora: "11:05", texto: "El viernes a las 12:00 está ocupado. ¿Te va bien el viernes a las 9:00 o el jueves a las 12:00?" }],
        [5.2, { hacer: "pasado", ids: ["r1"] }],
        [5.2, { hacer: "mensaje", id: "b2", hora: "11:06", texto: "El viernes a las 9:00, perfecto." }],
      ],
    },
    {
      nodo: "d",
      dur: 3.2,
      acciones: [
        [0.3, { hacer: "pasado", ids: ["b2"] }],
        [0.3, { hacer: "franja", en: "cal", dia: 3, hora: 2, quitar: ["libre"] }],
        [0.3, { hacer: "franja", en: "cal", dia: 4, hora: 0, poner: ["eligiendo"] }],
        [0.3, { hacer: "vincular", nodo: "d", con: "cal" }],
        [1.5, { hacer: "cita", en: "cal", dia: 4, hora: 0, servicio: "Primera consulta", horaTexto: "9:00" }],
        [1.5, { hacer: "banda", en: "cal", ver: false }],
      ],
    },
    {
      nodo: "f",
      dur: 3.8,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["cal"] }],
        [0.2, { hacer: "confirmacion", id: "conf", ...CONFIRMADA, cuando: "Viernes · 9:00" }],
        [0.2, { hacer: "vincular", nodo: "f", con: "conf" }],
        [2.2, { hacer: "iluminar" }],
      ],
    },
  ],
};

export const CITAS = [hayHueco, sinHueco] as const;
