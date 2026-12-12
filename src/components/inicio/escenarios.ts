// Escenarios de Scila Intelligence: qué pasa en una noche cualquiera según el
// negocio y el trabajo que elige el visitante. Todo inventado y marcado como
// ejemplo. Para añadir un negocio: una entrada en SECTORES; para un trabajo,
// una entrada en TRABAJOS y su caso en crearEscena().

export type IdSector = "dental" | "pelu" | "restaurante" | "taller" | "tienda" | "inmo" | "asesoria";
export type IdTrabajo = "atencion" | "citas" | "llamadas" | "presupuestos" | "facturas" | "resenas";

type Sector = {
  etiqueta: string;
  nombre: string;
  servicio: string;
  pregunta: string;
  respuesta: string;
  motivoLlamada: string;
  respuestaLlamada: string;
  pidePresupuesto: string;
  lineas: [string, string][];
  total: string;
  proveedor: string;
  importe: string;
};

export const SECTORES: Record<IdSector, Sector> = {
  dental: {
    etiqueta: "Clínica",
    nombre: "Clínica Sonrisa",
    servicio: "una limpieza",
    pregunta: "¿Cuánto cuesta una limpieza dental?",
    respuesta: "Cuesta 45 € y dura unos 30 minutos. ¿Quieres que te busque hueco?",
    motivoLlamada: "Quería cambiar la revisión del viernes, que no puedo ir.",
    respuestaLlamada: "Sin problema. Te la paso al lunes a las 10:00 y te mando la confirmación por WhatsApp.",
    pidePresupuesto: "Hola, ¿me podéis pasar presupuesto de ortodoncia invisible?",
    lineas: [["Estudio inicial", "60,00 €"], ["Ortodoncia invisible (12 meses)", "2.900,00 €"], ["Retenedores", "180,00 €"]],
    total: "3.140,00 €",
    proveedor: "Depósito Dental Sur",
    importe: "1.248,60 €",
  },
  pelu: {
    etiqueta: "Peluquería",
    nombre: "Peluquería Alba",
    servicio: "corte y peinado",
    pregunta: "¿Cuánto cuesta un corte con peinado?",
    respuesta: "Corte y peinado, 28 €. Si quieres color, te digo precio según el largo.",
    motivoLlamada: "¿Tenéis hueco mañana para un color? Es para una boda.",
    respuestaLlamada: "Mañana a las 11:00 queda un hueco. Te lo reservo y te escribo para confirmar el tono.",
    pidePresupuesto: "Hola, somos cinco para una boda en mayo. ¿Precio de peinados y maquillaje?",
    lineas: [["Peinado de novia con prueba", "120,00 €"], ["Peinados invitadas (4)", "160,00 €"], ["Maquillaje (5)", "200,00 €"]],
    total: "480,00 €",
    proveedor: "Cosmética Levante",
    importe: "386,20 €",
  },
  restaurante: {
    etiqueta: "Restaurante",
    nombre: "Taberna El Candil",
    servicio: "una mesa para cuatro",
    pregunta: "¿Tenéis menú sin gluten?",
    respuesta: "Sí: la carta marca los platos sin gluten y la cocina lo prepara aparte. ¿Te reservo mesa?",
    motivoLlamada: "Quería reservar para el sábado, somos ocho.",
    respuestaLlamada: "El sábado a las 21:30 tengo mesa para ocho en la terraza. Te la dejo reservada a tu nombre.",
    pidePresupuesto: "Hola, ¿precio de un menú para una comunión de 40 personas?",
    lineas: [["Menú comunión adultos (32)", "1.120,00 €"], ["Menú infantil (8)", "160,00 €"], ["Tarta", "90,00 €"]],
    total: "1.370,00 €",
    proveedor: "Pescados del Puerto",
    importe: "612,40 €",
  },
  taller: {
    etiqueta: "Taller",
    nombre: "Talleres Ruiz",
    servicio: "la revisión con cambio de aceite",
    pregunta: "¿Está ya mi coche? Lo dejé el martes.",
    respuesta: "Sí, está listo desde las 18:00. Puedes pasar mañana de 8:00 a 14:00.",
    motivoLlamada: "Me ha salido el testigo del motor, ¿me lo podéis mirar esta semana?",
    respuestaLlamada: "Te lo miramos el jueves a las 9:00. Si conduces, ve con calma hasta entonces.",
    pidePresupuesto: "Hola, ¿cuánto me costaría cambiar las cuatro ruedas de un Seat León?",
    lineas: [["Neumáticos 205/55 R16 (4)", "312,00 €"], ["Montaje y equilibrado", "40,00 €"], ["Alineación", "35,00 €"]],
    total: "387,00 €",
    proveedor: "Recambios Guadalentín",
    importe: "842,15 €",
  },
  tienda: {
    etiqueta: "Tienda",
    nombre: "Moda Lucía",
    servicio: "una prueba en tienda",
    pregunta: "¿Os queda el abrigo verde en la talla M?",
    respuesta: "Sí, queda uno en M. Te lo guardo hasta mañana a las 20:00 si quieres.",
    motivoLlamada: "¿Hacéis envíos a Águilas? Quería el bolso del escaparate.",
    respuestaLlamada: "Sí, enviamos en 24-48 horas. Te mando por WhatsApp el enlace para pagarlo.",
    pidePresupuesto: "Hola, ¿precio de diez camisetas bordadas para el equipo de mi empresa?",
    lineas: [["Camiseta algodón (10)", "120,00 €"], ["Bordado del logo (10)", "80,00 €"], ["Envío", "6,00 €"]],
    total: "206,00 €",
    proveedor: "Textil Mediterráneo",
    importe: "1.930,00 €",
  },
  inmo: {
    etiqueta: "Inmobiliaria",
    nombre: "Atrio Inmobiliaria",
    servicio: "una visita al piso de la calle Mayor",
    pregunta: "¿Sigue disponible el piso de tres dormitorios con terraza?",
    respuesta: "Sí, sigue disponible. ¿Te va bien verlo el jueves por la tarde?",
    motivoLlamada: "Quería saber cuánto vale mi casa, estoy pensando en venderla.",
    respuestaLlamada: "Te hacemos la valoración sin compromiso. ¿Te va bien que vaya un agente el lunes a las 12:00?",
    pidePresupuesto: "Hola, ¿qué cobráis por vender un piso?",
    lineas: [["Honorarios de venta", "3 %"], ["Fotos y vídeo profesional", "Incluido"], ["Certificado energético", "120,00 €"]],
    total: "Según precio",
    proveedor: "Notaría Plaza",
    importe: "286,40 €",
  },
  asesoria: {
    etiqueta: "Asesoría",
    nombre: "Asesoría Molina",
    servicio: "la cita para la renta",
    pregunta: "¿Qué papeles tengo que traer para la renta?",
    respuesta: "DNI, el borrador o tu referencia catastral, y los certificados del banco. Te mando la lista por aquí.",
    motivoLlamada: "Me ha llegado una carta de Hacienda y no sé qué hacer.",
    respuestaLlamada: "Mándanos una foto de la carta por WhatsApp y mañana a primera hora te llama Antonio.",
    pidePresupuesto: "Hola, voy a darme de alta como autónoma. ¿Cuánto cobráis al mes?",
    lineas: [["Alta en Hacienda y Seguridad Social", "60,00 €"], ["Cuota mensual autónomo", "45,00 €/mes"], ["Renta anual", "Incluida"]],
    total: "45,00 €/mes",
    proveedor: "Papelería Centro",
    importe: "142,10 €",
  },
};

