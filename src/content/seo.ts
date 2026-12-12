// Posicionamiento SEO. Planes y precios del PDF «ScilaAI · Planes de
// posicionamiento SEO»; condiciones que dio la empresa el 11-12-2026. Lo que
// incluye cada plan está copiado tal cual del PDF.

export type PlanSeo = {
  id: "essential" | "local" | "business" | "advanced";
  nombre: string;
  corto: string;
  precio: number;
  lema: string;
  idealPara: string;
  cifras: { valor: string; etiqueta: string }[];
  incluye: string[];
  destacado?: boolean;
};

export const PLANES_SEO: PlanSeo[] = [
  {
    id: "essential",
    nombre: "SEO Essential",
    corto: "Essential",
    precio: 79,
    lema: "Tu web vigilada, sin errores y con un informe cada mes.",
    idealPara: "Negocios que ya tienen web y quieren tenerla revisada cada mes sin preocuparse.",
    cifras: [
      { valor: "5", etiqueta: "palabras clave" },
      { valor: "3", etiqueta: "páginas al mes" },
    ],
    incluye: [
      "Revisión SEO básica de la web",
      "Comprobación de indexación en Google",
      "Seguimiento de hasta 5 palabras clave",
      "Optimización de títulos SEO y metadescripciones de hasta 3 páginas al mes",
      "Revisión de errores básicos de SEO",
      "Comprobación de enlaces rotos",
      "Monitorización de Google Search Console",
      "Informe mensual automatizado",
      "Recomendaciones básicas de mejora",
    ],
  },
  {
    id: "local",
    nombre: "SEO Local",
    corto: "Local",
    precio: 249,
    lema: "Que te encuentren en tu zona y en Google Maps.",
    idealPara: "Una peluquería, clínica dental, restaurante, taller mecánico o empresa de reformas.",
    destacado: true,
    cifras: [
      { valor: "15", etiqueta: "búsquedas locales" },
      { valor: "5", etiqueta: "páginas" },
    ],
    incluye: [
      "Auditoría SEO inicial de la web",
      "Configuración y optimización de Google Business Profile",
      "Investigación de hasta 15 palabras clave locales",
      "Optimización de títulos y descripciones SEO",
      "Optimización de hasta 5 páginas de la web",
      "Optimización de presencia en Google Maps",
      "Revisión de directorios y datos del negocio",
      "Recomendaciones para conseguir reseñas",
      "Seguimiento de posicionamiento local",
      "Informe mensual de resultados",
    ],
  },
  {
    id: "business",
    nombre: "SEO Business",
    corto: "Business",
    precio: 449,
    lema: "Más búsquedas, más páginas y contenido nuevo cada mes.",
    idealPara:
      "Una empresa de servicios, una tienda online pequeña, una inmobiliaria o una empresa que trabaja en varias localidades.",
    cifras: [
      { valor: "40", etiqueta: "palabras clave" },
      { valor: "15", etiqueta: "páginas" },
      { valor: "2", etiqueta: "artículos al mes" },
    ],
    incluye: [
      "Todo lo incluido en SEO Local",
      "Auditoría SEO técnica más completa",
      "Investigación de hasta 40 palabras clave",
      "Optimización de hasta 15 páginas",
      "Optimización de encabezados, textos y enlaces internos",
      "Investigación de competencia",
      "Planificación de contenidos SEO",
      "Creación de 2 artículos optimizados al mes",
      "Seguimiento de Google Search Console",
      "Detección de errores técnicos e indexación",
      "Análisis de oportunidades de posicionamiento",
      "Informe mensual con evolución y recomendaciones",
    ],
  },
  {
    id: "advanced",
    nombre: "SEO Advanced + GEO",
    corto: "Advanced + GEO",
    precio: 699,
    lema: "Google, y también ChatGPT, Gemini y los demás asistentes.",
    idealPara:
      "Empresas consolidadas, ecommerce, negocios con competencia elevada o compañías que quieren expandir su presencia digital.",
    cifras: [
      { valor: "80", etiqueta: "palabras clave" },
      { valor: "30", etiqueta: "páginas" },
      { valor: "4", etiqueta: "artículos al mes" },
    ],
    incluye: [
      "Todo lo incluido en SEO Business",
      "Auditoría SEO técnica avanzada",
      "Investigación de hasta 80 palabras clave",
      "Optimización de hasta 30 páginas",
      "Creación de 4 artículos optimizados al mes",
      "Estrategia avanzada de contenidos",
      "Análisis de competidores y oportunidades",
      "Optimización de datos estructurados (Schema)",
      "Optimización para búsquedas conversacionales",
      "Estrategia GEO para mejorar la visibilidad en ChatGPT, Gemini y otros asistentes",
      "Análisis de menciones y presencia de marca en IA",
      "Optimización de autoridad y estrategia de backlinks",
      "Monitorización avanzada",
      "Informe mensual detallado y reunión de seguimiento",
    ],
  },
];

