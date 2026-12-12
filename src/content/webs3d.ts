// Páginas web 3D. Condiciones que dio la empresa el 11-12-2026: sin precios
// (cada web se presupuesta), entrega en una semana como máximo y cuota
// mensual con alojamiento, dominio y SEO básico (sin cifra publicada).

export const SECTORES_WEB3D = {
  rest: {
    l: "Restaurante",
    menu: ["Carta", "Reservas", "Contacto"],
    titular: "Reserva tu mesa en diez segundos",
    sub: "Escríbenos por WhatsApp y te la guardamos.",
    cta: "Reservar mesa",
    bloques: [
      ["Carta del día", "Platos de temporada"],
      ["Reservas", "Mesa en un mensaje"],
      ["Celebraciones", "Grupos y eventos"],
    ],
  },
  dental: {
    l: "Clínica dental",
    menu: ["Tratamientos", "Equipo", "Citas"],
    titular: "Tu sonrisa, en buenas manos",
    sub: "Revisiones, ortodoncia e implantes. Pide cita por WhatsApp.",
    cta: "Pedir cita",
    bloques: [
      ["Revisiones", "Cada seis meses"],
      ["Ortodoncia", "Visible o invisible"],
      ["Implantes", "Estudio a tu medida"],
    ],
  },
  inmo: {
    l: "Inmobiliaria",
    menu: ["Comprar", "Alquilar", "Vender"],
    titular: "Tu próxima casa empieza aquí",
    sub: "Pisos, casas y locales, con visita virtual.",
    cta: "Ver viviendas",
    bloques: [
      ["Comprar", "Viviendas elegidas"],
      ["Alquilar", "Pisos y locales"],
      ["Vender", "Valoramos tu casa"],
    ],
  },
  taller: {
    l: "Taller mecánico",
    menu: ["Servicios", "Pre-ITV", "Cita"],
    titular: "Tu coche, listo cuando lo necesitas",
    sub: "Mecánica, neumáticos y pre-ITV. Pide cita por WhatsApp.",
    cta: "Pedir cita",
    bloques: [
      ["Mecánica", "Diagnosis y reparación"],
      ["Neumáticos", "Montaje y equilibrado"],
      ["Pre-ITV", "Revisión antes de la ITV"],
    ],
  },
  tienda: {
    l: "Tienda de ropa",
    menu: ["Novedades", "Mujer", "Hombre"],
    titular: "La nueva colección ya está aquí",
    sub: "Pregunta por tu talla por WhatsApp.",
    cta: "Ver colección",
    bloques: [
      ["Novedades", "Lo último en tienda"],
      ["Mujer", "Abrigos y punto"],
      ["Hombre", "Camisas y vaqueros"],
    ],
  },
  gym: {
    l: "Gimnasio",
    menu: ["Clases", "Tarifas", "Horario"],
    titular: "Tu mejor versión empieza hoy",
    sub: "Clases dirigidas, sala y entrenador personal.",
    cta: "Apúntate",
    bloques: [
      ["Clases", "Todos los días"],
      ["Sala", "Máquinas y peso libre"],
      ["Entrenador", "Plan a tu medida"],
    ],
  },
} as const;

export type SectorWeb3d = keyof typeof SECTORES_WEB3D;

// Webs de ejemplo (negocios inventados, en public/paginas-web-3d/ejemplos)
export const EJEMPLOS_WEB3D = [
  {
    id: "restaurante",
    pestana: "Restaurante",
    nombre: "Arrocería Azahar",
    texto: "Fotos que se mueven en profundidad y los arroces en un carrusel 3D. Reserva con día y hora y botón de WhatsApp.",
    de: "del restaurante",
  },
  {
    id: "inmobiliaria",
    pestana: "Inmobiliaria",
    nombre: "Atrio Inmobiliaria",
    texto: "La casa de día, al atardecer y de noche, con sus rincones marcados. Buscador, viviendas que se inclinan y valoración.",
    de: "de la inmobiliaria",
  },
  {
    id: "clinica-dental",
    pestana: "Clínica dental",
    nombre: "Clínica Dental Nácar",
    texto: "Los tratamientos giran alrededor de la foto de la clínica. Galería en 3D, cita con día y hora y recordatorio por WhatsApp.",
    de: "de la clínica dental",
  },
  {
    id: "tienda-de-bicis",
    pestana: "Tienda de bicis",
    nombre: "Ciclos Altura",
    texto: "La bici con sus datos flotando delante y el letrero detrás. Catálogo con fichas que se inclinan, taller con reserva y alquiler.",
    de: "de la tienda de bicis",
  },
] as const;