export const TRABAJOS: Record<IdTrabajo, { etiqueta: string; verbo: string }> = {
  atencion: { etiqueta: "Contestar el WhatsApp", verbo: "contestar tu WhatsApp" },
  citas: { etiqueta: "Dar citas", verbo: "dar citas" },
  llamadas: { etiqueta: "Coger llamadas", verbo: "coger tus llamadas" },
  presupuestos: { etiqueta: "Hacer presupuestos", verbo: "hacer presupuestos" },
  facturas: { etiqueta: "Ordenar facturas", verbo: "ordenar tus facturas" },
  resenas: { etiqueta: "Contestar reseñas", verbo: "contestar reseñas" },
};

export type Escena = {
  hora: string;
  dia: string;
  // Lo que Scila «piensa» antes de cada respuesta suya (en orden)
  piensa: string[];
  // Rótulos que cuentan lo que pasa, uno por momento de la noche
  caps: [string, string, string];
  grande: string;
  contadores: [number, string][];
  manana: [string, string, string][];
  canal: { tipo: "chat" | "llamada" | "bandeja"; titulo: string; sub: string };
  lineas: { de: "cliente" | "agente" | "entra"; texto: string }[];
  destino: {
    titulo: string;
    meta: string;
    columnas: string[];
    filas: string[][];
    nueva: { celdas: string[]; estilo: "nueva" | "aviso" };
  };
  sello: string;
  nota: string;
};

