import type { IdTema, Proceso } from "./esquema";

// Hueco del subtítulo, bajo el titular de la sección (Discovery.tsx): con
// el mapa formado, la experiencia escribe ahí el proceso elegido
export const ID_CONTEXTO = "intelligent-contexto";

// Los seis procesos de Scila Intelligent (fase A, sin IA): el mapa de cada
// uno y sus dos ejemplos (el camino principal y el alternativo). Son
// ejemplos con datos ficticios, nunca resultados reales. Se validan con Zod
// al compilar la página (ver Discovery.tsx). Lo que ocurre en la escena de
// cada ejemplo está en escenarios/.

// En el orden de ID_TEMAS. Las descripciones son las de la referencia
// (docs/referencias/scila-intelligent-seda.html).
export const PROCESOS: Proceso[] = [
  {
    id: "atencion-cliente",
    nombre: "Atención al cliente",
    descripcion: "Responde los mensajes de tus clientes al momento y pasa a tu equipo solo lo importante.",
    beneficio:
      "Las preguntas de siempre se responden al momento, a cualquier hora, y tu equipo solo dedica su tiempo a los casos que de verdad lo necesitan.",
    ejemplos: ["Consulta habitual", "Caso delicado"],
    mapa: {
      nodos: [
        { id: "a", icono: "mensaje", titulo: "Llega el mensaje", subtitulo: "WhatsApp, web o correo", detalle: "Las consultas llegan por el canal que el cliente prefiera y se recogen en un único sitio, sin perder ninguna." },
        { id: "b", icono: "cerebro", titulo: "La IA lo interpreta", subtitulo: "Entiende qué necesita", detalle: "Entiende la pregunta aunque esté mal escrita y detecta qué pide el cliente: aquí, una cita para mañana." },
        { id: "c", icono: "decision", titulo: "Elige el camino", subtitulo: "Y detecta lo que falta", detalle: "Decide si puede resolverlo sola o si debe pasarlo a una persona, y detecta qué dato falta para avanzar. Las reglas las defines tú." },
        { id: "d", icono: "rayo", titulo: "Responde al momento", subtitulo: "Con la información de tu empresa", detalle: "Contesta al instante con tus propios textos, servicios y horarios, y pregunta lo que falta." },
        { id: "e", icono: "persona", titulo: "Pasa a tu equipo", subtitulo: "Con todo el contexto", detalle: "Los casos delicados pasan a una persona del equipo con la conversación resumida, para que no tenga que volver a preguntar.", alternativo: true },
        { id: "f", icono: "check", titulo: "Cliente atendido", subtitulo: "Sin esperas", detalle: "Cada conversación queda atendida y registrada, sea cual sea el camino que haya seguido." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "c" },
        { desde: "c", hasta: "d", rama: "Consulta habitual" },
        { desde: "c", hasta: "e", rama: "Caso delicado" },
        { desde: "d", hasta: "f" },
        { desde: "e", hasta: "f" },
      ],
    },
  },
  {
    id: "gestion-citas",
    nombre: "Gestión de citas",
    descripcion: "Agenda, confirma y recuerda las citas sin que tengas que llamar a nadie.",
    beneficio:
      "Tus clientes reservan solos, cuando les viene bien, y tu agenda se mantiene ordenada sin llamadas ni mensajes de ida y vuelta.",
    ejemplos: ["Hay hueco", "Sin hueco"],
    mapa: {
      nodos: [
        { id: "a", icono: "mensaje", titulo: "Piden una cita", subtitulo: "Con sus propias palabras", detalle: "El cliente pide cita como lo haría con una persona, por WhatsApp, la web o el correo." },
        { id: "b", icono: "cerebro", titulo: "Entiende la petición", subtitulo: "Día, franja y servicio", detalle: "Identifica qué día y a qué hora le viene bien, y cualquier detalle importante." },
        { id: "c", icono: "buscar", titulo: "Busca hueco", subtitulo: "En tu agenda", detalle: "Consulta la disponibilidad en tu calendario y encuentra las franjas libres, sin dobles reservas." },
        { id: "d", icono: "calendario", titulo: "Reserva la cita", subtitulo: "Queda en tu calendario", detalle: "Elige la franja que encaja y la apunta en tu agenda al momento." },
        { id: "e", icono: "alternativa", titulo: "Propone otra hora", subtitulo: "Las opciones más cercanas", detalle: "Si no hay hueco, ofrece las alternativas más próximas hasta encontrar una que encaje.", alternativo: true },
        { id: "f", icono: "campana", titulo: "Confirma y recuerda", subtitulo: "Aviso antes de la cita", detalle: "El cliente recibe la confirmación y un recordatorio antes de la cita, para que no se le olvide." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "c" },
        { desde: "c", hasta: "d", rama: "Hay hueco" },
        { desde: "c", hasta: "e", rama: "Sin hueco" },
        { desde: "e", hasta: "d" },
        { desde: "d", hasta: "f" },
      ],
    },
  },
  {
    id: "tareas-administrativas",
    nombre: "Tareas administrativas",
    descripcion: "Pasa los datos de un programa a otro sin copiar nada a mano.",
    beneficio:
      "Las tareas repetitivas se hacen solas, de principio a fin, y tú solo intervienes cuando algo no cuadra.",
    ejemplos: ["Todo correcto", "Algo no cuadra"],
    mapa: {
      nodos: [
        { id: "a", icono: "tarea", titulo: "Entra la tarea", subtitulo: "Programada o por correo", detalle: "La tarea llega sola: porque toca según el calendario o porque alguien la pide por correo." },
        { id: "b", icono: "cerebro", titulo: "Entiende qué hacer", subtitulo: "Y la divide en pasos", detalle: "Interpreta la tarea y la convierte en una lista de pasos concretos." },
        { id: "c", icono: "rayo", titulo: "La ejecuta", subtitulo: "En tus programas", detalle: "Hace cada paso en las herramientas que ya usas, sin que nadie tenga que teclear nada." },
        { id: "d", icono: "decision", titulo: "Lo comprueba", subtitulo: "¿Todo cuadra?", detalle: "Revisa el resultado antes de darlo por bueno." },
        { id: "v", icono: "persona", titulo: "Te avisa", subtitulo: "Solo si algo no cuadra", detalle: "Si encuentra algo raro, te lo enseña para que decidas en un momento.", alternativo: true },
        { id: "e", icono: "check", titulo: "La marca como hecha", subtitulo: "Y lo deja anotado", detalle: "La tarea queda completada y registrada, para que siempre sepas qué se ha hecho y cuándo." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "c" },
        { desde: "c", hasta: "d" },
        { desde: "d", hasta: "e", rama: "Todo correcto" },
        { desde: "d", hasta: "v", rama: "Algo no cuadra" },
        { desde: "v", hasta: "e" },
      ],
    },
  },
  {
    id: "documentacion",
    nombre: "Documentación",
    descripcion: "Lee contratos y albaranes, saca lo importante y los archiva donde toca.",
    beneficio:
      "Cada documento se lee, se registra y se archiva solo, y tu equipo deja de copiar datos a mano.",
    ejemplos: ["Todo claro", "Falta algo"],
    mapa: {
      nodos: [
        { id: "a", icono: "documento", titulo: "Llega el documento", subtitulo: "Correo, web o carpeta", detalle: "Facturas, contratos o albaranes llegan por los canales habituales." },
        { id: "b", icono: "cerebro", titulo: "La IA lo lee", subtitulo: "Entiende qué documento es", detalle: "Reconoce el tipo de documento aunque cada empresa use un formato distinto." },
        { id: "c", icono: "extraer", titulo: "Extrae los datos", subtitulo: "Emisor, fecha y referencia", detalle: "Localiza los datos importantes dentro del documento." },
        { id: "d", icono: "decision", titulo: "Comprueba los datos", subtitulo: "¿Está todo claro?", detalle: "Verifica que no falte nada y que cada dato tenga sentido." },
        { id: "r", icono: "persona", titulo: "Lo pasa a revisión", subtitulo: "Solo si falta algo", detalle: "Si un dato no está claro, te muestra el documento y su propuesta para que confirmes con un clic.", alternativo: true },
        { id: "e", icono: "carpeta", titulo: "Lo registra y archiva", subtitulo: "Con el nombre correcto", detalle: "Los datos pasan a tu registro y el archivo se guarda en su carpeta, con un nombre ordenado." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "c" },
        { desde: "c", hasta: "d" },
        { desde: "d", hasta: "e", rama: "Todo claro" },
        { desde: "d", hasta: "r", rama: "Falta algo" },
        { desde: "r", hasta: "e" },
      ],
    },
  },
  {
    id: "ventas",
    nombre: "Ventas",
    descripcion: "Prepara presupuestos y hace el seguimiento de cada cliente por ti.",
    beneficio:
      "Cada posible cliente recibe respuesta al momento y ninguna oportunidad se queda olvidada en la bandeja de entrada.",
    ejemplos: ["Quiere información", "Quiere hablar ya"],
    mapa: {
      nodos: [
        { id: "a", icono: "mensaje", titulo: "Llega un interesado", subtitulo: "Desde la web o WhatsApp", detalle: "Un posible cliente pregunta por tus productos o servicios." },
        { id: "b", icono: "cerebro", titulo: "Detecta su interés", subtitulo: "Qué busca y qué necesita", detalle: "Identifica el producto que le interesa y en qué punto está." },
        { id: "c", icono: "decision", titulo: "Decide el siguiente paso", subtitulo: "Según lo que pide", detalle: "Distingue a quien quiere información de quien quiere hablar ya con alguien." },
        { id: "d", icono: "enviar", titulo: "Envía la información", subtitulo: "Y propone una llamada", detalle: "Le responde con la información adecuada y le propone el siguiente paso." },
        { id: "e", icono: "persona", titulo: "Avisa a tu comercial", subtitulo: "Con todo el contexto", detalle: "Si quiere hablar ya, tu comercial recibe el contacto con la conversación resumida.", alternativo: true },
        { id: "f", icono: "grafico", titulo: "Registra la oportunidad", subtitulo: "Con su seguimiento", detalle: "La oportunidad queda abierta en tu lista, con su siguiente paso claro. Todavía no es una venta: es un contacto bien atendido." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "c" },
        { desde: "c", hasta: "d", rama: "Quiere información" },
        { desde: "c", hasta: "e", rama: "Quiere hablar ya" },
        { desde: "d", hasta: "f" },
        { desde: "e", hasta: "f" },
      ],
    },
  },
  {
    id: "procesos-internos",
    nombre: "Procesos internos",
    descripcion: "Avisa a quien toca y lleva las aprobaciones sin perseguir a nadie.",
    beneficio:
      "Las solicitudes del equipo llegan solas a quien corresponde y cada persona sabe en todo momento en qué punto está la suya.",
    ejemplos: ["Material de trabajo", "Gasto especial"],
    mapa: {
      nodos: [
        { id: "a", icono: "documento", titulo: "Llega la solicitud", subtitulo: "Formulario o mensaje", detalle: "Cualquier persona del equipo hace su solicitud: material, vacaciones, compras…" },
        { id: "b", icono: "cerebro", titulo: "La IA la revisa", subtitulo: "Y decide a quién va", detalle: "Comprueba que está completa, que cumple vuestras normas y a qué departamento le toca." },
        { id: "p", icono: "persona", titulo: "Pide aprobación", subtitulo: "Si es un gasto especial", detalle: "Las solicitudes que lo necesitan pasan antes por el responsable, que aprueba con un clic.", alternativo: true },
        { id: "d", icono: "equipo", titulo: "Se asigna a su equipo", subtitulo: "Al responsable adecuado", detalle: "La solicitud llega directamente a la persona que debe resolverla: material a IT, viajes a Administración…" },
        { id: "e", icono: "campana", titulo: "Avisa a cada parte", subtitulo: "Responsable y solicitante", detalle: "El responsable sabe que tiene trabajo y quien lo pidió sabe en qué punto está." },
        { id: "f", icono: "check", titulo: "Solicitud resuelta", subtitulo: "Y registrada", detalle: "Todo queda apuntado, de principio a fin." },
      ],
      enlaces: [
        { desde: "a", hasta: "b" },
        { desde: "b", hasta: "d", rama: "Material de trabajo" },
        { desde: "b", hasta: "p", rama: "Gasto especial" },
        { desde: "p", hasta: "d" },
        { desde: "d", hasta: "e" },
        { desde: "e", hasta: "f" },
      ],
    },
  },
];

