// Gestión de redes sociales. Todo sale del PDF «ScilaAI · Planes de gestión
// de redes sociales» (11-12-2026). Permanencia de 3 meses (a diferencia de
// SEO y Hermes, que no tienen).

export type PlanRedes = {
  id: "inicio" | "esencial" | "local" | "business" | "premium";
  nombre: string;
  precio: number;
  resumen: string;
  piezas: string;
  para: string;
  idealPara: string;
  alEmpezar: string;
  base?: string;
  incluye: string[];
  noIncluye?: string;
  etiqueta?: string;
};

export const PLANES_REDES: PlanRedes[] = [
  {
    id: "inicio",
    nombre: "Inicio",
    precio: 79,
    resumen: "12 publicaciones y 12 stories al mes",
    piezas: "24 piezas al mes (publicaciones y stories): unos 3,29 € cada una.",
    para: "Para autónomos y negocios pequeños que quieren tener las redes activas por poco dinero.",
    idealPara: "Autónomos, negocios que acaban de abrir y quien hoy no publica nada.",
    alEmpezar: "Revisamos tus perfiles y preparamos plantillas de diseño con tus colores y tu logo.",
    incluye: [
      "Instagram y Facebook, con la misma publicación en las dos.",
      "12 publicaciones al mes (3 por semana) y 12 stories, con plantillas de tu marca y hechas con tus fotos o con imágenes de recurso.",
      "Textos, hashtags y programación en el mejor horario.",
      "Resumen mensual de resultados.",
    ],
    noIncluye: "No incluye reels ni respuesta a comentarios y mensajes. Puedes pasarte al plan Esencial cuando quieras.",
  },
  {
    id: "esencial",
    nombre: "Esencial",
    precio: 149,
    resumen: "30 publicaciones y 30 stories al mes",
    piezas: "60 piezas al mes (publicaciones y stories): unos 2,48 € cada una.",
    para: "Para negocios con las redes paradas que quieren una presencia cuidada y constante, sin complicarse.",
    idealPara: "Comercios pequeños, profesionales autónomos y negocios que empiezan.",
    alEmpezar:
      "Revisamos tus perfiles, optimizamos la biografía y los enlaces, y preparamos plantillas con tus colores y tu logo.",
    incluye: [
      "Instagram y Facebook.",
      "30 publicaciones al mes (1 al día): imágenes o carruseles con tu imagen de marca.",
      "30 stories al mes (1 al día).",
      "Textos, hashtags y programación en el mejor horario.",
      "Respuesta a comentarios de lunes a viernes.",
      "Informe mensual de una página: alcance, seguidores e interacción.",
    ],
  },
  {
    id: "local",
    nombre: "Local",
    precio: 249,
    resumen: "40 publicaciones (4 reels), 60 stories y perfil de Google",
    piezas: "108 piezas al mes (publicaciones, stories y publicaciones en Google): unos 2,31 € cada una.",
    para: "Para negocios de cara al público que quieren que la gente de la zona los encuentre y los elija. Es el plan que recomendamos a la mayoría.",
    idealPara: "Restaurantes, cafeterías, peluquerías, centros de estética, clínicas, talleres y tiendas.",
    alEmpezar: "Lo mismo que en el Esencial, más la puesta a punto de tu perfil de Google.",
    base: "Todo lo del Esencial, más:",
    etiqueta: "Recomendado",
    incluye: [
      "Perfil de empresa de Google: 8 publicaciones al mes y respuesta a las reseñas.",
      "40 publicaciones al mes, 4 de ellas reels editados con los vídeos que nos mandes.",
      "60 stories al mes (2 al día).",
      "Respuesta a comentarios y mensajes privados de lunes a viernes.",
      "Guía de grabación cada mes: te decimos qué grabar con el móvil y nosotros lo editamos.",
      "Contenido de temporada: fiestas, Semana Santa, ferias y fechas locales.",
    ],
  },
  {
    id: "business",
    nombre: "Business",
    precio: 449,
    resumen: "50 publicaciones (8 reels), anuncios y una red más",
    piezas: "118 piezas al mes, unos 3,81 € cada una, y además anuncios y reunión mensual.",
    para: "Para empresas que quieren crecer en redes y convertir seguidores en clientes, con vídeo y publicidad.",
    idealPara:
      "Empresas de servicios, concesionarios, inmobiliarias, tiendas con venta online y negocios con varias sedes.",
    alEmpezar: "Lo mismo que en el Local, más un estudio de 3 competidores y la configuración de tu cuenta de anuncios.",
    base: "Todo lo del Local, más:",
    incluye: [
      "Una tercera red: TikTok o LinkedIn, según tu público.",
      "50 publicaciones al mes, 8 de ellas reels o TikToks.",
      "60 stories al mes (2 al día).",
      "Mejora de tus fotos con IA: luz, fondo y encuadre para que parezcan hechas en estudio.",
      "Respuesta a comentarios y mensajes de lunes a sábado.",
      "Gestión de anuncios en Instagram y Facebook con hasta 300 € de inversión al mes. La inversión la pagas tú directamente a la plataforma.",
      "Informe mensual y reunión de 30 minutos para revisar resultados y planificar el mes siguiente.",
    ],
  },
  {
    id: "premium",
    nombre: "Premium IA",
    precio: 699,
    resumen: "Agente de IA 24 h, 60 publicaciones y 4 redes",
    piezas: "158 piezas al mes, unos 4,42 € cada una, y además el agente de IA 24 horas y anuncios.",
    para: "Para negocios que reciben muchos mensajes y no quieren perder ni uno: un agente de IA contesta por ti a cualquier hora.",
    idealPara:
      "Restaurantes con reservas, clínicas, academias, gimnasios, alojamientos y negocios con muchas consultas.",
    alEmpezar:
      "Lo mismo que en el Business, más la configuración del agente y su entrenamiento con la información de tu negocio.",
    base: "Todo lo del Business, más:",
    etiqueta: "Con agente de IA",
    incluye: [
      "Agente de IA en los mensajes privados de Instagram y Facebook, activo las 24 horas: responde dudas, toma datos o reservas y pasa a una persona lo que no sabe resolver. Siempre se presenta como asistente automático.",
      "Cuatro redes: Instagram, Facebook, TikTok y LinkedIn, además del perfil de Google.",
      "60 publicaciones al mes (2 al día), 12 de ellas reels o TikToks, y 90 stories (3 al día).",
      "Guía de grabación cada semana y una videollamada al mes para preparar el contenido juntos.",
      "Gestión de anuncios con hasta 1.000 € de inversión al mes.",
      "Informe y reunión mensual, y una sesión de estrategia cada trimestre.",
    ],
  },
];