// Pack SEO + Hermes: descuento sobre las cuotas de los dos al pagar 12 meses
// por adelantado. Para cambiarlo, solo este número.
export const DESCUENTO_PACK_HERMES = 10;

// «¿Qué plan es para ti?»
export const ELIGE_PLAN_SEO = [
  {
    titulo: "Tengo web y quiero tenerla vigilada",
    texto: "Que no tenga errores, que Google la vea bien y saber cada mes cómo va.",
    plan: "essential",
  },
  {
    titulo: "Mis clientes son de mi zona",
    texto: "Peluquería, clínica dental, restaurante, taller mecánico, empresa de reformas…",
    plan: "local",
  },
  {
    titulo: "Trabajo en varios pueblos o vendo por internet",
    texto: "Empresa de servicios, tienda online pequeña, inmobiliaria…",
    plan: "business",
  },
  {
    titulo: "Tengo mucha competencia o quiero crecer",
    texto: "Empresa consolidada, ecommerce, o quieres llegar a más sitios.",
    plan: "advanced",
  },
] as const;

// Tabla comparativa: true = incluido, false = no, texto = detalle
export const COMPARATIVA_SEO: { fila: string; valores: (string | boolean)[] }[] = [
  { fila: "Palabras clave", valores: ["5 en seguimiento", "15 locales", "40", "80"] },
  { fila: "Páginas optimizadas", valores: ["3 al mes (títulos y descripciones)", "5", "15", "30"] },
  { fila: "Revisión de la web", valores: ["Revisión básica", "Auditoría inicial", "Auditoría técnica más completa", "Auditoría técnica avanzada"] },
  { fila: "Ficha de Google y Google Maps", valores: [false, true, true, true] },
  { fila: "Directorios, datos del negocio y reseñas", valores: [false, true, true, true] },
  { fila: "Encabezados, textos y enlaces internos", valores: [false, false, true, true] },
  { fila: "Estudio de la competencia", valores: [false, false, true, true] },
  { fila: "Artículos optimizados al mes", valores: [false, false, "2", "4"] },
  { fila: "Datos estructurados (Schema)", valores: [false, false, false, true] },
  { fila: "Visibilidad en ChatGPT, Gemini y otros (GEO)", valores: [false, false, false, true] },
  { fila: "Autoridad y backlinks", valores: [false, false, false, true] },
  { fila: "Informe mensual", valores: ["Automatizado", "De resultados", "Con evolución y recomendaciones", "Detallado y reunión de seguimiento"] },
];

export const DONDE_SEO = [
  {
    titulo: "Google: los resultados de siempre",
    texto:
      "Los enlaces que salen al buscar. Se gana sitio con una web ordenada, sin errores y con textos que responden a lo que la gente escribe.",
    plan: "En los cuatro planes",
  },
  {
    titulo: "Google Maps: tu ficha",
    texto:
      "Tu ficha con horario, teléfono, fotos y reseñas. Es lo primero que ve quien busca algo cerca, y desde ahí te llama o te pide cómo llegar.",
    plan: "Desde SEO Local",
  },
  {
    titulo: "Asistentes de IA: el GEO",
    texto:
      "ChatGPT, Gemini y los resúmenes con IA de Google responden con nombres de negocios. El GEO es el trabajo para que el tuyo sea uno de ellos.",
    plan: "En SEO Advanced + GEO",
  },
];

