import { DEMOS } from "@/content/demos";
import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { PLANES_REDES } from "@/content/redes";
import { PLANES_SEO } from "@/content/seo";
import { EMPRESA } from "@/lib/empresa";

// Respuestas sin IA: el chat funciona aunque no haya ninguna IA conectada
// (sin claves o con el tope diario gastado). Busca palabras clave y contesta
// con los mismos datos que enseñan las páginas. Nunca se inventa nada.

const quitarTildes = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Tema = { claves: RegExp; respuesta: () => string };

const lista = (planes: { nombre: string; precio: number }[]) =>
  planes.map((p) => `${p.nombre} ${p.precio} €`).join(", ");

const TEMAS: Tema[] = [
  {
    claves: /\b(persona|humano|alguien|llamar|llamadme|reunion|cita con|hablar con|contactar|presupuesto para mi|telefono de)\b/,
    respuesta: () =>
      `Claro. Puedes escribirnos por WhatsApp o llamarnos al ${EMPRESA.telefono}, mandar un correo a ${EMPRESA.email} o dejarnos tus datos en el [formulario de contacto](/contacto) y te llamamos nosotros.`,
  },
  {
    claves: /\b(hermes|whatsapp|wasap|whats)\b/,
    respuesta: () =>
      `Hermes es nuestro agente de WhatsApp: contesta con tu mismo número a cualquier hora, entiende audios y da, cambia y anula citas. Planes sin IVA y sin permanencia: ${PLANES_HERMES.map((p) => `${p.nombre} ${p.precioMes} €/mes`).join(", ")}. Si ya usas WhatsApp Business, puedes probarlo ${HERMES_TARIFAS.diasPrueba} días gratis. Todo en [la página de Hermes](/agente-whatsapp-ia).`,
  },
  {
    claves: /\b(seo|google|posicionamiento|posicionar|buscador|maps|geo|chatgpt)\b/,
    respuesta: () =>
      `Tenemos cuatro planes de SEO, al mes y sin IVA: ${lista(PLANES_SEO)}. Sin permanencia, y te hacemos una revisión gratis de tu web en 48 horas laborables. Míralos en [posicionamiento SEO](/posicionamiento-seo).`,
  },
  {
    claves: /\b(redes|instagram|facebook|tiktok|linkedin|community|publicaciones|stories|reels)\b/,
    respuesta: () =>
      `Llevamos tus redes de principio a fin y tú solo apruebas el calendario. Cinco planes al mes, sin IVA: ${lista(PLANES_REDES)}. Tienen permanencia de 3 meses. Detalles en [redes sociales](/gestion-de-redes-sociales).`,
  },
  {
    claves: /\b(por que tu|diferenciar|diferenciacion|diferenciarme|branding|propuesta de valor|marca premium|placa|lo real no se copia)\b/,
    respuesta: () =>
      "Nuestro porqué es «Lo real no se copia»: buscamos el porqué de tu negocio, lo resumimos en una frase y lo grabamos en una placa numerada para tu local, y esa frase va también en tu web, tu WhatsApp y tus redes. Con «¿Por qué tú?» lo hacemos contigo: una hora juntos, leemos tus reseñas y te comparamos con hasta cinco competidores. Cuéntanos tu negocio por WhatsApp y te contamos cómo sería en tu caso.",
  },
  {
    claves: /\b(app|apps|aplicacion|aplicaciones|app store|google play|play store)\b/,
    respuesta: () =>
      "Hacemos apps para el móvil (App Store y Google Play), apps web que se instalan sin pasar por la tienda y programas a medida para tu empresa, con IA dentro si te sirve. Cada app se presupuesta: mira ejemplos para tocar en [desarrollo de apps](/desarrollo-de-apps).",
  },
  {
    claves: /\b(web|pagina web|3d|diseno web|tienda online|dominio)\b/,
    respuesta: () =>
      "Hacemos páginas web a medida con 3D y movimiento, adaptadas al móvil y conectadas a tu WhatsApp. Cada web se presupuesta y está lista en una semana como máximo. Mira los ejemplos en [páginas web 3D](/paginas-web-3d).",
  },
  {
    claves: /\b(llamada|llamadas|telefono|recepcion|centralita|coger el telefono)\b/,
    respuesta: () =>
      "El agente de llamadas coge el teléfono cuando tú no puedes, entiende para qué llaman, te deja la ficha hecha y da cita o te avisa. Se presupuesta según tu negocio y las llamadas que recibes: [agente de llamadas](/agente-de-llamadas).",
  },
  {
    claves: /\b(restaurante|bar|carta|comandas|camarero)\b/,
    respuesta: () => `Tenemos una demo para restaurantes: carta QR, pedidos a cocina, sala y pago en la mesa. Tócala en [IA para restaurantes](/ia-para-restaurantes).`,
  },
  {
    claves: /\b(cocina|cocinas|muebles|reforma)\b/,
    respuesta: () => "Para estudios de cocinas tenemos Scila Cocinas: tres propuestas con plano, 3D, imágenes y presupuesto. Pruébala en [la demo de cocinas](/cocinas).",
  },
  {
    claves: /\b(concesionario|coches|taller|itv)\b/,
    respuesta: () =>
      "Para concesionarios y talleres, el agente contesta por WhatsApp y teléfono, agenda pruebas y citas de taller y deja la ficha a tu comercial: [IA para concesionarios](/ia-para-concesionarios).",
  },
  {
    claves: /\b(fichaje|fichajes|nomina|nominas|turnos|cuadrante|horario laboral|rrhh)\b/,
    respuesta: () => "Tenemos una demo de control horario, cuadrantes y pre-nómina con IA: [fichajes y nóminas](/fichaje-y-nominas).",
  },
  {
    claves: /\b(factura|facturas|albaran|presupuestos|stock|pales|europalets|papeleo|a medida|proceso)\b/,
    respuesta: () =>
      "Para tareas que se repiten (presupuestos, facturas, albaranes, palés…) hacemos agentes a medida, presupuestados según la tarea. Te lo explicamos en [agentes a medida](/optimizacion-de-procesos-con-ia).",
  },
  {
    claves: /\b(demo|demos|ejemplo|probar|ver como)\b/,
    respuesta: () => `Puedes tocar estas demos: ${DEMOS.map((d) => `[${d.nombre}](/${d.slug})`).join(", ")}. Todas están en [demos](/demos).`,
  },
  {
    claves: /\b(precio|precios|cuesta|cuanto|tarifa|caro|barato)\b/,
    respuesta: () =>
      `Hermes (WhatsApp) va desde ${PLANES_HERMES[0].precioMes} €/mes, el SEO desde ${PLANES_SEO[0].precio} €/mes y las redes desde ${PLANES_REDES[0].precio} €/mes, todo sin IVA. El agente de llamadas, los agentes a medida y las webs 3D se presupuestan. ¿Qué te interesa?`,
  },
  {
    claves: /\b(donde|lorca|murcia|oficina|ubicacion|espana|remoto)\b/,
    respuesta: () =>
      "Estamos en Lorca (Murcia). Con negocios de Lorca y la Región de Murcia podemos vernos en persona; con el resto de España y otros países trabajamos en remoto: videollamada, WhatsApp y correo.",
  },
  {
    claves: /\b(ia|inteligencia|agente|robot|eres|quien eres|como funciona)\b/,
    respuesta: () =>
      "Un agente de IA es como un empleado digital: contesta a tus clientes, apunta citas o hace papeleo con la información de tu negocio, y te pasa lo que necesita a una persona. Siempre dice que es una IA. Yo misma soy la asistente de IA de esta web.",
  },
  {
    claves: /\b(hola|buenas|buenos dias|buenas tardes)\b/,
    respuesta: () => "¡Hola! Cuéntame a qué se dedica tu negocio o qué te quita tiempo, y te digo qué podría hacer un agente de Scila por ti.",
  },
];

export function respuestaLocal(texto: string) {
  const t = quitarTildes(texto);
  for (const tema of TEMAS) if (tema.claves.test(t)) return tema.respuesta();
  return `Eso no lo tengo en mis notas y prefiero no inventármelo. Te lo contesta el equipo: escríbenos por WhatsApp al ${EMPRESA.telefono} o déjanos tus datos en el [formulario](/contacto).`;
}