export const ELIGE_PLAN_REDES = [
  { titulo: "Acabo de empezar o hoy no publico nada", texto: "Autónomos y negocios que acaban de abrir.", plan: "inicio" },
  { titulo: "Tengo las redes paradas y quiero constancia", texto: "Comercios pequeños y profesionales autónomos.", plan: "esencial" },
  { titulo: "Atiendo al público en mi zona", texto: "Restaurante, cafetería, peluquería, estética, clínica, taller o tienda.", plan: "local" },
  { titulo: "Quiero vender más con vídeo y anuncios", texto: "Servicios, concesionario, inmobiliaria, tienda online o varias sedes.", plan: "business" },
  { titulo: "Recibo muchos mensajes y no quiero perder ninguno", texto: "Reservas, clínica, academia, gimnasio, alojamiento…", plan: "premium" },
] as const;

export const COMPARATIVA_REDES: { fila: string; valores: (string | boolean)[] }[] = [
  {
    fila: "Redes gestionadas",
    valores: [
      "Instagram y Facebook (misma publicación)",
      "Instagram y Facebook",
      "Instagram, Facebook y perfil de Google",
      "Instagram, Facebook, TikTok o LinkedIn y perfil de Google",
      "Instagram, Facebook, TikTok, LinkedIn y perfil de Google",
    ],
  },
  { fila: "Publicaciones al mes", valores: ["12 (3 por semana)", "30 (1 al día)", "40", "50", "60 (2 al día)"] },
  { fila: "De ellas, reels o vídeos", valores: [false, false, "4", "8", "12"] },
  { fila: "Stories al mes", valores: ["12", "30 (1 al día)", "60 (2 al día)", "60 (2 al día)", "90 (3 al día)"] },
  {
    fila: "Comentarios y mensajes",
    valores: [
      false,
      "Comentarios, de lunes a viernes",
      "Comentarios y mensajes, de lunes a viernes",
      "Comentarios y mensajes, de lunes a sábado",
      "Agente de IA 24 h + equipo de lunes a sábado",
    ],
  },
  {
    fila: "Fotos y vídeo",
    valores: [
      "Tus fotos o imágenes de recurso",
      "Tus fotos o imágenes de recurso",
      "Guía de grabación mensual y edición",
      "Guía mensual, edición y mejora de fotos con IA",
      "Guía semanal, edición, mejora con IA y videollamada mensual",
    ],
  },
  { fila: "Gestión de anuncios", valores: [false, false, false, "Hasta 300 € de inversión al mes", "Hasta 1.000 € de inversión al mes"] },
  { fila: "Seguimiento", valores: ["Resumen mensual", "Informe mensual", "Informe mensual", "Informe y reunión mensual", "Informe, reunión mensual y estrategia trimestral"] },
];

