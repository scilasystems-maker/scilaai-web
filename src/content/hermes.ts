// Hermes, el agente de WhatsApp. Todo sale del PDF «Hermes, agente de
// WhatsApp: planes y precios (nueva versión)» (10-12-2026). Si cambia un
// precio o una condición, se cambia SOLO aquí: lo usan la página de Hermes,
// la portada, la calculadora, los datos estructurados y el chat de la web.
//
// Nunca publicar «Hermes frente a Meta Business Agent», «Lo que ganamos», los
// costes internos de la IA ni la lista «Pendiente» del PDF.

export type PlanHermes = {
  id: "go" | "pro" | "max";
  nombre: string;
  lema: string;
  precioMes: number;
  precioAnio: number;
  mensajes: number;
  conversaciones: string;
  incluye: string[];
  recomendado?: string;
};

export const PLANES_HERMES: PlanHermes[] = [
  {
    id: "go",
    nombre: "Hermes Go",
    lema: "Tu agenda en WhatsApp",
    precioMes: 59,
    precioAnio: 708,
    mensajes: 1000,
    conversaciones: "150 a 200 conversaciones",
    incluye: [
      "Contesta dudas a cualquier hora y entiende audios",
      "Da, cambia y anula citas, reservas o encargos",
      "Recuerda la cita el día antes",
      "Te avisa cuando hace falta y te manda un resumen cada día",
    ],
  },
  {
    id: "pro",
    nombre: "Hermes Pro",
    lema: "Agenda llena, sin plantones",
    precioMes: 99,
    precioAnio: 1188,
    mensajes: 2000,
    conversaciones: "300 a 400 conversaciones",
    recomendado: "Recomendado si trabajas con citas",
    incluye: [
      "Todo lo de Go",
      "Segundo recordatorio 2 horas antes, con confirmación de asistencia",
      "Ofrece los huecos libres a tu lista de espera",
      "Pide reseñas en Google después de la cita",
    ],
  },
  {
    id: "max",
    nombre: "Hermes Max",
    lema: "Vende mientras trabajas",
    precioMes: 169,
    precioAnio: 2028,
    mensajes: 4000,
    conversaciones: "600 a 800 conversaciones",
    incluye: [
      "Todo lo de Pro",
      "Promociones a tus clientes",
      "Seguimiento de presupuestos",
      "Recupera clientes que no vuelven",
      "Informe mensual de resultados",
    ],
  },
];

// Condiciones económicas que usa la calculadora
export const HERMES_TARIFAS = {
  mensajeExtra: 0.05, // € por mensaje por encima del plan
  metaGratis: 1000, // respuestas al mes que Meta no cobra
  metaPorRespuesta: 0.0166, // € por respuesta a partir de las 1.000 (y por recordatorio): tarifa de Meta en España
  metaPromocion: 0.0585, // € por promoción (mensaje de marketing de Meta en España)
  puestaEnMarcha: 149, // € si la montamos nosotros (gratis si la configura el negocio)
  diasPrueba: 15,
  instagramMes: 25,
  instagramRespuestas: 500,
  lineaNueva: 10, // € al mes si ponemos nosotros el número
};

export const FUNCIONES_HERMES = [
  {
    titulo: "Contesta a cualquier hora",
    texto:
      "Precios, horarios, dónde estáis y qué incluye cada servicio. Al momento, también de noche y en festivo. Si te mandan un audio, lo entiende y contesta por escrito.",
    planes: "Todos los planes",
    icono: "chat",
  },
  {
    titulo: "Da, cambia y anula citas",
    texto:
      "Citas, reservas o encargos: mira los huecos de tu agenda, da la cita y la apunta. El día antes se la recuerda al cliente.",
    planes: "Todos los planes",
    icono: "agenda",
  },
  {
    titulo: "Te avisa y te resume el día",
    texto:
      "Una queja, algo que no sabe o un cliente que quiere negociar: te lo pasa con un resumen. Y cada día te cuenta lo que ha hecho.",
    planes: "Todos los planes",
    icono: "campana",
  },
  {
    titulo: "Confirma la asistencia",
    texto:
      "Un segundo recordatorio dos horas antes para que el cliente confirme que viene. Tú decides qué recordatorios se mandan.",
    planes: "Pro y Max",
    icono: "check",
  },
  {
    titulo: "Lista de espera y reseñas",
    texto:
      "Si alguien cancela, ofrece el hueco a tu lista de espera. Después de la cita, pide una reseña en Google.",
    planes: "Pro y Max",
    icono: "estrella",
  },
  {
    titulo: "Te ayuda a vender",
    texto:
      "Manda tus promociones, sigue los presupuestos sin respuesta, vuelve a escribir a quien hace tiempo que no viene y te manda un informe cada mes.",
    planes: "Max",
    icono: "flecha-arriba",
  },
] as const;

