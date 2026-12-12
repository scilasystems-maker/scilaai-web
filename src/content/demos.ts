// Demos para tocar. Cada demo es una aplicación HTML independiente guardada
// tal cual en public/<slug>/index.html y se abre en /<slug>/demo. Su
// presentación (texto, capturas y contacto) es la página /<slug>.
// Para añadir una demo: su carpeta en public/, una entrada aquí, su slug en
// DEMOS_APP (next.config.ts) y su captura en public/capturas.

export type Demo = {
  slug: string;
  nombre: string;
  sector: string;
  titulo: string;
  tituloSeo: string;
  descripcionSeo: string;
  entrada: string;
  resumen: string;
  captura: string;
  funciones: { titulo: string; texto: string }[];
  simulado: string;
  // Enlaces antiguos con #: /<slug>#mesa → /<slug>/demo#mesa (QR impresos)
  anclas?: string[];
  whatsapp: string;
};

export const DEMOS: Demo[] = [
  {
    slug: "ia-para-restaurantes",
    nombre: "Restaurante inteligente",
    sector: "Restaurantes",
    titulo: "Del QR de la mesa a la cocina, en tiempo real",
    tituloSeo: "IA para restaurantes: carta QR, pedidos a cocina y pago",
    descripcionSeo:
      "Carta QR con fotos y asistente que recomienda platos, pedidos directos a cocina y sala, pago desde la mesa y avisos cuando el proveedor sube un precio. Pruébalo con datos de ejemplo.",
    entrada:
      "Tu cliente escanea el QR de su mesa y la carta se abre en su móvil, sin descargar nada. Pide, el pedido llega a cocina plato a plato, sala sabe qué servir y tú ves el día entero desde tu panel.",
    resumen: "Carta QR, cocina, sala y gestión conectadas en la misma pantalla.",
    captura: "/capturas/ia-para-restaurantes.webp",
    funciones: [
      { titulo: "Carta QR con asistente", texto: "Fotos, alérgenos y un asistente que recomienda platos, también en inglés. Si el cliente avisa de una alergia, cocina lo ve en el ticket." },
      { titulo: "Cocina plato a plato", texto: "Tickets por pases (entrantes, principales, postres). Cocina marca cada plato listo y el cliente ve en su móvil cómo va." },
      { titulo: "Sala y avisos", texto: "Plano de mesas con quién viene por primera vez, quién repite y quién llama al camarero." },
      { titulo: "Pago en la mesa", texto: "Cuenta dividida a partes iguales o cada uno lo suyo, propina y petición de reseña al terminar." },
      { titulo: "Plan de tres visitas", texto: "Regalo para la segunda visita y recordatorio por WhatsApp si el cliente lo acepta: la mesa sale marcada cuando vuelve." },
      { titulo: "Gestión y proveedores", texto: "Cifras del día, platos agotados con un toque y aviso cuando un proveedor sube un precio, con precios propuestos que mantienen el margen." },
    ],
    simulado: "Restaurante ficticio (Taberna El Candil). El pago, la reseña y las respuestas del asistente están simulados: nada de lo que pulses se envía a nadie.",
    anclas: ["mesa", "completa"],
    whatsapp: "Hola, he visto la demo del restaurante inteligente y quiero saber cómo quedaría en mi local.",
  },
  {
    slug: "cocinas",
    nombre: "Scila Cocinas",
    sector: "Estudios de cocinas",
    titulo: "Vuestro estudio de cocinas, con inteligencia artificial",
    tituloSeo: "Programa de diseño de cocinas con IA: plano, 3D, imágenes y presupuesto",
    descripcionSeo:
      "Metéis las medidas, elegís los artículos de vuestro catálogo y la IA diseña tres propuestas con plano acotado, imágenes fotorrealistas, vista 360°, vídeo y presupuesto con vuestras tarifas.",
    entrada:
      "Metéis las medidas y elegís los artículos de vuestro catálogo. El agente diseña tres propuestas comprobadas con vuestras reglas, cada una con plano acotado, imágenes con luz real, vista 360°, vídeo y presupuesto con vuestras tarifas.",
    resumen: "Tres propuestas con plano, 3D, imágenes y presupuesto, del mismo modelo.",
    captura: "/capturas/cocinas.webp",
    funciones: [
      { titulo: "Tres propuestas", texto: "Prueba decenas de distribuciones con vuestras medidas fijadas y se queda con las tres que mejor cumplen: paso, agua y fuego, frío y calor." },
      { titulo: "Plano acotado y alzados", texto: "Planta, alzados de cada pared y plano de instalaciones para el fontanero y el electricista, en PDF con vuestro logo y en DXF." },
      { titulo: "Imágenes con luz real", texto: "Calculadas a partir del 3D con vuestros acabados, no con fotos de catálogo. Y vista 360° y vídeo para el cliente." },
      { titulo: "Presupuesto línea a línea", texto: "Módulos, frentes, encimera, electrodomésticos y montaje con vuestras tarifas. Cada cambio queda como versión." },
      { titulo: "Lo que ya tenéis, dentro", texto: "Lee el plano en DXF de Winner o AutoCAD y la tarifa del proveedor en Excel." },
      { titulo: "Atiende, firma y pide", texto: "Contesta por WhatsApp y desde vuestra web, el cliente firma y paga la señal en el móvil, y sale el pedido por proveedor y el despiece para el taller." },
    ],
    simulado: "Estudio ficticio (Cocinas Almendro). WhatsApp, pago de la señal, firma y envíos a proveedores están simulados: nada de lo que pulses se envía a nadie.",
    anclas: ["cliente", "disena"],
    whatsapp: "Hola, he visto la demo de Scila Cocinas y quiero verla con mi estudio.",
  },
  {
    slug: "fichaje-y-nominas",
    nombre: "Fichajes, cuadrantes y nóminas",
    sector: "Recursos humanos",
    titulo: "Control horario, cuadrantes y nóminas, llevados por la IA",
    tituloSeo: "Control horario, cuadrantes y nóminas con IA",
    descripcionSeo:
      "La IA revisa los fichajes, monta los cuadrantes de turnos y prepara la pre-nómina para tu asesoría. Demo con datos de ejemplo, adaptable a tu tipo de negocio.",
    entrada:
      "La jornada de hoy comparada con el cuadrante, los avisos que detecta la IA, los turnos que monta sola con tus reglas y la pre-nómina lista para tu asesoría. Tu equipo ficha por WhatsApp, en una tablet o desde el móvil.",
    resumen: "Fichajes, turnos, ausencias y pre-nómina, con avisos de la IA.",
    captura: "/capturas/fichaje-y-nominas.webp",
    funciones: [
      { titulo: "Jornada en directo", texto: "Lo fichado frente a lo que tocaba según el cuadrante, con los avisos de la IA resueltos con un clic." },
      { titulo: "Cuadrantes con reglas", texto: "La IA monta los turnos con sus costes y con reglas escritas en lenguaje normal." },
      { titulo: "Fichar como prefieras", texto: "Por WhatsApp, en una tablet del centro con PIN o desde el móvil, solo en la zona del centro de trabajo." },
      { titulo: "Solicitudes y ausencias", texto: "Vacaciones, cambios de turno, gastos y justificantes por WhatsApp, revisados por la IA y aprobados por quien toca." },
      { titulo: "Pre-nómina para la asesoría", texto: "Horas, extras y ausencias del mes, listas para revisar y enviar, con firma de recibí." },
      { titulo: "Equipo y vencimientos", texto: "Expedientes, contratos que vencen, formaciones que caducan y comunicados, con aviso 30 días antes." },
    ],
    simulado: "Empresa y personas ficticias. Nada de lo que pulses se envía a nadie; las descargas se generan en tu navegador.",
    whatsapp: "Hola, he visto la demo de fichajes, cuadrantes y nóminas y quiero verla con mi empresa.",
  },
  {
    slug: "edificio-de-agentes",
    nombre: "Edificio de agentes",
    sector: "Cualquier empresa",
    titulo: "Así trabajaría tu equipo de agentes de IA",
    tituloSeo: "Edificio de agentes de IA",
    descripcionSeo:
      "Toca un edificio de agentes de IA: cada planta es un empleado digital que contesta, da citas o reclama cobros, y tú das el OK desde el móvil. Demo con datos de ejemplo.",
    entrada:
      "Cada planta es un empleado digital: recepción, citas, presupuestos, cobros… Elige tu sector, ponle el nombre de tu empresa y mira cómo trabajan. Lo delicado te espera para que des el OK desde el móvil o desde el panel.",
    resumen: "Tu empresa virtual: cada planta, un agente trabajando.",
    captura: "/capturas/edificio-de-agentes.webp",
    funciones: [
      { titulo: "Una planta por agente", texto: "Toca una planta para ver qué hace ese agente y añade los departamentos que necesites." },
      { titulo: "Tú das el OK", texto: "Los borradores delicados esperan tu aprobación, en el móvil o en el panel del ordenador." },
      { titulo: "Con tu nombre y tu sector", texto: "El edificio se adapta a tu empresa: los agentes trabajan con casos de tu sector." },
      { titulo: "Provoca algo", texto: "Lanza situaciones (un cliente enfadado, un cobro pendiente) y mira cómo reacciona cada planta." },
    ],
    simulado: "Datos de ejemplo. Modo demo: no se envía nada de verdad.",
    whatsapp: "Hola, he visto el edificio de agentes y quiero el mío.",
  },
];

export function demoPorSlug(slug: string) {
  const demo = DEMOS.find((d) => d.slug === slug);
  if (!demo) throw new Error(`Demo desconocida: ${slug}`);
  return demo;
}
