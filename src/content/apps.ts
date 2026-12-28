// Desarrollo de apps (/desarrollo-de-apps). Lo que dio la empresa el
// 14-12-2026: hacemos los cuatro tipos (apps para el móvil en App Store y
// Google Play, apps web instalables, programas a medida y apps con IA), sin
// precio ni plazo publicados (cada app se presupuesta) y las demos de la web
// como ejemplos de apps hechas por nosotros. Lo que incluye y los pasos los
// propuso Claude: si la empresa cambia algo, se cambia aquí.

// Sectores de la maqueta de la cabecera: la app del visitante en un móvil.
// Todo es de ejemplo. {h} es el hueco que elige el visitante.
export const SECTORES_APP = {
  rest: {
    l: "Restaurante",
    saludo: "¿Mesa para esta noche?",
    sub: "Reserva en dos toques y suma puntos en cada visita.",
    tarjetas: [
      ["Menú del día", "Arroz de verduras y postre casero"],
      ["Este finde", "Paella por encargo"],
    ],
    accion: "Reservar",
    pregunta: "Mesa para 2, hoy. ¿A qué hora?",
    huecos: ["20:30", "21:00", "21:30", "22:00"],
    sello: "RESERVADO",
    hecho: "Mesa para 2, hoy a las {h}",
    aviso: "Mesa para 2 · {h}",
    panel: ["Mesa para 4 · 21:00", "Mesa para 6 · 22:00"],
    tercera: "Puntos",
    tarjeta: "Te faltan 2 visitas para el postre gratis",
  },
  clinica: {
    l: "Clínica",
    saludo: "Tu revisión, sin llamar",
    sub: "Pide cita, cámbiala y recibe el recordatorio aquí.",
    tarjetas: [
      ["Tu próxima revisión", "En marzo"],
      ["Consejo del mes", "Cómo cuidar tus encías"],
    ],
    accion: "Pedir cita",
    pregunta: "Revisión. Elige día y hora:",
    huecos: ["Lun 10:00", "Lun 12:30", "Mar 17:00", "Mié 9:30"],
    sello: "CITA DADA",
    hecho: "Revisión el {h}",
    aviso: "Revisión · {h}",
    panel: ["Limpieza · Lun 9:00", "Ortodoncia · Lun 11:00"],
    tercera: "Mis citas",
    tarjeta: "Te avisamos un día antes de cada cita",
  },
  gym: {
    l: "Gimnasio",
    saludo: "Tu plaza, antes de que se llene",
    sub: "Reserva tus clases y mira las plazas libres al momento.",
    tarjetas: [
      ["Hoy", "6 clases con plazas libres"],
      ["Nuevo", "Pilates los sábados"],
    ],
    accion: "Clases",
    pregunta: "Hoy. Elige tu clase:",
    huecos: ["Spinning 19:00", "Pilates 20:00", "Cross 20:30", "Yoga 21:00"],
    sello: "PLAZA TUYA",
    hecho: "Plaza en {h}",
    aviso: "Plaza reservada · {h}",
    panel: ["Spinning 19:00 · 18/20", "Pilates 20:00 · 9/12"],
    tercera: "Mi plan",
    tarjeta: "Llevas 9 clases este mes",
  },
  taller: {
    l: "Taller",
    saludo: "Tu coche, a punto",
    sub: "Pide cita y te avisamos cuando esté listo para recoger.",
    tarjetas: [
      ["Tu coche", "Pre-ITV recomendada en marzo"],
      ["Este mes", "Revisión de frenos"],
    ],
    accion: "Pedir cita",
    pregunta: "Cambio de aceite. ¿Cuándo lo traes?",
    huecos: ["Mañana 8:30", "Mañana 12:00", "Jue 9:00", "Vie 16:00"],
    sello: "CITA DADA",
    hecho: "Cambio de aceite, {h}",
    aviso: "Cambio de aceite · {h}",
    panel: ["Neumáticos · Mañana 9:30", "Pre-ITV · Jue 11:00"],
    tercera: "Mi coche",
    tarjeta: "Tu coche está listo: puedes pasar a por él",
  },
  tienda: {
    l: "Tienda",
    saludo: "Lo nuevo, antes que nadie",
    sub: "Aparta tu talla y recógela en tienda cuando quieras.",
    tarjetas: [
      ["Novedades", "Abrigos de invierno"],
      ["Solo en la app", "Envío gratis este finde"],
    ],
    accion: "Apartar",
    pregunta: "Abrigo de paño. ¿Qué talla?",
    huecos: ["Talla S", "Talla M", "Talla L", "Talla XL"],
    sello: "APARTADO",
    hecho: "Abrigo de paño, {h}, para recoger hoy",
    aviso: "Apartado · Abrigo, {h}",
    panel: ["Apartado · Vaquero, 40", "Pedido · Bufanda gris"],
    tercera: "Puntos",
    tarjeta: "Tienes 120 puntos: 6 € para tu próxima compra",
  },
  equipo: {
    l: "Tu equipo",
    saludo: "Hola, Laura. Hoy entras a las 8:00",
    sub: "Ficha, mira tus turnos y pide días desde el móvil.",
    tarjetas: [
      ["Esta semana", "De lunes a viernes, de 8:00 a 15:00"],
      ["Vacaciones", "Te quedan 12 días"],
    ],
    accion: "Fichar",
    pregunta: "¿Qué quieres fichar?",
    huecos: ["Entrada 7:58", "Pausa 11:00", "Vuelta 11:20", "Salida 15:02"],
    sello: "FICHADO",
    hecho: "{h}, en el centro de Lorca",
    aviso: "Laura · {h}",
    panel: ["Pedro · Entrada 7:55", "Marta · Entrada 8:01"],
    tercera: "Turnos",
    tarjeta: "Tu cuadrante de la semana que viene ya está",
  },
} as const;