export const EXTRAS_REDES = [
  { titulo: "Publicación extra (imagen o carrusel)", precio: "5 €" },
  { titulo: "Reel o TikTok extra", precio: "40 €" },
  { titulo: "Sesión de fotos y vídeo en tu local, 2 horas", nota: "Solo Lorca y alrededores", precio: "120 €" },
  { titulo: "Cobertura de un evento, hasta 3 horas con stories en directo", nota: "Solo Lorca y alrededores", precio: "180 €" },
  { titulo: "Red social adicional", precio: "60 €/mes" },
  { titulo: "Creación de perfiles desde cero", precio: "90 €" },
  { titulo: "Gestión de anuncios en los planes Inicio, Esencial y Local", nota: "Hasta 300 € de inversión", precio: "99 €/mes" },
  { titulo: "Gestión de anuncios por encima del límite del plan", precio: "15 % de lo que exceda" },
  { titulo: "Agente de IA en mensajes privados para Inicio, Esencial, Local y Business", precio: "149 €/mes" },
];

export const CONDICIONES_REDES = [
  { titulo: "Permanencia", texto: "3 meses. Después, el servicio continúa mes a mes." },
  { titulo: "Facturación", texto: "Mensual y por adelantado, el día 1 de cada mes, por domiciliación o transferencia." },
  { titulo: "Baja", texto: "Por escrito y con 30 días de antelación, una vez cumplida la permanencia." },
  { titulo: "Publicidad", texto: "La inversión en anuncios la pagas tú directamente a la plataforma. No está incluida en la cuota." },
  {
    titulo: "Cuentas y contenidos",
    texto: "Tus cuentas son siempre tuyas. Entramos como administradores y, si te das de baja, te devolvemos el control. Los contenidos creados y pagados también son tuyos.",
  },
  { titulo: "Contenido no usado", texto: "Las publicaciones que no se usan en un mes no se acumulan al siguiente." },
  {
    titulo: "Fotos y vídeo",
    texto: "Se graban con el móvil siguiendo nuestra guía. Las sesiones en persona son un extra y solo se hacen en Lorca y alrededores.",
  },
  {
    titulo: "Uso de IA",
    texto: "Creamos con ayuda de IA y una persona revisa todo antes de publicar. No usamos imágenes de personas generadas con IA como si fueran reales.",
  },
  { titulo: "IVA", texto: "No incluido en los precios (21 %)." },
];

export const PASOS_REDES = [
  { titulo: "Reunión de arranque", texto: "Conocemos tu negocio, tu público y tu forma de hablar. Nos das acceso a tus cuentas como administradores." },
  { titulo: "Puesta a punto", texto: "Optimizamos tus perfiles y preparamos plantillas con tu imagen de marca." },
  { titulo: "Calendario mensual", texto: "Antes del día 25 te enviamos el contenido del mes siguiente. Tienes 3 días laborables para pedir cambios." },
  { titulo: "Publicación y comunidad", texto: "Publicamos, respondemos y te avisamos al momento de cualquier queja o mensaje delicado." },
  { titulo: "Informe", texto: "En los 5 primeros días de cada mes recibes los resultados y las propuestas para el mes siguiente." },
];

export const QUE_HACEMOS_REDES = [
  { titulo: "Tú solo apruebas", texto: "Te enviamos el calendario de cada mes. Lo revisas, pides cambios si hace falta y nosotros hacemos el resto." },
  { titulo: "IA y personas", texto: "La IA nos permite crear más contenido y más rápido. Una persona del equipo revisa cada publicación antes de que salga." },
  { titulo: "Contenido real", texto: "Nada de imágenes de catálogo. Te decimos qué grabar con el móvil y nosotros lo editamos y lo mejoramos con IA." },
];