export const PROBLEMAS_SEO = [
  {
    titulo: "En el mapa caben pocos",
    texto:
      "Cuando alguien busca algo cerca, Google enseña un mapa con unos pocos negocios. Para estar ahí hace falta una ficha completa, al día y con reseñas.",
  },
  {
    titulo: "Tu web está, pero Google no la entiende",
    texto:
      "Páginas sin guardar en Google, títulos repetidos, enlaces rotos, textos que no dicen qué haces ni dónde. Desde fuera parece que todo va bien.",
  },
  {
    titulo: "Ahora también se le pregunta a la IA",
    texto:
      "Cada vez más gente pide a ChatGPT o a Gemini que le recomiende un sitio. Si no saben nada de tu negocio, recomiendan a otro.",
  },
];

export const GEO_PASOS = [
  {
    titulo: "Datos estructurados",
    texto: "Le explicamos a Google y a la IA, en su idioma, qué haces, dónde, a qué hora abres y qué opinan tus clientes.",
  },
  {
    titulo: "Contenido para preguntas reales",
    texto: "Textos que responden a lo que la gente pregunta hablando, no solo a dos palabras sueltas.",
  },
  {
    titulo: "Tu marca, vigilada",
    texto: "Revisamos qué dicen de tu negocio los asistentes de IA y en qué webs se te menciona.",
  },
  {
    titulo: "Autoridad",
    texto: "Enlaces y menciones desde otras webs, que es en lo que se fijan Google y los asistentes para fiarse de ti.",
  },
];

export const PASOS_SEO = [
  {
    titulo: "Nos mandas tu web",
    texto: "Por WhatsApp, por teléfono o por correo. En 48 horas laborables tienes tu revisión gratis y te decimos qué plan encaja.",
  },
  {
    titulo: "Vemos cómo está",
    texto: "Revisión o auditoría inicial, según el plan: qué ve Google, qué errores hay, qué buscan tus clientes y cómo está tu ficha.",
  },
  {
    titulo: "Trabajamos cada mes",
    texto: "Mejoramos páginas, ficha y contenidos según tu plan. Tú sigues con tu negocio.",
  },
  {
    titulo: "Te enseñamos cómo vas",
    texto: "Cada mes, un informe con lo que hemos hecho, cómo te mueves en Google y qué recomendamos después.",
  },
];

export const CLARO_SEO = [
  {
    titulo: "Nadie puede garantizarte el número 1",
    texto:
      "Ni nosotros ni nadie: el propio Google lo avisa en sus guías. Lo que sí hacemos es el trabajo de tu plan, todos los meses, y te lo enseñamos en el informe.",
  },
  {
    titulo: "El SEO va por meses",
    texto:
      "Google habla de entre cuatro meses y un año para notar el efecto de las mejoras. Los arreglos técnicos y la ficha de Google suelen notarse antes.",
  },
  {
    titulo: "Lo ves todo, y sin permanencia",
    texto: "Cada mes sabes qué se ha tocado y cómo se mueven tus palabras clave. Como no hay permanencia, sigues porque quieres.",
  },
];

// Palabras que se explican en una ventanita al tocarlas
export const GLOSARIO_SEO: Record<string, string> = {
  indexación:
    "Google tiene que guardar cada página de tu web en su índice para poder enseñarla. Una página sin indexar no sale en ninguna búsqueda.",
  "palabras clave":
    "Lo que la gente escribe en Google para encontrar lo que vendes: «dentista en Lorca», «reforma de baño precio», «taller abierto sábado».",
  "títulos SEO y metadescripciones":
    "El título en azul y las dos líneas de texto que salen en Google. Es tu escaparate en la lista de resultados.",
  "Google Search Console":
    "La herramienta gratuita de Google que dice con qué búsquedas te encuentran y qué problemas ve en tu web.",
  "Google Business Profile":
    "Tu ficha de Google (antes Google My Business): la que sale en Maps con horario, teléfono, fotos y reseñas.",
  "enlaces rotos":
    "Enlaces que llevan a una página que ya no existe (el famoso error 404). Molestan al visitante y le quitan puntos a tu web.",
  directorios:
    "Webs y guías donde aparece tu negocio. El nombre, la dirección y el teléfono tienen que coincidir en todas para que Google se fíe.",
  "enlaces internos": "Los enlaces de unas páginas de tu web a otras. Ayudan a Google a entender qué es lo más importante.",
  "datos estructurados (Schema)":
    "Código que el visitante no ve y que le dice a Google y a la IA qué es cada cosa: tu horario, tus servicios, tus precios, tus opiniones.",
  "búsquedas conversacionales":
    "Preguntas enteras, como las que se hacen por voz o a un chat: «¿dónde me arreglan hoy el aire del coche en Lorca?».",
  GEO: "Optimización para motores de IA generativa: que ChatGPT, Gemini y los demás asistentes conozcan tu negocio y lo nombren.",
  backlinks:
    "Enlaces desde otras webs hacia la tuya. Para Google cuentan como recomendaciones: cuanto más serias las webs, más pesan.",
};