export type SectorApp = keyof typeof SECTORES_APP;

// Los cuatro tipos de app que hacemos
export const TIPOS_APP = [
  {
    titulo: "Apps para el móvil",
    texto: "Con tu nombre y tu icono en App Store y Google Play. Tus clientes reservan, piden, suman puntos y reciben tus avisos.",
    nota: "Para iPhone y Android",
    icono: "app",
  },
  {
    titulo: "Apps web instalables",
    texto: "Se abren con un enlace o un QR y se instalan en el móvil sin pasar por la tienda. Un solo enlace sirve para todos.",
    nota: "Como la carta QR de nuestro restaurante",
    icono: "chispa",
  },
  {
    titulo: "Programas a medida",
    texto: "Para el día a día de tu empresa: clientes, pedidos, fichajes, almacén o lo que hoy llevas en papel y en Excel.",
    nota: "En el ordenador, la tablet y el móvil",
    icono: "tabla",
  },
  {
    titulo: "Con inteligencia artificial",
    texto: "Un asistente que contesta con tus datos, documentos que se leen solos y avisos cuando algo se sale de lo normal.",
    nota: "En cualquiera de las tres",
    icono: "chat",
  },
];

// ¿App de tienda o app web? Sin cifras de Apple ni de Google: cambian.
export const COMPARA_APP = {
  columnas: ["App de tienda", "App web instalable"],
  filas: [
    { t: "Dónde se consigue", a: "En App Store y Google Play", b: "Con un enlace o un QR, sin tienda" },
    { t: "Icono en el móvil", a: "Sí", b: "Sí, al instalarla desde el navegador" },
    { t: "Avisos en el móvil", a: "Sí", b: "Sí (en iPhone, una vez instalada)" },
    { t: "Cambios y mejoras", a: "Pasan la revisión de Apple y Google", b: "Al momento, sin revisión" },
    { t: "Cuotas de las tiendas", a: "Apple cobra una cuota anual y Google, un alta única", b: "No hay" },
    { t: "Va bien para", a: "Clientes que vuelven a menudo y te buscan en la tienda", b: "Empezar rápido: carta QR, portal de clientes o de empleados" },
  ],
};