type Base = Omit<Escena, "dia" | "piensa" | "caps" | "grande" | "contadores" | "manana">;

function escenaBase(s: IdSector, t: IdTrabajo, nombrePropio?: string): Base {
  const x = SECTORES[s];
  const negocio = nombrePropio?.trim().slice(0, 40) || x.nombre;
  switch (t) {
    case "atencion":
      return {
        hora: "23:41",
        canal: { tipo: "chat", titulo: negocio, sub: "WhatsApp · responde al momento" },
        lineas: [
          { de: "cliente", texto: x.pregunta },
          { de: "agente", texto: x.respuesta },
          { de: "cliente", texto: "¿Y el sábado abrís?" },
          { de: "agente", texto: "Sí, el sábado de 9:00 a 14:00. ¡Te esperamos!" },
        ],
        destino: {
          titulo: "Conversaciones de hoy",
          meta: "WhatsApp",
          columnas: ["Hora", "Cliente", "Estado"],
          filas: [["21:15", "Marta López", "Contestado"], ["22:02", "Pablo Martín", "Contestado"]],
          nueva: { celdas: ["23:41", "Lucía Ramos", "Contestado"], estilo: "nueva" },
        },
        sello: "CONTESTADO",
        nota: "Esta noche: 9 conversaciones contestadas y 2 clientes que quieren cita. Te los dejo marcados.",
      };
    case "citas":
      return {
        hora: "22:18",
        canal: { tipo: "chat", titulo: negocio, sub: "WhatsApp · responde al momento" },
        lineas: [
          { de: "cliente", texto: `¿Tenéis hueco el jueves para ${x.servicio}?` },
          { de: "agente", texto: "Sí: a las 17:00 o a las 18:30. ¿Cuál te va mejor?" },
          { de: "cliente", texto: "A las 17:00, gracias" },
          { de: "agente", texto: "Hecho: jueves a las 17:00. Te lo recuerdo el miércoles." },
        ],
        destino: {
          titulo: "Agenda · jueves",
          meta: "4 citas",
          columnas: ["Hora", "Cliente", "Qué"],
          filas: [["09:30", "Laura Gil", "Confirmada"], ["11:00", "Pablo Martín", "Confirmada"], ["18:30", "Andrés Molina", "Confirmada"]],
          nueva: { celdas: ["17:00", "Lucía Ramos", "Nueva"], estilo: "nueva" },
        },
        sello: "RESERVADO",
        nota: "Esta noche: 3 citas nuevas y 1 cambiada. El jueves tienes la agenda llena.",
      };
    case "llamadas":
      return {
        hora: "21:15",
        canal: { tipo: "llamada", titulo: negocio, sub: "Llamada entrante · Andrés Molina" },
        lineas: [
          { de: "agente", texto: `${negocio}, buenas noches. Soy el asistente, ¿en qué te ayudo?` },
          { de: "cliente", texto: x.motivoLlamada },
          { de: "agente", texto: x.respuestaLlamada },
        ],
        destino: {
          titulo: "Fichas de llamada",
          meta: "hoy",
          columnas: ["Hora", "Quién", "Siguiente paso"],
          filas: [["13:05", "Marta López", "Llamarla mañana"]],
          nueva: { celdas: ["21:15", "Andrés Molina", "Hecho, ficha completa"], estilo: "nueva" },
        },
        sello: "FICHA HECHA",
        nota: "Anoche: 4 llamadas atendidas, 2 citas dadas y 1 que quiere hablar contigo. Te dejo su ficha.",
      };
    case "presupuestos":
      return {
        hora: "00:12",
        canal: { tipo: "chat", titulo: negocio, sub: "WhatsApp · responde al momento" },
        lineas: [
          { de: "cliente", texto: x.pidePresupuesto },
          { de: "agente", texto: "Claro. Te lo preparo con nuestras tarifas y te lo mando por aquí en un momento." },
          { de: "agente", texto: "Aquí lo tienes. Si quieres cambiar algo, dímelo y lo ajusto." },
        ],
        destino: {
          titulo: "Presupuesto #0231",
          meta: negocio,
          columnas: ["Concepto", "Importe"],
          filas: x.lineas.map(([c, i]) => [c, i]),
          nueva: { celdas: ["Total sin IVA", x.total], estilo: "nueva" },
        },
        sello: "ENVIADO",
        nota: "Anoche salieron 2 presupuestos con tus tarifas. El de las 00:12 lo ha abierto ya dos veces.",
      };
    case "facturas":
      return {
        hora: "02:14",
        canal: { tipo: "bandeja", titulo: "Correo de facturas", sub: "Llegan solas por correo" },
        lineas: [
          { de: "entra", texto: `Factura de ${x.proveedor} · ${x.importe}` },
          { de: "agente", texto: "Leída: proveedor, fecha, base, IVA y total." },
          { de: "agente", texto: "No cuadra con el pedido del día 3: falta un abono. La marco para revisar." },
        ],
        destino: {
          titulo: "Facturas.xlsx",
          meta: "este mes",
          columnas: ["Proveedor", "Fecha", "Total"],
          filas: [["Telefonía Uno", "01", "86,90 €"], ["Papelería Centro", "02", "42,10 €"]],
          nueva: { celdas: [x.proveedor, "04", x.importe], estilo: "aviso" },
        },
        sello: "REVISAR",
        nota: `Esta noche he apuntado 5 facturas. La de ${x.proveedor} no cuadra con el pedido: mírala antes de pagar.`,
      };
    case "resenas":
      return {
        hora: "22:15",
        canal: { tipo: "bandeja", titulo: "Reseñas de Google", sub: `Ficha de ${negocio}` },
        lineas: [
          { de: "entra", texto: "★★★★☆ «Muy amables, aunque esperé un poco.»" },
          { de: "agente", texto: "Gracias por venir y por contarlo. Estamos ajustando los horarios para que nadie espere. ¡Te esperamos pronto!" },
        ],
        destino: {
          titulo: "Reseñas",
          meta: "esta semana",
          columnas: ["Cliente", "Nota", "Estado"],
          filas: [["Marta L.", "★★★★★", "Respondida"], ["Pablo M.", "★★★★★", "Respondida"]],
          nueva: { celdas: ["Lucía R.", "★★★★☆", "Respondida con tacto"], estilo: "nueva" },
        },
        sello: "RESPONDIDA",
        nota: "Esta semana: 6 reseñas nuevas, todas contestadas. Una pedía disculpas por la espera; te la dejo marcada.",
      };
  }
}