export const FAQ_SEO = [
  {
    p: "¿En cuánto tiempo se notan los resultados?",
    r: "Depende de cómo esté tu web y de cuánta competencia tengas. Google habla de entre cuatro meses y un año para notar el efecto de las mejoras. Los arreglos técnicos y la puesta a punto de tu ficha de Google suelen notarse antes. Cada mes te enseñamos en el informe cómo vas.",
  },
  {
    p: "¿Me garantizáis salir el primero en Google?",
    r: "No, y desconfía de quien te lo garantice: el propio Google avisa de que nadie puede asegurar el primer puesto. Lo que sí te aseguramos es que el trabajo de tu plan se hace cada mes y lo ves en el informe.",
  },
  { p: "¿Hay permanencia?", r: "No. Pagas mes a mes y puedes darte de baja cuando quieras." },
  {
    p: "¿Qué incluye la revisión gratis?",
    r: "Nos mandas la dirección de tu web y en 48 horas laborables te decimos los 5 fallos que más te están frenando en Google, explicados para que se entiendan. No te compromete a nada; si quieres, te decimos qué plan los soluciona.",
  },
  {
    p: "¿Qué diferencia hay entre SEO Local y SEO Business?",
    r: "SEO Local se centra en tu zona: tu ficha de Google, Google Maps, hasta 15 búsquedas locales y 5 páginas de tu web. SEO Business incluye todo eso y lo amplía: hasta 40 palabras clave, 15 páginas, estudio de la competencia y 2 artículos nuevos al mes. Si atiendes en un solo sitio, normalmente basta con Local; si trabajas en varias localidades o vendes por internet, Business.",
  },
  {
    p: "¿Qué es el GEO y en qué plan está?",
    r: "Es el trabajo para que los asistentes de inteligencia artificial, como ChatGPT o Gemini, conozcan tu negocio y lo nombren cuando alguien les pide una recomendación. Está en el plan SEO Advanced + GEO.",
  },
  {
    p: "¿Necesito tener web?",
    r: "Para estos planes, sí: casi todo el trabajo se hace sobre tu web. Si no tienes o se te ha quedado antigua, en Scila también hacemos webs. Pregúntanos y lo vemos.",
  },
  {
    p: "¿Quién escribe los artículos?",
    r: "Nosotros. En SEO Business creamos 2 artículos optimizados al mes y en SEO Advanced + GEO, 4. Los planificamos según lo que buscan tus clientes.",
  },
  {
    p: "¿Qué necesitáis de mí para empezar?",
    r: "La dirección de tu web y, si los tienes, acceso a Google Search Console y a tu ficha de Google. Si no los tienes, los configuramos contigo.",
  },
  {
    p: "¿Qué recibo cada mes?",
    r: "Un informe con lo que se ha hecho y cómo vas. En SEO Essential es automatizado; en SEO Local, de resultados; en SEO Business, con la evolución y recomendaciones; y en SEO Advanced + GEO, detallado y con una reunión de seguimiento.",
  },
  {
    p: "¿Hay descuento si pago el año?",
    r: "Sí, si contratas un plan SEO junto con Hermes, nuestro agente de WhatsApp, y pagas los 12 meses por adelantado: tienes un 10 % de descuento en las cuotas de los dos. La puesta en marcha de Hermes va aparte.",
  },
  {
    p: "¿Trabajáis solo con negocios de Lorca?",
    r: "No. Estamos en Lorca (Murcia), pero el SEO se trabaja a distancia, así que da igual dónde esté tu negocio.",
  },
  { p: "¿Los precios llevan IVA?", r: "No. Los precios son al mes y sin IVA." },
];