// Cómo se ve cada demo como app (las demos están en src/content/demos.ts)
export const DEMOS_COMO_APP: Record<string, string[]> = {
  "ia-para-restaurantes": ["App web", "Con IA"],
  cocinas: ["Programa a medida", "Con IA"],
  "fichaje-y-nominas": ["Programa a medida", "Con IA"],
  "edificio-de-agentes": ["Panel", "Con IA"],
  "control-de-palets": ["Programa a medida", "Con IA"],
  "partes-de-trabajo": ["Programa a medida", "Con IA"],
  "analista-de-negocio": ["Panel", "Con IA"],
};

export const INCLUYE_APP = [
  "Diseño a medida con tu nombre, tu logo y tus colores.",
  "Para el móvil, la tablet o el ordenador, según lo que necesites.",
  "Un panel para que tú lo veas todo: reservas, pedidos, clientes o fichajes, según tu app.",
  "Conectada con lo que ya usas: WhatsApp, tu agenda, tus hojas de cálculo… Lo miramos contigo.",
  "Inteligencia artificial dentro, si le sirve a tu negocio.",
  "La subimos a App Store y Google Play por ti, si es una app de tienda.",
];

export const PASOS_APP = [
  { titulo: "Nos cuentas tu idea", texto: "Por WhatsApp, por teléfono o en tu negocio: para quién es la app y qué tiene que resolver." },
  { titulo: "Te decimos qué app te conviene", texto: "De tienda, web o programa a medida, con o sin IA. Y te pasamos presupuesto." },
  { titulo: "La hacemos contigo", texto: "Te enseñamos las pantallas antes de terminarla y la ajustamos a cómo trabajáis." },
  { titulo: "La publicamos", texto: "En App Store y Google Play, con tu enlace o en vuestros ordenadores. Y te enseñamos a usarla." },
];

export const FAQ_APP = [
  {
    p: "¿Cuánto cuesta hacer una app?",
    r: "Depende de la app: cuántas pantallas tiene, si va a App Store y Google Play, si lleva inteligencia artificial y qué conectamos. Cuéntanos tu idea y te pasamos presupuesto.",
  },
  { p: "¿Cuánto tardáis en hacerla?", r: "Depende del tamaño de la app. Te damos el plazo junto con el presupuesto, cuando sabemos qué tiene que hacer." },
  {
    p: "¿Qué me conviene más, una app de tienda o una app web?",
    r: "Si tus clientes vuelven a menudo y la van a buscar en App Store o Google Play, una app de tienda. Si quieres empezar rápido o que se abra con un QR, una app web instalable: también tiene icono y avisos. Si no lo tienes claro, te lo decimos al ver tu idea.",
  },
  {
    p: "¿Saldrá mi app en App Store y Google Play?",
    r: "Sí, si es una app de tienda: la preparamos y la enviamos nosotros. Apple y Google revisan cada app antes de publicarla y cobran su propia cuota de desarrollador.",
  },
  {
    p: "¿Puede llevar inteligencia artificial?",
    r: "Sí. Un asistente que contesta con los datos de tu negocio, documentos que se leen solos, avisos cuando algo se sale de lo normal… La misma IA que usamos en nuestros agentes.",
  },
  {
    p: "¿Se puede conectar con lo que ya uso?",
    r: "Casi siempre: WhatsApp, tu agenda, tus hojas de cálculo o tu programa de gestión, si permite conectarse. Lo miramos contigo antes de pasarte el presupuesto.",
  },
  { p: "Ya tengo una app, ¿me la mejoráis?", r: "Sí. La miramos, te decimos qué conviene mejorar o si sale mejor rehacerla, y te pasamos presupuesto." },
  {
    p: "¿Tenéis ejemplos de apps?",
    r: "Sí: en esta página tienes seis apps hechas por nosotros para tocar, un restaurante con carta QR, un estudio de cocinas con IA, un programa de fichajes y nóminas, un control de palés para transporte, partes de trabajo por WhatsApp para empresas de servicios y un edificio de agentes. Los negocios son inventados.",
  },
  { p: "¿Trabajáis con negocios de fuera de Lorca?", r: "Sí. Estamos en Lorca (Murcia), pero trabajamos a distancia con negocios de toda España." },
];
