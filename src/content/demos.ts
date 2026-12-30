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
      "Carta QR con fotos, menú del día y un asistente que entiende alergias y dietas, pedidos directos a cocina y sala, y pago desde la mesa. Pruébalo.",
    entrada:
      "Tu cliente escanea el QR de su mesa y la carta se abre en su móvil, sin descargar nada. Pide, el pedido llega a cocina plato a plato, sala sabe qué servir y tú ves el día entero desde tu panel.",
    resumen: "Carta QR, cocina, sala y gestión conectadas en la misma pantalla.",
    captura: "/capturas/ia-para-restaurantes.webp",
    funciones: [
      { titulo: "Carta QR con asistente", texto: "Fotos, alérgenos y un asistente que recomienda platos, también en inglés. Entiende alergias, dietas y lo que no quieres en el plato («sin cilantro»): cocina lo ve en el ticket y la app lo recuerda para la próxima vez." },
      { titulo: "Menú del día", texto: "El cliente elige primero, segundo, postre y bebida en el móvil. Cada plato llega a cocina en su pase y la cuenta lo cobra a precio de menú. Tú lo cambias cada día." },
      { titulo: "Cocina plato a plato", texto: "Tickets por pases (entrantes, principales, postres). Cocina marca cada plato listo y el cliente ve en su móvil cómo va." },
      { titulo: "Sala y pago en la mesa", texto: "Plano de mesas con quién viene por primera vez y quién llama al camarero. El cliente paga desde el móvil, divide la cuenta si quiere y deja su reseña." },
      { titulo: "Plan de tres visitas", texto: "Regalo para la segunda visita y recordatorio por WhatsApp si el cliente lo acepta: la mesa sale marcada cuando vuelve." },
      { titulo: "Gestión y proveedores", texto: "Cifras del día, platos agotados con un toque y aviso cuando un proveedor sube un precio, con precios propuestos que mantienen el margen." },
    ],
    simulado: "Locales ficticios (Taberna El Candil y uno por cada tipo: restaurante, pizzería, hamburguesería y cafetería). El pago, la reseña y las respuestas del asistente están simulados: nada de lo que pulses se envía a nadie.",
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
    titulo: "Control horario, cuadrantes y nóminas con IA",
    tituloSeo: "Control horario, cuadrantes y nóminas con IA",
    descripcionSeo:
      "Tu equipo ficha por WhatsApp, la IA monta los turnos con tus reglas y prepara la pre-nómina para tu asesoría. Demo con datos de ejemplo.",
    entrada:
      "Tu equipo ficha por WhatsApp o en una tablet, sin instalar nada. La IA compara la jornada con el cuadrante, monta los turnos con tus reglas dichas como se las dirías a una persona y prepara la pre-nómina para tu asesoría, que sigue haciendo la nómina oficial.",
    resumen: "Fichajes, turnos, ausencias y pre-nómina para tu asesoría, con avisos de la IA.",
    captura: "/capturas/fichaje-y-nominas.webp",
    tituloFunciones: "Lo que vas a poder tocar",
    funciones: [
      { titulo: "Jornada en directo", texto: "Lo fichado frente a lo que tocaba según el cuadrante, con los avisos de la IA resueltos con un clic." },
      { titulo: "Cuadrantes con tus reglas", texto: "Le dices las reglas como a una persona («Javier y Pedro no coinciden», «los sábados, dos en almacén»). La IA te enseña lo que ha entendido y, con tu sí, monta los turnos con sus costes." },
      { titulo: "Fichar sin instalar nada", texto: "Por WhatsApp o en una tablet del centro con PIN o tarjeta. Si se ficha con el móvil, la ubicación solo se guarda en el momento de fichar." },
      { titulo: "Un asistente para ti y para tu equipo", texto: "Te contesta con los datos de la plantilla y a cada persona por WhatsApp. Si se le olvidó fichar o tiene médico, crea la solicitud para que la apruebes." },
      { titulo: "Solicitudes y ausencias", texto: "Vacaciones, permisos, cambios de turno, gastos e incidencias, revisados por la IA y aprobados por quien toca." },
      { titulo: "Pre-nómina para tu asesoría", texto: "Horas, extras, pluses y ausencias del mes, listos para mandar. La nómina oficial la hace tu asesoría; cada persona la recibe en un enlace seguro y firma el recibí." },
      { titulo: "Registro listo para la Inspección", texto: "Entradas, pausas y salidas, y cada corrección con quién la pidió, quién la aprobó, cuándo y por qué. Con un acceso de solo lectura para la Inspección." },
      { titulo: "Equipo y vencimientos", texto: "Expedientes, contratos que vencen, formaciones que caducan y comunicados, con aviso 30 días antes." },
    ],
    simulado: "Empresa y personas ficticias. Lo que pulses o escribas en la demo no se envía a nadie: el asistente y el móvil contestan con respuestas preparadas, y las descargas se generan en tu navegador.",
    whatsapp: "Hola, he visto la demo de fichajes, cuadrantes y nóminas y quiero verla con mi empresa.",
    comparativa: {
      titulo: "Frente a lo que hay",
      entrada:
        "Los programas de control horario por empleado cumplen la ley y suelen ser baratos. Lo que cambia con Scila: sin app, por WhatsApp, cuadrantes con tus reglas dichas en tu idioma y un asistente que contesta al jefe y a la plantilla.",
      columnas: ["Papel o Excel", "Programa de control horario por empleado", "Scila"],
      filas: [
        { fila: "Qué instala el trabajador", valores: ["Nada", "Normalmente una app en su móvil, con su usuario y contraseña", "Nada: usa el WhatsApp que ya tiene o la tablet del centro"] },
        { fila: "Cómo ficha", valores: ["Firma en una hoja o se apunta a mano", "Con un botón en la app, en la web o en un terminal", "Escribe «entro» o «salgo» por WhatsApp, o pulsa su nombre en la tablet con su PIN"] },
        { fila: "Cuadrantes", valores: ["En Excel, a mano, cada semana", "Plantillas de turnos que se rellenan a mano o con ayudas", "La IA los monta con tus reglas dichas como a una persona y te enseña lo que ha entendido antes de guardarlas"] },
        { fila: "Quién responde las dudas de la plantilla", valores: ["El encargado o la oficina", "La información está en el programa, pero hay que buscarla", "Un asistente por WhatsApp, con sus datos y vuestras normas; y al jefe, en el panel"] },
        { fila: "Pre-nómina para la asesoría", valores: ["Alguien suma las horas a mano", "Informes de horas para exportar", "Horas, extras, pluses y ausencias del mes listos para mandar; la nómina la sigue haciendo tu asesoría"] },
        { fila: "Cumplimiento del registro", valores: ["Vale si es fiable y se guarda 4 años, pero es fácil que falten datos", "Cumplen el registro de jornada", "Cumple el registro de jornada y guarda pausas, correcciones con su motivo y acceso de solo lectura para la Inspección"] },
        { fila: "Adaptación a tu empresa", valores: ["Total, pero todo a mano", "Lo que permita la configuración del programa", "Lo montamos con tus turnos, tus normas y tu forma de trabajar"] },
      ],
    },
    preguntas: [
      { p: "¿Me vale ante una Inspección?", r: "Para lo que se exige hoy, sí: el registro diario de jornada del art. 34.9 del Estatuto de los Trabajadores, con la hora de entrada y de salida de cada persona, guardado 4 años y a disposición de la plantilla, sus representantes y la Inspección. Además guarda las pausas y cada corrección con quién la pidió, quién la aprobó, cuándo y por qué, y puedes dar a la Inspección un acceso de solo lectura. Confírmalo con tu asesoría para tu caso." },
      { p: "¿Qué pasa cuando salga el registro horario digital?", r: "Hoy es un proyecto de real decreto que no se ha publicado en el BOE (diciembre de 2026). Si sale como está, pedirá registrar la jornada en digital, con las pausas, las modificaciones autorizadas y su motivo, y acceso remoto para la Inspección. Esto ya funciona así. Si el texto final pide algo más, lo revisamos contigo." },
      { p: "¿Para qué se usa el GPS?", r: "Solo para saber desde dónde se ficha, y solo en el momento de fichar: no se sigue a nadie durante la jornada. Se puede limitar a la zona del centro de trabajo, y quien trabaja en ruta o en casa de clientes ficha donde está. Antes de activarlo, la plantilla tiene que estar informada (art. 90 de la Ley de Protección de Datos). Si prefieres no usarlo, se ficha en una tablet del centro con PIN o tarjeta." },
      { p: "¿Hacéis las nóminas?", r: "No: preparamos la pre-nómina para tu asesoría. Con los fichajes del mes salen las horas, las extras, los pluses y las ausencias; se la mandas a tu asesoría, que sigue haciendo la nómina oficial, y cuando la devuelve la IA la compara con la pre-nómina. Cada persona recibe la suya por WhatsApp con un enlace seguro y firma el recibí." },
      { p: "¿La plantilla tiene que instalar algo?", r: "No. Fichan y preguntan por el WhatsApp que ya tienen, o en una tablet del centro con su PIN o una tarjeta. Si alguien prefiere una app, también la hay, pero no hace falta." },
    ],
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
        { fila: "Coste de implantación", valores: ["Ninguno: ya lo tienes", "El del módulo y su puesta en marcha, si tu programa lo tiene", "A tu medida, según lo que necesite tu empresa"] },
        { fila: "Tiempo hasta que funciona", valores: ["Ya funciona", "Depende del proveedor del programa", "Depende de lo que necesites: lo vemos contigo antes de empezar"] },
      ],
    },
    // Precio a medida (30-12-2026): sin cifras publicadas hasta que Juanfra las decida
    precio: "A la medida de tu empresa: el precio depende de lo que necesites. Cuéntanos cómo trabajáis y te preparamos una propuesta, sin compromiso.",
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
        { fila: "Tiempo de implantación", valores: ["Ninguno: ya lo usas", "Dar de alta a cada técnico, instalar la app y enseñarle a usarla", "Depende de lo que necesites, y los técnicos no tienen que aprender nada nuevo"] },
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
    // Precio a medida (30-12-2026): sin cifras publicadas hasta que Juanfra las decida
    precio: "A la medida de tu empresa: el precio depende de lo que necesites. Cuéntanos cómo trabajáis y te preparamos una propuesta, sin compromiso.",
  },
  {
    slug: "analista-de-negocio",
    nombre: "Analista de negocio",
    sector: "Cualquier empresa",
    titulo: "Cada mes, dónde ganas y dónde pierdes dinero",
    tituloSeo: "Analista de negocio con IA para pymes",
    descripcionSeo:
      "Un agente de IA lee tus facturas y tus ventas y te dice cada mes dónde gana y dónde pierde dinero tu empresa, con tres decisiones. Demo para tocar.",
    entrada:
      "Mandas tus facturas, tus ventas y tus gastos por WhatsApp, en Excel, PDF o foto. El agente hace las cuentas y te entrega un informe corto: qué te deja dinero, por dónde se escapa y qué tres cosas haría este mes. Elige tu tipo de negocio y míralo.",
    resumen: "Cada mes, dónde gana y dónde pierde dinero tu empresa, con tres decisiones.",
    captura: "/capturas/analista-de-negocio.webp",
    funciones: [
      { titulo: "Por dónde se va el dinero", texto: "De lo que entra a lo que te queda, en un dibujo que se entiende de un vistazo. En rojo, el gasto que podrías evitar." },
      { titulo: "Fugas con su cuenta", texto: "Horas sin facturar, citas falladas, proveedores que suben… Cada fuga se abre hasta la cuenta de la que sale." },
      { titulo: "Tres decisiones, tú eliges", texto: "Activa las que aplicarías y mira cómo cambia tu beneficio. El agente propone y tú decides." },
      { titulo: "Avisos el mismo día", texto: "Una subida de precio, una factura repetida o un cobro que se retrasa no esperan al informe del mes." },
      { titulo: "Pregúntale por tus números", texto: "¿Quién me debe? ¿En qué gasto más? Contesta con la cifra y de dónde sale. Si no lo sabe, lo dice." },
      { titulo: "Informe en una página", texto: "Para llevarlo a la gestoría o mandárselo a tu socio, en PDF." },
      { titulo: "Prueba con tus cifras", texto: "Escribe cinco números de un mes y mira qué te queda y cuánto tienes que vender para no perder. Se calcula en tu navegador: no se envía nada." },
    ],
    simulado: "Empresas, cifras y documentos inventados. El asistente contesta con respuestas preparadas para la demo y no se envía nada a nadie.",
    whatsapp: "Hola, he visto el analista de negocio y quiero saber dónde se me va el dinero.",
    tituloFunciones: "Lo que vas a poder tocar",
    preguntas: [
      { p: "¿Sirve para mi tipo de negocio?", r: "Sí. El análisis es el mismo para cualquier empresa y se añaden los indicadores de tu sector. En la demo puedes ver restaurante, taller, tienda, transporte, clínica, peluquería, reformas, gimnasio, inmobiliaria y asesoría, o escribir el tuyo." },
      { p: "¿Sustituye a mi gestoría?", r: "No. La contabilidad y los impuestos siguen siendo cosa de tu gestoría. Esto es un informe de gestión, para decidir con tus números delante." },
      { p: "¿Qué tengo que darle?", r: "Ventas, facturas de compra, gastos fijos y coste de personal. Vale Excel, PDF o foto. Si falta algo, el agente te lo pide." },
      { p: "¿Y si la IA se equivoca con las cuentas?", r: "Las cuentas las hace un programa, no la IA. La IA lee los documentos y explica el resultado, y cada cifra se puede seguir hasta su documento." },
      { p: "¿Toma decisiones por mí?", r: "No. No paga, no cambia precios ni escribe a tus proveedores. Te propone qué hacer y tú decides." },
    ],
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