export function procesoPorId(id: IdTema) {
  return PROCESOS.find((proceso) => proceso.id === id) ?? PROCESOS[0];
}

// Texto libre: se elige la demostración más parecida por palabras clave.
// Si ninguna encaja, las tareas administrativas con el texto del visitante
// como tarea.
// Cada palabra cuenta al principio de una palabra del texto: «inventario»
// no es una venta ni «solicitar», una cita.
const PALABRAS_CLAVE: [IdTema, RegExp][] = [
  ["gestion-citas", /\b(cita|reserv|agenda|turno)/i],
  ["documentacion", /\b(factura|document|contrato|archiv|pdf|albar)/i],
  ["ventas", /\b(venta|vender|comercial|lead|presupuesto|oportunidad)/i],
  ["procesos-internos", /\b(vacacion|solicitud|aprobaci|emplead|intern|rrhh)/i],
  ["atencion-cliente", /\b(whatsapp|consulta|atenci|soporte|mensaje|pregunta|chat|correo|email)/i],
];

export function procesoParaTexto(texto: string): { proceso: Proceso; tarea: string | null } {
  const encontrado = PALABRAS_CLAVE.find(([, patron]) => patron.test(texto));
  if (encontrado) return { proceso: procesoPorId(encontrado[0]), tarea: null };
  return {
    proceso: procesoPorId("tareas-administrativas"),
    tarea: texto.charAt(0).toUpperCase() + texto.slice(1),
  };
}