export const GLOSARIO_REDES: Record<string, string> = {
  stories: "Publicaciones que duran 24 horas y salen arriba en Instagram y Facebook. Sirven para el día a día: ofertas, novedades, lo que pasa hoy.",
  reels: "Vídeos cortos en vertical. Instagram y TikTok también los enseñan a gente que todavía no te sigue.",
  carruseles: "Una publicación con varias imágenes que se pasan con el dedo. Va bien para explicar algo paso a paso o enseñar varios productos.",
  hashtags: "Palabras con # que ayudan a que te encuentre gente interesada en ese tema o en tu zona.",
  "imágenes de recurso": "Fotos de bancos de imágenes, con licencia, para cuando todavía no hay fotos propias de algo.",
  "Perfil de empresa de Google": "Tu ficha de Google, la que sale en Maps con horario, teléfono, fotos y reseñas. También admite publicaciones.",
  "Guía de grabación": "La lista de lo que conviene grabar con el móvil ese mes: qué, cómo y cuánto, para que nosotros lo editemos.",
  "Gestión de anuncios": "Preparamos, lanzamos y ajustamos tus anuncios. La inversión, lo que cobra la plataforma por enseñarlos, la pagas tú directamente.",
};

export const FAQ_REDES = [
  {
    p: "¿Es lo mismo que contratar un community manager?",
    r: "Hacemos el trabajo de un community manager: planificar, crear, publicar, responder los comentarios y mensajes y enseñarte los resultados cada mes. Lo hace un equipo con ayuda de IA, por una cuota fija al mes, y una persona revisa todo antes de publicar.",
  },
  {
    p: "¿Qué tengo que hacer yo?",
    r: "Aprobar el calendario de cada mes y, según tu plan, grabar con el móvil lo que te digamos en la guía. Lo demás lo hacemos nosotros: diseño, textos, publicación, respuestas e informe.",
  },
  { p: "¿Cuándo empiezan a salir las publicaciones?", r: "En dos semanas tus redes están en marcha: reunión de arranque, puesta a punto de tus perfiles y el primer calendario." },
  { p: "¿Y si no contesto al calendario?", r: "Tienes 3 días laborables para pedir cambios. Si no hay respuesta en ese plazo, se publica según lo previsto." },
  { p: "¿Cuántos cambios puedo pedir?", r: "Cada pieza admite hasta 2 rondas de cambios." },
  {
    p: "¿Y si tengo un aviso urgente?",
    r: "Un aviso fuera de calendario, como un cierre o un cambio de horario, se publica en 24 horas laborables y cuenta dentro de las publicaciones del plan.",
  },
  { p: "¿Hay permanencia?", r: "Sí, de 3 meses. Después el servicio sigue mes a mes, y la baja se pide por escrito y con 30 días de antelación." },
  {
    p: "¿Mis cuentas siguen siendo mías?",
    r: "Sí, siempre. Entramos como administradores y, si te das de baja, te devolvemos el control. Los contenidos creados y pagados también son tuyos.",
  },
  {
    p: "¿Usáis inteligencia artificial?",
    r: "Sí: nos permite crear más contenido y más rápido. Una persona del equipo revisa cada publicación antes de que salga, y no usamos imágenes de personas generadas con IA como si fueran reales.",
  },
  {
    p: "¿La publicidad está incluida?",
    r: "La gestión de anuncios viene en Business (hasta 300 € de inversión al mes) y en Premium IA (hasta 1.000 €). En Inicio, Esencial y Local se puede añadir por 99 € al mes, con hasta 300 € de inversión. La inversión la pagas tú directamente a la plataforma; por encima del límite del plan, la gestión cuesta el 15 % de lo que exceda.",
  },
  {
    p: "¿Venís a hacer las fotos?",
    r: "Las fotos y los vídeos se graban con el móvil siguiendo nuestra guía. Si prefieres una sesión en tu local, es un extra: 2 horas por 120 €, solo en Lorca y alrededores.",
  },
  {
    p: "¿Qué hace el agente de IA?",
    r: "Contesta los mensajes privados de Instagram y Facebook las 24 horas: dudas sobre horarios, precios y servicios, toma datos o reservas y pasa a una persona lo que no sabe resolver. Siempre se presenta como asistente automático. Viene en Premium IA y se puede añadir a los demás planes por 149 € al mes.",
  },
  { p: "¿Las publicaciones que no se usan se acumulan?", r: "No. Las publicaciones que no se usan en un mes no pasan al siguiente." },
  {
    p: "¿Trabajáis con negocios de fuera de Lorca?",
    r: "Sí. Las redes se llevan a distancia, así que da igual dónde esté tu negocio. Solo las sesiones de fotos y vídeo y la cobertura de eventos son en Lorca y alrededores.",
  },
  { p: "¿Cómo se paga?", r: "Cada mes y por adelantado, el día 1, por domiciliación o transferencia. Los precios no incluyen el IVA (21 %)." },
];

// Pack Presencia Local: redes Local + SEO Local
export const PACK_PRESENCIA_LOCAL = { precio: 449, sinPack: 498 };