// Lo que pasa alrededor de la escena: lo que piensa Scila, los rótulos, la
// escala de la noche y el resumen de la mañana. Cifras de ejemplo.
const POPS = [
  "Cita · jueves 17:00",
  "Pregunta de precios",
  "Cambio de cita",
  "Llamada · 2 min · ficha hecha",
  "Presupuesto enviado",
  "Reseña respondida",
  "Factura apuntada",
  "Caso para ti",
  "Cita cancelada · hueco ofrecido",
  "Horario consultado",
  "Nota de voz entendida",
  "Recordatorio enviado",
];
export const POPS_NOCHE = POPS;

export function crearEscena(s: IdSector, t: IdTrabajo, nombrePropio?: string): Escena {
  const base = escenaBase(s, t, nombrePropio);
  const negocio = base.canal.tipo === "chat" || base.canal.tipo === "llamada" ? base.canal.titulo : nombrePropio?.trim() || SECTORES[s].nombre;
  const x = SECTORES[s];
  const cerrado = `${base.hora} · ${negocio} ya ha cerrado`;
  const extra: Record<IdTrabajo, Omit<Escena, keyof Base>> = {
    citas: {
      dia: "Martes",
      piensa: ["agenda · jueves libre a las 17:00 y 18:30", "agenda · apunto jueves 17:00 y el recordatorio"],
      caps: [cerrado, "Lucía pide cita. Scila mira tu agenda.", "Y la apunta sola, con su recordatorio."],
      grande: "No era solo Lucía.",
      contadores: [[23, "conversaciones"], [7, "citas nuevas"], [5, "llamadas atendidas"], [2, "casos para ti"]],
      manana: [
        ["7", "citas nuevas en tu agenda", "Incluida Lucía R., jueves a las 17:00."],
        ["16", "preguntas contestadas", "Precios, horarios y cómo llegar."],
        ["2", "casos para ti", "Un cambio de última hora y una duda de precio especial."],
      ],
    },
    atencion: {
      dia: "Viernes",
      piensa: ["precios · de tu lista, sin inventar", "horario · sábado de 9:00 a 14:00"],
      caps: [cerrado, "Una clienta pregunta. Scila contesta con tus datos.", "Y deja la conversación apuntada."],
      grande: "No era solo Lucía.",
      contadores: [[31, "conversaciones"], [24, "dudas resueltas"], [4, "citas nuevas"], [2, "casos para ti"]],
      manana: [
        ["31", "conversaciones contestadas", "La más tardía, a las 01:12."],
        ["4", "citas nuevas", "Salieron de preguntas de precio."],
        ["2", "casos para ti", "Una queja y alguien que quiere negociar."],
      ],
    },
    llamadas: {
      dia: "Domingo",
      piensa: ["llamada · contesto con el nombre del negocio", "agenda · busco hueco y aviso por WhatsApp"],
      caps: [cerrado, "Suena el teléfono. Scila lo coge.", "Y te deja la ficha hecha."],
      grande: "No era solo Andrés.",
      contadores: [[9, "llamadas atendidas"], [4, "citas dadas"], [9, "fichas hechas"], [1, "caso para ti"]],
      manana: [
        ["9", "llamadas atendidas", "Ninguna se quedó sin coger."],
        ["4", "citas dadas", "Incluida la de Andrés Molina."],
        ["1", "caso para ti", "Quiere hablar contigo: te dejo su ficha."],
      ],
    },
    presupuestos: {
      dia: "Sábado",
      piensa: ["tarifas · " + x.servicio, "presupuesto · listo con tus precios"],
      caps: [cerrado, "Te piden presupuesto. Scila lo prepara con tus tarifas.", "Y lo envía, apuntado y listo para seguir."],
      grande: "No era solo un presupuesto.",
      contadores: [[3, "presupuestos enviados"], [12, "conversaciones"], [2, "citas nuevas"], [1, "caso para ti"]],
      manana: [
        ["3", "presupuestos enviados", `El de las 00:12, ${/\d/.test(x.total) ? `por ${x.total}` : "con tus tarifas"}.`],
        ["2", "abiertos ya por el cliente", "Te aviso si no contestan en dos días."],
        ["1", "caso para ti", "Uno pide un descuento: eso lo decides tú."],
      ],
    },
    facturas: {
      dia: "Lunes",
      piensa: ["factura · proveedor, fecha, base, IVA y total", "pedido del día 3 · no cuadra"],
      caps: [cerrado, "Llega una factura. Scila la lee.", "Y la apunta, marcando lo que no cuadra."],
      grande: "No era solo una factura.",
      contadores: [[5, "facturas apuntadas"], [2, "albaranes leídos"], [3, "proveedores al día"], [1, "aviso para ti"]],
      manana: [
        ["5", "facturas apuntadas", "Con su base, su IVA y su total."],
        ["2", "albaranes leídos", "Ya cruzados con sus pedidos."],
        ["1", "aviso para ti", `La de ${x.proveedor} no cuadra: mírala antes de pagar.`],
      ],
    },
    resenas: {
      dia: "Domingo",
      piensa: ["tono · cercano, sin excusas"],
      caps: [cerrado, "Entra una reseña. Scila la contesta con tacto.", "Y te la deja marcada."],
      grande: "No era solo una reseña.",
      contadores: [[6, "reseñas nuevas"], [6, "respuestas"], [5, "de cinco estrellas"], [1, "caso para ti"]],
      manana: [
        ["6", "reseñas contestadas", "Todas con tu tono."],
        ["5", "de cinco estrellas", "Ya les has dado las gracias."],
        ["1", "caso para ti", "Una se quejaba de la espera: te la dejo marcada."],
      ],
    },
  };
  return { ...base, ...extra[t] };
}