export const MONTAJE_WEB3D = [
  { titulo: "Partimos de tu negocio", texto: "Tus colores, tu logo y lo que te hace distinto. Nada de plantillas iguales para todos." },
  { titulo: "Cada cosa en su sitio", texto: "Portada, servicios y botones, pensados para que quien entra sepa en segundos qué haces y cómo pedírtelo." },
  { titulo: "Que se queden mirando", texto: "Profundidad, luz y animaciones que acompañan al scroll. Tu web se recuerda." },
  { titulo: "Un toque y te escriben", texto: "Botón de WhatsApp y formulario de contacto. Y, si quieres, Hermes contesta por ti a cualquier hora." },
  { titulo: "Publicada en una semana", texto: "La ves, la ajustamos contigo y la publicamos. Después, alojamiento, dominio y SEO básico por una cuota al mes." },
];

export const INCLUYE_WEB3D = [
  "Diseño a medida con tus colores, tu logo y tus fotos.",
  "3D y animaciones que acompañan al scroll.",
  "Adaptada al móvil, con una versión sin animaciones para quien lo prefiera.",
  "Te ayudamos con los textos, para que se entienda qué haces y cómo pedírtelo.",
  "Botón de WhatsApp y formulario de contacto.",
  "Lista para Google: títulos, descripciones y datos estructurados desde el primer día.",
];

export const POR_QUE_WEB3D = [
  { titulo: "Se recuerda", texto: "Profundidad, luz y movimiento. Quien la ve se acuerda de tu negocio cuando lo necesita." },
  { titulo: "Parece de marca grande", texto: "Una web cuidada transmite confianza antes de que leas una línea." },
  { titulo: "Pensada para el móvil", texto: "Casi todo el mundo te mirará desde el teléfono, así que se diseña también para él." },
  { titulo: "Hecha para que te escriban", texto: "WhatsApp y formulario siempre a mano. Bonita, sí, pero para traerte clientes." },
];

export const PASOS_WEB3D = [
  { titulo: "Nos cuentas tu negocio", texto: "Por WhatsApp, por teléfono o por correo: qué haces, a quién y qué quieres que pase cuando alguien entre en tu web." },
  { titulo: "Te pasamos presupuesto", texto: "Según lo que necesites: cuántas secciones, cuánto 3D y qué conectamos." },
  { titulo: "Diseñamos y ajustamos", texto: "Te la enseñamos, la cambiamos contigo y la dejamos a tu gusto." },
  { titulo: "La publicamos", texto: "En una semana como máximo, con tu dominio, lista para Google y para el móvil." },
];

export const FAQ_WEB3D = [
  {
    p: "¿Cuánto cuesta una web 3D?",
    r: "Depende de lo que necesites: cuántas secciones, cuánto 3D y qué conectamos, como WhatsApp o formularios. Cuéntanos tu negocio y te pasamos presupuesto.",
  },
  { p: "¿Cuánto tardáis en hacerla?", r: "Una semana como máximo desde que tenemos lo que necesitamos de tu negocio: textos, fotos y logo." },
  { p: "¿Qué pago cada mes?", r: "Una cuota mensual que incluye el alojamiento, el dominio y un SEO básico. Te decimos la cifra en el presupuesto." },
  {
    p: "¿Una web 3D va lenta en el móvil?",
    r: "La hacemos para que cargue bien también en el móvil: el 3D se carga aparte, y quien tiene activado reducir el movimiento ve la web sin animaciones.",
  },
  {
    p: "¿Saldrá en Google?",
    r: "Se entrega con títulos, descripciones y datos estructurados, y la cuota mensual incluye un SEO básico. Si quieres más, tenemos planes de posicionamiento SEO.",
  },
  { p: "Ya tengo web, ¿me la rehacéis?", r: "Sí. Partimos de lo que tienes, nos quedamos con lo que funciona y la rehacemos en 3D." },
  {
    p: "¿Puedo tener WhatsApp y un formulario de contacto?",
    r: "Sí, van incluidos. Y si quieres que alguien conteste a cualquier hora, se puede conectar con Hermes, nuestro agente de WhatsApp.",
  },
  {
    p: "¿Tenéis ejemplos de webs 3D?",
    r: "Sí: en esta página tienes cuatro webs de ejemplo en 3D, de un restaurante, una inmobiliaria, una clínica dental y una tienda de bicis. Los negocios son inventados; puedes abrirlas y moverte por ellas como si fueran de verdad.",
  },
  { p: "¿Trabajáis con negocios de fuera de Lorca?", r: "Sí. Estamos en Lorca (Murcia), pero trabajamos a distancia, así que da igual dónde esté tu negocio." },
];
