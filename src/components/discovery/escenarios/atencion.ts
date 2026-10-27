import type { Ejemplo, Paso, Texto } from "./tipos";

// Atención al cliente: la conversación ocurre alrededor del mapa

// La IA analiza el mensaje: resalta lo importante y concluye qué pide
const interpreta = (concluye: string, fila: Texto): Paso => ({
  nodo: "b",
  dur: 3.6,
  acciones: [
    [0.2, { hacer: "etiqueta", id: "eb", nodo: "b", icono: "chispa", titulo: "Analizando consulta", pensando: true }],
    [0.9, { hacer: "marcar", en: "b1", marca: 0 }],
    [1.4, { hacer: "marcar", en: "b1", marca: 1 }],
    [2.2, { hacer: "concluir", id: "eb", titulo: concluye, fila }],
  ],
});

// Consulta habitual: responde la IA y pregunta lo que falta
const habitual: Ejemplo = {
  chat: 30,
  pasos: [
    {
      nodo: "a",
      dur: 3.6,
      acciones: [
        [0.1, { hacer: "mensaje", id: "b1", hora: "10:02", texto: ["Hola, ¿tenéis ", { marca: "disponibilidad" }, " para ", { marca: "mañana" }, "?"] }],
      ],
    },
    interpreta("Lo que pide", [{ negrita: "Quiere" }, " una cita · ", { negrita: "Cuándo" }, " mañana"]),
    {
      nodo: "c",
      dur: 3.4,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["eb"] }],
        [0.2, { hacer: "etiqueta", id: "ec", nodo: "c", icono: "decision", titulo: "Camino elegido" }],
        [0.8, { hacer: "fila", en: "ec", icono: "check", texto: "Habitual: responde la IA" }],
        [1.8, { hacer: "fila", en: "ec", icono: "info", texto: "Falta: tipo de servicio", falta: true }],
      ],
    },
    {
      nodo: "d",
      dur: 10.2,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["ec"] }],
        [0.2, { hacer: "apagar", vinculos: ["b1"] }],
        [0.2, { hacer: "respuesta", id: "r1", nodo: "d", hora: "10:02", texto: "¡Hola! Claro, puedo ayudarte. ¿Para qué servicio necesitas la cita?" }],
        [4.4, { hacer: "apagar", vinculos: ["r1"] }],
        [4.4, { hacer: "pasado", ids: ["b1"] }],
        [4.4, { hacer: "mensaje", id: "b2", hora: "10:03", texto: "Para una primera consulta." }],
        [7.4, { hacer: "apagar", vinculos: ["b2"] }],
        [7.4, { hacer: "pasado", ids: ["r1"] }],
        [7.4, { hacer: "respuesta", id: "r2", nodo: "d", hora: "10:03", escritura: 1.1, texto: "Perfecto. Voy a comprobar las opciones disponibles." }],
      ],
    },
    {
      nodo: "f",
      dur: 3.6,
      acciones: [
        [0.3, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Cliente atendido", lineas: [{ texto: "Sin esperas · queda registrado" }] }],
        [0.3, { hacer: "iluminar" }],
        [1.8, { hacer: "pasado", ids: ["b2"] }],
      ],
    },
  ],
};

// Caso delicado: la IA lo detecta y pasa la conversación a una persona
const delicado: Ejemplo = {
  chat: 30,
  pasos: [
    {
      nodo: "a",
      dur: 3.6,
      acciones: [
        [0.1, { hacer: "mensaje", id: "b1", hora: "18:20", texto: ["Hola, me habéis ", { marca: "cobrado dos veces" }, " la última ", { marca: "factura" }] }],
      ],
    },
    interpreta("Lo que pide", [{ negrita: "Reclamación" }, " · cobro duplicado"]),
    {
      nodo: "c",
      dur: 3.4,
      acciones: [
        [0.2, { hacer: "etiqueta", id: "ec", nodo: "c", icono: "decision", titulo: "Camino elegido" }],
        [0.8, { hacer: "fila", en: "ec", icono: "persona", texto: "Caso delicado: lo lleva una persona", falta: true }],
        [1.8, { hacer: "fila", en: "ec", icono: "check", texto: "Con todo el contexto resumido" }],
      ],
    },
    {
      nodo: "e",
      dur: 9.4,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["b1"] }],
        [0.2, { hacer: "respuesta", id: "r1", nodo: "e", hora: "18:20", texto: "Entiendo, lo siento. Te paso con una persona del equipo, que ya tiene todos los detalles." }],
        [3.8, { hacer: "pasado", ids: ["r1"] }],
        [3.8, { hacer: "unirse", id: "av", nodo: "e", icono: "persona", texto: [{ negrita: "Ana" }, ", del equipo, se ha unido a la conversación"] }],
        [5.4, { hacer: "equipo", id: "r2", nodo: "e", hora: "18:21", quien: "Ana · Atención al cliente", texto: "Hola, soy Ana. Ya veo el cobro duplicado, lo reviso ahora mismo." }],
      ],
    },
    {
      nodo: "f",
      dur: 3.6,
      acciones: [
        [0.3, { hacer: "pasado", ids: ["av"] }],
        [0.3, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Cliente atendido", lineas: [{ texto: "Por una persona, sin repetir nada" }] }],
        [0.3, { hacer: "iluminar" }],
        [1.8, { hacer: "pasado", ids: ["r2"] }],
      ],
    },
  ],
};

export const ATENCION = [habitual, delicado] as const;
