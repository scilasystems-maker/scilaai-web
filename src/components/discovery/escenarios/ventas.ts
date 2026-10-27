import type { Ejemplo } from "./tipos";

const ESTADOS = ["Nuevo contacto", "Interés identificado", "Seguimiento pendiente"];

// Ventas: el contacto se construye con los datos que detecta la IA

// Quiere información: la IA le envía el dosier y propone una llamada
const informacion: Ejemplo = {
  chat: 6,
  pasos: [
    {
      nodo: "a",
      dur: 4.0,
      acciones: [
        [0.1, { hacer: "mensaje", id: "b1", quien: "Laura M. · desde la web", texto: ["Hola, ¿qué incluye vuestro ", { marca: "plan para equipos" }, "?"] }],
        [2.8, { hacer: "ficha", id: "ficha", iniciales: "LM", nombre: "Laura M.", empresa: "Estudio Lumen", estados: ESTADOS }],
      ],
    },
    {
      nodo: "b",
      dur: 3.8,
      acciones: [
        [0.3, { hacer: "marcar", en: "b1", marca: 0 }],
        [0.6, { hacer: "etiqueta", id: "eb", nodo: "b", icono: "chispa", titulo: "Interés detectado", lineas: [{ fila: [{ negrita: "Producto" }, " Plan Equipos"] }] }],
        [1.1, { hacer: "dato", en: "ficha", etiqueta: "Interés", valor: "Plan Equipos", vuela: { desde: "b1", texto: "Plan Equipos" }, estado: 1 }],
        [2.6, { hacer: "apagar", vinculos: ["b1"] }],
        [2.6, { hacer: "vincular", id: "h2", nodo: "b", con: "ficha" }],
      ],
    },
    {
      nodo: "c",
      dur: 3.0,
      acciones: [
        [0.3, { hacer: "pasado", ids: ["eb"] }],
        [0.3, { hacer: "etiqueta", id: "ec", nodo: "c", icono: "decision", titulo: "Siguiente paso", lineas: [{ fila: "Enviar info y proponer llamada", icono: "check" }] }],
      ],
    },
    {
      nodo: "d",
      dur: 6.0,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["ec", "b1"] }],
        [0.2, { hacer: "apagar", vinculos: ["h2"] }],
        [0.2, { hacer: "respuesta", id: "r1", nodo: "d", escritura: 1.6, adjunto: "Plan Equipos · dosier.pdf", texto: "¡Hola, Laura! Te dejo aquí todo lo que incluye. ¿Te viene bien una llamada el martes?" }],
      ],
    },
    {
      nodo: "f",
      dur: 4.0,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["r1"] }],
        [0.2, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Oportunidad registrada", lineas: [{ texto: "Abierta, con seguimiento" }] }],
        [1.0, { hacer: "vincular", id: "h3", nodo: "f", con: "ficha" }],
        [1.9, { hacer: "dato", en: "ficha", etiqueta: "Siguiente paso", valor: "Llamada el martes", estado: 2 }],
        [2.7, { hacer: "iluminar" }],
      ],
    },
  ],
};

// Quiere hablar ya: la IA avisa a un comercial y se lo confirma al cliente
const hablarYa: Ejemplo = {
  chat: 6,
  pasos: [
    {
      nodo: "a",
      dur: 4.0,
      acciones: [
        [0.1, { hacer: "mensaje", id: "b1", quien: "Marcos R. · por WhatsApp", texto: ["Queremos el ", { marca: "plan para equipos" }, " para 20 personas. ¿Podemos ", { marca: "hablar hoy" }, "?"] }],
        [2.8, { hacer: "ficha", id: "ficha", iniciales: "MR", nombre: "Marcos R.", empresa: "Talleres Norte", estados: ESTADOS }],
      ],
    },
    {
      nodo: "b",
      dur: 3.8,
      acciones: [
        [0.3, { hacer: "marcar", en: "b1" }],
        [0.6, { hacer: "etiqueta", id: "eb", nodo: "b", icono: "chispa", titulo: "Interés detectado", lineas: [{ fila: [{ negrita: "Prioridad" }, " alta · quiere hablar hoy"] }] }],
        [1.1, { hacer: "dato", en: "ficha", etiqueta: "Interés", valor: "Plan Equipos · 20 personas", vuela: { desde: "b1", texto: "Plan Equipos" }, estado: 1 }],
        [2.6, { hacer: "vincular", nodo: "b", con: "ficha" }],
      ],
    },
    {
      nodo: "c",
      dur: 3.0,
      acciones: [
        [0.3, { hacer: "etiqueta", id: "ec", nodo: "c", icono: "decision", titulo: "Siguiente paso", lineas: [{ fila: "Avisar ya a un comercial", icono: "persona" }] }],
      ],
    },
    {
      nodo: "e",
      dur: 6.4,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["b1"] }],
        [0.2, { hacer: "dato", en: "ficha", etiqueta: "Aviso", valor: "Carlos (Ventas) · llamar hoy" }],
        [0.2, { hacer: "vincular", nodo: "e", con: "ficha" }],
        [1.4, { hacer: "respuesta", id: "r1", nodo: "e", escritura: 1.3, texto: "¡Perfecto, Marcos! Carlos, de nuestro equipo, te llamará hoy mismo." }],
      ],
    },
    {
      nodo: "f",
      dur: 4.0,
      acciones: [
        [0.2, { hacer: "pasado", ids: ["r1"] }],
        [0.2, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Oportunidad registrada", lineas: [{ texto: "Llamada prevista para hoy" }] }],
        [1.0, { hacer: "vincular", nodo: "f", con: "ficha" }],
        [1.8, { hacer: "estado", en: "ficha", paso: 2 }],
        [2.6, { hacer: "iluminar" }],
      ],
    },
  ],
};

export const VENTAS = [informacion, hablarYa] as const;
