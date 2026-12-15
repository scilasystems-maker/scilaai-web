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
  // Opcionales, solo para la demo que los tenga (las demás se ven igual que siempre)
  tituloFunciones?: string;
  comparativa?: { titulo: string; entrada: string; columnas: string[]; filas: { fila: string; valores: string[] }[] };
  precio?: string;
  // Las que lleven un marcador [ … ] se ven, pero no van a los datos estructurados
  preguntas?: { p: string; r: string }[];
};

export const DEMOS: Demo[] = [
  {
    slug: "ia-para-restaurantes",
    nombre: "Restaurante inteligente",
    sector: "Restaurantes",
    titulo: "Del QR de la mesa a la cocina, en tiempo real",
    tituloSeo: "IA para restaurantes: carta QR, cocina y pago",
    descripcionSeo:
      "Carta QR con fotos y asistente que recomienda platos, pedidos directos a cocina y sala, y pago desde la mesa. Pruébalo con datos de ejemplo.",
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
    tituloSeo: "Programa de diseño de cocinas en 3D con IA",
    descripcionSeo:
      "Metéis las medidas y el catálogo, y la IA diseña tres propuestas con plano acotado, imágenes realistas, vista 360° y presupuesto con vuestras tarifas.",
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
      "La IA revisa los fichajes, monta los cuadrantes de turnos y prepara la pre-nómina para tu asesoría. Demo con datos de ejemplo, adaptable a tu negocio.",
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
    slug: "control-de-palets",
    nombre: "Control de palés",
    sector: "Transporte y distribución",
    titulo: "Cada palé que sale, controlado hasta que vuelve",
    tituloSeo: "Control de palés con IA: albaranes, saldos y reclamaciones",
    descripcionSeo:
      "La IA lee los albaranes que manda el camionero, lleva el saldo de europalés de cada cliente y reclama, llama y prepara el cargo de los que no vuelven.",
    entrada:
      "El camionero manda la foto del albarán por WhatsApp, la IA la lee y el saldo de palés de cada cliente se actualiza solo. Cuando alguien acumula palés, el agente le escribe, le llama si no contesta y prepara el cargo si no los devuelve, siempre con el «Sí» de gerencia antes.",
    resumen: "Albaranes por WhatsApp, saldo de palés por cliente y reclamación automática.",
    captura: "/capturas/control-de-palets.webp",
    funciones: [
      { titulo: "Albarán por WhatsApp", texto: "El camionero manda la foto del albarán firmado o escribe, a su manera, cuántos palés deja, recoge y vienen rotos. Antes de apuntar, la IA le enseña lo que ha entendido y pregunta si algo no está claro." },
      { titulo: "Saldo y límite de cada cliente", texto: "Lo que te debe cada cliente y transportista, su límite pactado y un aviso en cuanto lo pasa, con el extracto albarán por albarán. También lo que debes tú a tus proveedores." },
      { titulo: "Reclama, llama y cobra", texto: "El asistente escribe a quien acumula palés, le llama si no contesta y prepara el cargo si no los devuelve. Se presenta como asistente automático de tu empresa y no sale nada sin el «Sí» de gerencia." },
      { titulo: "Registro y cuadre del mes", texto: "Cada entrada y salida queda apuntada con el camión, el cliente y el albarán. A final de mes ves cuántos salieron, cuántos volvieron y quién tiene los que faltan." },
      { titulo: "Diferencias aclaradas", texto: "Si un cliente no está de acuerdo, se compara su recuento con tus albaranes y se ve en cuáles está la diferencia. Las fotos de los palés rotos quedan como prueba." },
      { titulo: "Tu Excel de albaranes", texto: "Sube tu Excel o CSV de albaranes y mira cuántos palés te deben de verdad, quién más y desde cuándo. Se calcula en tu navegador." },
    ],
    simulado: "Empresa y clientes ficticios. WhatsApp, la llamada y los cargos están simulados: nada de lo que pulses se envía a nadie.",
    whatsapp: "Hola, he visto la demo de control de palés y quiero verla con mis clientes y mis albaranes.",
    tituloFunciones: "Lo que vas a poder tocar",
    comparativa: {
      titulo: "Frente a lo que hay",
      entrada: "Cómo se suelen llevar hoy los palés y qué cambia con PaléControl. Cada ERP o programa de transporte es distinto: compáralo con el tuyo.",
      columnas: ["Excel o libreta", "Módulo de envases del ERP/TMS", "PaléControl"],
      filas: [
        { fila: "Cómo entra el dato", valores: ["Alguien lo pasa a mano desde los albaranes", "Lo teclea alguien en el programa: la oficina o el conductor, si tiene acceso", "El camionero manda la foto del albarán o un mensaje por WhatsApp y confirma lo que se apunta"] },
        { fila: "Quién reclama", valores: ["Una persona, a mano", "Una persona, con los listados que saca el programa", "El asistente automático, por WhatsApp o por teléfono, después del «Sí» de gerencia"] },
        { fila: "Saldo por cliente al día", valores: ["Si alguien lo actualiza", "Si los movimientos se meten a tiempo", "Se actualiza con cada albarán confirmado"] },
        { fila: "Pruebas de los rotos", valores: ["Fotos sueltas en algún móvil, si las hay", "Depende del programa", "La foto queda en la ficha del cliente, junto a su albarán"] },
        { fila: "Coste de implantación", valores: ["Ninguno: ya lo tienes", "El del módulo y su puesta en marcha, si tu programa lo tiene", "Desde [PRECIO IMPLANTACIÓN] €"] },
        { fila: "Tiempo hasta que funciona", valores: ["Ya funciona", "Depende del proveedor del programa", "[PLAZO DE PUESTA EN MARCHA: CONFIRMAR]"] },
      ],
    },
    // Las cifras las pone Juanfra: los marcadores se quedan tal cual hasta entonces
    precio: "Implantación desde [PRECIO IMPLANTACIÓN] € y cuota desde [PRECIO MENSUAL] €/mes, sin IVA [y sin permanencia: CONFIRMAR].",
  },
  {
    slug: "partes-de-trabajo",
    nombre: "Partes de trabajo",
    sector: "Empresas de servicios",
    titulo: "El técnico manda un audio y el parte se hace solo",
    tituloSeo: "Partes de trabajo con IA por WhatsApp",
    descripcionSeo:
      "El técnico manda un audio, una foto o un mensaje por WhatsApp y la IA rellena el parte con horas, material y firma del cliente, listo para facturar.",
    entrada:
      "Tus técnicos cuentan por WhatsApp lo que han hecho, con un audio, un texto o fotos, como ya hacen con su encargado. El agente rellena el parte, pregunta lo que falta, se lo manda al cliente para firmar y la oficina lo recibe listo para facturar.",
    resumen: "Audios y fotos de WhatsApp convertidos en partes firmados y listos para facturar.",
    captura: "/capturas/partes-de-trabajo.webp",
    funciones: [
      { titulo: "Pruébalo tú, con IA de verdad", texto: "Escribe o dicta un trabajo como si fueras el técnico y mira cómo se rellena el parte en directo. Si falta algo, el agente te lo pregunta." },
      { titulo: "Audio, texto o fotos", texto: "El técnico cuenta el trabajo por WhatsApp, sin apps ni formularios. El agente transcribe el audio y saca el cliente, el horario, los trabajos y el material." },
      { titulo: "Pregunta lo que falta", texto: "Si falta un dato o un punto del checklist de la revisión, lo pregunta en el momento. Y de la foto de la placa saca la marca, el modelo y el número de serie del equipo." },
      { titulo: "En el idioma del técnico", texto: "Si tu técnico habla árabe, inglés, rumano u otro idioma, el agente le contesta en el suyo y el parte sale en español." },
      { titulo: "Firma del cliente y PDF", texto: "El cliente firma en el móvil y recibe el parte en PDF por email, con las fotos del trabajo." },
      { titulo: "La oficina lo recibe listo", texto: "Horas, material e importe de cada parte, listos para pasar a tu programa de facturación o a tu Excel." },
      { titulo: "Resumen diario para el jefe", texto: "Cada tarde, por WhatsApp: partes del día, horas, importe, lo que falta por firmar y lo que ha quedado pendiente." },
    ],
    simulado: "Empresa, técnicos, clientes y precios ficticios. Los audios, el WhatsApp, la firma y el email están simulados: nada se envía a nadie. En «Pruébalo tú», lo que escribes lo procesa nuestra IA para rellenar el parte: no pongas datos reales.",
    whatsapp: "Hola, he visto la demo de partes de trabajo y quiero verla con mis técnicos y mis partes.",
    tituloFunciones: "Lo que vas a poder tocar",
    comparativa: {
      titulo: "Frente a lo que hay",
      entrada: "Las apps de partes también tienen firma y funcionan sin conexión. La diferencia: el técnico no rellena nada y no cambias de programa, porque lo complementamos.",
      columnas: ["Papel o Excel", "App de partes tradicional", "Agente de partes Scila"],
      filas: [
        { fila: "Qué tiene que instalar el técnico", valores: ["Nada: libreta, papel o el Excel de la oficina", "La app de partes en su móvil, con su usuario", "Nada: usa el WhatsApp que ya tiene"] },
        { fila: "Cómo rellena el parte", valores: ["A mano, y la oficina lo pasa luego al ordenador", "Un formulario en la app, campo a campo", "Manda un audio, un texto o fotos; el agente rellena el parte y pregunta lo que falta"] },
        { fila: "Idiomas", valores: ["El de la plantilla", "Los que traiga la app", "Habla en su idioma y el parte sale en español"] },
        { fila: "Firma del cliente", valores: ["En el papel", "Sí, en el móvil del técnico", "Sí, desde un enlace en el móvil del cliente, con copia por email"] },
        { fila: "Sin cobertura", valores: ["Sí: es papel", "Sí: muchas guardan el parte y lo envían después", "Sí: WhatsApp guarda el mensaje y lo envía al recuperar la señal; el parte se crea entonces"] },
        { fila: "Conexión con la facturación", valores: ["Alguien pasa los datos a mano", "Con su propio programa o con integraciones, según la app", "Excel o CSV, o lo conectamos con tu programa: no cambias de programa"] },
        { fila: "Tiempo de implantación", valores: ["Ninguno: ya lo usas", "Dar de alta a cada técnico, instalar la app y enseñarle a usarla", "[PLAZO DE IMPLANTACIÓN: CONFIRMAR]. Los técnicos no tienen que aprender nada nuevo"] },
      ],
    },
    preguntas: [
      { p: "¿Y si no hay cobertura?", r: "WhatsApp guarda el mensaje y lo envía al recuperar la señal. El parte se crea en ese momento." },
      { p: "¿Tengo que cambiar mi programa de facturación?", r: "No. Lo exportamos a Excel o CSV, o lo conectamos con tu programa, que es el que emite las facturas (y debe estar adaptado a Verifactu)." },
      { p: "¿Los técnicos tienen que instalar algo?", r: "No. Usan el WhatsApp que ya tienen." },
      { p: "¿Y si la IA se equivoca?", r: "La oficina revisa el parte y lo puede corregir antes de mandarlo a firmar y de facturarlo." },
      { p: "¿Cómo firma el cliente?", r: "Desde un enlace en su móvil. La firma queda registrada con la fecha y la hora, y el cliente recibe una copia del parte por email." },
      // La rellena Juanfra: el marcador se queda tal cual hasta entonces
      { p: "¿Dónde se guardan los datos?", r: "[RESPUESTA REAL: dónde se alojan, si es en la UE, cumplimiento RGPD]" },
    ],
    // Las cifras las pone Juanfra: los marcadores se quedan tal cual hasta entonces
    precio: "Implantación desde [PRECIO IMPLANTACIÓN] € y cuota desde [PRECIO MENSUAL] €/mes [por empresa / por técnico: CONFIRMAR], sin IVA [y sin permanencia: CONFIRMAR].",
  },
  {
    slug: "edificio-de-agentes",
    nombre: "Edificio de agentes",
    sector: "Cualquier empresa",
    titulo: "Así trabajaría tu equipo de agentes de IA",
    tituloSeo: "Edificio de agentes de IA",
    descripcionSeo:
      "Toca un edificio de agentes de IA: cada planta es un empleado digital que contesta, da citas o reclama cobros, y tú das el OK. Demo con datos de ejemplo.",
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