// «Con tu mismo número»: las cuatro situaciones posibles
export const CONEXION_HERMES = [
  {
    situacion: "Ya usas WhatsApp Business",
    hacer: "Nada: lo conectamos y sigues usando la app en tu móvil.",
    listo: "El mismo día",
  },
  {
    situacion: "Usas el WhatsApp normal",
    hacer: "Pasar el número a WhatsApp Business y usarlo con normalidad unos días.",
    listo: "De 1 a 4 semanas",
  },
  {
    situacion: "Quieres un número nuevo",
    hacer: "Te lo ponemos nosotros (10 € al mes) y lo usas en WhatsApp Business.",
    listo: "De 1 a 4 semanas",
  },
  {
    situacion: "No necesitas WhatsApp en el móvil",
    hacer: "Lo usas solo desde tu panel. Si el número ya estaba en WhatsApp, se pierden esos chats.",
    listo: "El mismo día",
  },
];

export const CONDICIONES_HERMES = [
  {
    titulo: "Qué cuenta como un mensaje",
    texto:
      "Cada mensaje de tu cliente que contesta Hermes (un audio es un mensaje). No cuentan los que contestas tú, los recordatorios, las peticiones de reseña ni las promociones.",
  },
  {
    titulo: "Si te pasas",
    texto:
      "Hermes sigue contestando. Cada mensaje de más cuesta 5 céntimos y va en la factura del mes siguiente: una conversación de más sale a unos 25 céntimos.",
  },
  {
    titulo: "Puesta en marcha",
    texto: "Gratis si la configuras tú; 149 € si te la dejamos montada. No va incluida en ningún plan.",
  },
  {
    titulo: "Pruébalo 15 días gratis",
    texto:
      "Con tu propio número, si ya usas WhatsApp Business: se conecta el mismo día. Al acabar, eliges plan o lo desconectamos y borramos tus datos.",
  },
  {
    titulo: "¿También usas Instagram?",
    texto:
      "Por 25 € más al mes, Hermes contesta tus mensajes directos: 500 respuestas incluidas y cada una de más, 5 céntimos. Necesitas una cuenta profesional de Instagram.",
  },
  {
    titulo: "Más allá de Max",
    texto: "Si necesitas algo más, hacemos agentes a medida, con presupuesto aparte.",
  },
];

export const PASOS_HERMES = [
  {
    titulo: "Escríbenos",
    texto:
      "Por WhatsApp al 641 42 97 38. Te contestará Hermes, y así ya lo ves trabajando. Te ayudamos a elegir plan.",
  },
  {
    titulo: "Reunión de 30 minutos",
    texto:
      "Conectamos tu número contigo: escaneas un código QR y pones tu tarjeta para Meta. Nos cuentas tus servicios, precios y horarios.",
  },
  {
    titulo: "Hermes empieza a contestar",
    texto:
      "El mismo día si ya usas WhatsApp Business. Desde tu panel ves todas las conversaciones y entras cuando quieras.",
  },
];

export const GARANTIAS_HERMES = [
  {
    titulo: "Sin permanencia",
    texto: "Pagas mes a mes, o el año entero de una vez si lo prefieres. Te das de baja cuando quieras.",
  },
  {
    titulo: "Límite de seguridad",
    texto:
      "Si una misma persona pasa de 50 mensajes en un día, Hermes te avisa y deja de contestarle hasta el día siguiente.",
  },
  {
    titulo: "Tus datos, tuyos",
    texto:
      "Si te das de baja, puedes descargar tus datos durante 30 días. Después borramos todo lo tuyo, también en tu cuenta de Meta. Solo se guardan las facturas, porque lo exige la ley.",
  },
];

export const FAQ_HERMES = [
  {
    p: "¿Hermes funciona con mi número de WhatsApp?",
    r: "Sí. Si ya usas WhatsApp Business, lo conectamos y sigues usando la app en tu móvil: está listo el mismo día. Si usas el WhatsApp normal, hay que pasar el número a WhatsApp Business, y tarda de 1 a 4 semanas. Si tienes activado el agente de IA de Meta en ese número, hay que desactivarlo antes: WhatsApp solo admite uno por número.",
  },
  {
    p: "¿Puedo probarlo antes de pagar?",
    r: "Sí: 15 días gratis con tu propio número, si ya usas WhatsApp Business (se conecta el mismo día). Al acabar, eliges plan o lo desconectamos y borramos tus datos.",
  },
  {
    p: "¿Qué diferencia hay entre un chatbot de WhatsApp y Hermes?",
    r: "Un chatbot de los de siempre funciona con un menú de botones y solo contesta lo que alguien dejó escrito. Hermes es un agente con IA: entiende lo que el cliente escribe con sus palabras, también los audios, da y cambia citas en tu agenda y te pasa lo que no sabe con un resumen.",
  },
  {
    p: "¿Hermes sustituye a la persona que lleva el WhatsApp?",
    r: "No. Contesta lo que se repite, como precios, horarios y citas, y te pasa lo que necesita una persona: una queja, algo que no sabe o un cliente que quiere negociar. Desde tu panel ves todas las conversaciones y puedes entrar en cualquiera cuando quieras.",
  },
  {
    p: "¿Para qué empresas sirve un agente de WhatsApp con IA?",
    r: "Sobre todo para las que reciben muchas preguntas repetidas o trabajan con citas, reservas o encargos: peluquerías, clínicas, restaurantes, talleres, tiendas o empresas de servicios. Si lo tuyo es otra cosa, escríbenos y te decimos si te encaja.",
  },
  {
    p: "¿Qué cuenta como un mensaje?",
    r: "Cada mensaje de tu cliente que contesta Hermes; un audio es un mensaje. No cuentan los que contestas tú, los recordatorios, las peticiones de reseña ni las promociones.",
  },
  {
    p: "¿Qué pasa si me paso de los mensajes de mi plan?",
    r: "Hermes sigue contestando. Cada mensaje de más cuesta 5 céntimos y va en la factura del mes siguiente. Una conversación normal tiene unos 5 mensajes, así que cada conversación de más sale a unos 25 céntimos.",
  },
  {
    p: "¿Qué tengo que pagar a WhatsApp (Meta)?",
    r: "Meta cobra sus mensajes aparte, directamente a tu tarjeta. Las primeras 1.000 respuestas del mes son gratis; a partir de ahí, 0,0166 € cada una. Los recordatorios cuestan 0,0166 € cada uno, las peticiones de reseña entre 0,0166 € y 0,0585 € y las promociones 0,0585 € por persona. Por ejemplo, una peluquería con 150 citas al mes y un recordatorio por cita paga unos 2,50 € a Meta.",
  },
  {
    p: "¿Contesta también en Instagram?",
    r: "Sí, como extra: por 25 € más al mes contesta los mensajes directos de Instagram, con 500 respuestas incluidas; cada una de más, 5 céntimos. Necesitas una cuenta profesional de Instagram. Meta no cobra estas respuestas.",
  },
  {
    p: "¿Hay permanencia?",
    r: "No. Si te das de baja, puedes descargar tus datos durante 30 días y después borramos todo lo tuyo, también en tu cuenta de Meta. Solo se guardan las facturas, porque lo exige la ley.",
  },
  {
    p: "¿Cuánto cuesta ponerlo en marcha?",
    r: "Nada si lo configuras tú. Si prefieres que te lo dejemos montado, son 149 €.",
  },
];
