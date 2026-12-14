import type { Metadata } from "next";
import Link from "next/link";
import { MovilChat, type LineaChat } from "@/components/escenas/Escenas";
import { BandaFinal, Encabezado, JsonLd, LogoFondo, Pasos, Preguntas, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { CabeceraNoche } from "@/components/zonas/CabeceraNoche";
import { SiluetaMurcia } from "@/components/zonas/SiluetaMurcia";
import { PLANES_HERMES } from "@/content/hermes";
import { PLANES_REDES } from "@/content/redes";
import { PLANES_SEO } from "@/content/seo";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Página local de la Región de Murcia (palabras 2 a 5 del mapa SEO: «agencia
// ia murcia», «agentes de ia murcia», «empresa inteligencia artificial
// murcia»…). Texto distinto del de Lorca. Sede en Lorca, sin oficina abierta
// al público y sin calle. Sin clientes ni casos: el chat es un ejemplo
// inventado y va marcado.

const RUTA = "/agencia-ia-murcia";

const DESDE_HERMES = Math.min(...PLANES_HERMES.map((p) => p.precioMes));
const DESDE_SEO = Math.min(...PLANES_SEO.map((p) => p.precio));
const DESDE_REDES = Math.min(...PLANES_REDES.map((p) => p.precio));

export const metadata: Metadata = metadatosDePagina({
  titulo: "Agencia de IA en Murcia: agentes para empresas",
  descripcion:
    "Agentes de IA para empresas de la Región de Murcia: WhatsApp, llamadas y tareas que se repiten. Vamos en persona a Murcia, Cartagena y toda la región.",
  ruta: RUTA,
});

const AGENTES = [
  {
    href: "/agente-whatsapp-ia",
    icono: "whatsapp",
    titulo: "Hermes, agente de WhatsApp",
    texto: "Atiende el WhatsApp de tu empresa con tu número: precios, horarios, citas y reservas, también de noche y en festivo.",
    nota: `Desde ${DESDE_HERMES} € al mes, sin IVA y sin permanencia`,
  },
  {
    href: "/agente-de-llamadas",
    icono: "telefono",
    titulo: "Agente de llamadas",
    texto: "Atiende el teléfono con el nombre de tu empresa, entiende para qué llaman y da cita o te deja el aviso.",
    nota: "Se presupuesta según las llamadas que recibes",
  },
  {
    href: "/optimizacion-de-procesos-con-ia",
    icono: "engranaje",
    titulo: "Agentes a medida",
    texto: "Estudiamos una tarea que tu equipo repite y preparamos un agente solo para ella: pedidos, albaranes, presupuestos.",
    nota: "Se presupuesta según la tarea",
  },
];

const EXTRAS = [
  {
    href: "/posicionamiento-seo",
    icono: "lupa",
    titulo: "SEO local y GEO",
    texto: "Que tu empresa salga en Google, en Google Maps y en las respuestas de ChatGPT cuando buscan en tu zona.",
    nota: `Desde ${DESDE_SEO} € al mes, sin IVA`,
  },
  {
    href: "/gestion-de-redes-sociales",
    icono: "corazon",
    titulo: "Gestión de redes",
    texto: "Publicamos por ti en Instagram, Facebook, TikTok, LinkedIn y Google con un calendario que apruebas.",
    nota: `Desde ${DESDE_REDES} € al mes, sin IVA`,
  },
  {
    href: "/paginas-web-3d",
    icono: "cubo",
    titulo: "Webs en 3D",
    texto: "Una web con movimiento que funciona en el móvil y lleva al cliente a tu WhatsApp.",
    nota: "Lista en una semana como máximo",
  },
];

// Municipios de la región: vamos en persona a todos
const MUNICIPIOS = [
  "Murcia",
  "Cartagena",
  "Lorca",
  "Molina de Segura",
  "Alcantarilla",
  "Torre-Pacheco",
  "San Javier",
  "Águilas",
  "Mazarrón",
  "Totana",
  "Alhama de Murcia",
  "Puerto Lumbreras",
  "Caravaca de la Cruz",
  "Cieza",
  "Yecla",
  "Jumilla",
];

const SECTORES = [
  { titulo: "Hostelería y turismo", texto: "Reservas y preguntas de clientes por WhatsApp, en la ciudad y en la costa.", href: "/ia-para-restaurantes", icono: "plato" },
  { titulo: "Agroalimentaria y almacenes", texto: "Albaranes, palés y pedidos que hoy se pasan a mano de un papel a otro.", href: "/optimizacion-de-procesos-con-ia", icono: "documento" },
  { titulo: "Concesionarios y talleres", texto: "Pruebas de conducción, citas de taller y avisos al comercial.", href: "/ia-para-concesionarios", icono: "coche" },
  { titulo: "Inmobiliarias", texto: "Quien pregunta por un piso a las once de la noche recibe respuesta y una visita.", href: "/agente-whatsapp-ia", icono: "edificio" },
  { titulo: "Clínicas y centros de estética", texto: "Citas, cambios y recordatorios por WhatsApp y por teléfono.", href: "/agente-de-llamadas", icono: "persona" },
  { titulo: "Empresas con turnos", texto: "Fichajes, cuadrantes y pre-nómina para la asesoría.", href: "/fichaje-y-nominas", icono: "reloj" },
];

const PASOS = [
  { titulo: "Nos cuentas", texto: "Por WhatsApp, por teléfono o en una visita a tu empresa: qué se queda sin contestar y qué tareas os quitan más tiempo." },
  { titulo: "Lo ves funcionando", texto: "Te enseñamos la demo de tu sector con datos de ejemplo, para que decidas viendo cómo trabaja." },
  { titulo: "Lo conectamos", texto: "A tu WhatsApp, tu teléfono o tus programas, y lo probamos con conversaciones reales antes de abrirlo a clientes." },
  { titulo: "Lo afinamos", texto: "Las primeras semanas revisamos contigo las conversaciones y ajustamos lo que haga falta." },
];

const FAQ = [
  {
    p: "¿Tenéis oficina en Murcia?",
    r: "Nuestra sede está en Lorca y no tenemos oficina abierta al público. Vamos nosotros a tu empresa en cualquier municipio de la Región de Murcia, o hablamos por videollamada, WhatsApp o teléfono.",
  },
  {
    p: "¿A qué zonas de la región vais en persona?",
    r: "A toda la Región de Murcia: Murcia, Cartagena, Lorca, Molina de Segura, la costa, el Altiplano, el Noroeste y la Vega del Segura. Fuera de la región trabajamos en remoto, con toda España y con otros países.",
  },
  {
    p: "¿Cuánto cuesta un agente de IA para mi empresa?",
    r: `Hermes, el agente de WhatsApp, empieza en ${DESDE_HERMES} € al mes sin IVA, sin permanencia y con 15 días de prueba gratis. El agente de llamadas y los agentes a medida se presupuestan según el volumen y la tarea.`,
  },
  {
    p: "¿Puedo verlo funcionar antes de contratar?",
    r: "Sí. Tenemos demos por sector con datos de ejemplo que puedes abrir desde la web, y te enseñamos la de tu sector en la primera conversación.",
  },
  {
    p: "¿Qué pasa si el agente no sabe contestar algo?",
    r: "Contesta con la información que le das. Si no la tiene, te pasa la conversación con un resumen para que contestes tú o alguien de tu equipo.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Agencia de inteligencia artificial en la Región de Murcia",
      serviceType: "Agentes de inteligencia artificial para empresas",
      provider: PROVEEDOR_SCHEMA,
      areaServed: [
        { "@type": "AdministrativeArea", name: "Región de Murcia" },
        { "@type": "City", name: "Murcia" },
        { "@type": "City", name: "Cartagena" },
        { "@type": "City", name: "Lorca" },
      ],
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Agencia de IA en Murcia", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ),
  ],
};

const LINEAS_CHAT: LineaChat[] = [
  { de: "cliente", texto: "Buenas noches, ¿el piso cerca de la playa se puede ver este sábado?", hora: "23:08" },
  { de: "agente", texto: "Sí. Tengo hueco a las 11:00 o a las 12:30. ¿Cuál te viene mejor?", hora: "23:08" },
  { de: "cliente", texto: "A las 11", hora: "23:09" },
  { de: "agente", texto: "Apuntado. Te mando la ubicación y el viernes te lo recuerdo.", hora: "23:09" },
];

export default function AgenciaMurcia() {
  return (
    <>
      <JsonLd datos={SCHEMA} />

      {/* Cabecera: Murcia de noche, cuando tu empresa cierra y el agente sigue */}
      <section id="murcia-noche" className="relative overflow-hidden bg-night text-night-ink">
        <CabeceraNoche id="murcia-noche" />
        <div className="contenedor relative grid items-center gap-12 pt-14 md:pt-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-semibold text-[#b9a8ff]">Región de Murcia</p>
            <h1 className="titular mt-5 text-[clamp(2.6rem,5.6vw,4.6rem)]">
              Agencia de IA en Murcia, <span className="text-[#b9a8ff]">para toda la región.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.15rem] leading-relaxed text-night-muted">
              Somos una agencia de inteligencia artificial de la Región de Murcia, con sede en Lorca. Creamos agentes que atienden el WhatsApp y el teléfono de tu empresa y hacen las tareas repetitivas. Vamos en persona a Murcia, Cartagena, Molina o donde esté tu negocio.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={enlaceWhatsApp("Hola, tengo una empresa en la Región de Murcia y quiero ver qué puede hacer la IA por ella.")} target="_blank" rel="noopener" className="boton boton-whatsapp">
                <Icono nombre="whatsapp" />
                Escríbenos por WhatsApp
              </a>
              <a href={ENLACE_TELEFONO} className="boton boton-contorno-noche">
                <Icono nombre="telefono" />
                <span className="num">{EMPRESA.telefono}</span>
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.95rem] text-night-muted">
              {["En persona en toda la región", "Demo de tu sector antes de decidir", "Hermes: 15 días gratis"].map((d) => (
                <li key={d} className="inline-flex items-center gap-2">
                  <Icono nombre="check" className="h-4.5 w-4.5 text-[#4fd1a1]" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <figure className="relative mx-auto w-full max-w-[21rem] lg:-mb-16">
            <MovilChat negocio="Inmobiliaria del ejemplo" iniciales="IE" lineas={LINEAS_CHAT} className="mx-auto" />
            <div className="relative z-10 -mt-5 ml-auto w-[min(16.5rem,86%)] -rotate-2 rounded-2xl bg-[#ece6ff] p-4 text-[#1e1350] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)] sm:-mr-8">
              <p className="text-[0.75rem] font-semibold text-[#5a16e8]">Para ti · Scila, 08:00</p>
              <p className="mt-1 text-[0.95rem] leading-snug">Anoche preguntaron 3 personas por pisos. Una visita, el sábado a las 11:00, ya está en tu agenda.</p>
            </div>
            <figcaption className="mt-3 text-center text-[0.8125rem] text-night-muted">Ejemplo con datos inventados</figcaption>
          </figure>
        </div>
        <SiluetaMurcia className="relative h-[150px] md:h-[230px]" />
      </section>

      <Seccion id="servicios">
        <Encabezado
          titulo="Agentes de IA para empresas de Murcia."
          entrada="Tres formas de quitarle trabajo a tu equipo y, si quieres, lo necesario para que los clientes te encuentren: Google, redes y web."
        />
        <ul className="mt-12 grid gap-5 lg:grid-cols-3">
          {AGENTES.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group flex h-full flex-col rounded-3xl border border-line bg-raised p-7 transition-colors hover:border-brand motion-reduce:transition-none"
              >
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white">
                  <Icono nombre={s.icono} />
                </span>
                <span className="h3 mt-6 block">{s.titulo}</span>
                <span className="mt-2 block text-muted">{s.texto}</span>
                <span className="mt-auto flex items-end justify-between gap-4 pt-6">
                  <span className="text-sm font-semibold text-brand-ink dark:text-brand-strong">{s.nota}</span>
                  <Icono nombre="flecha" className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand motion-reduce:transition-none" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-16 font-semibold">Para que te encuentren</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {EXTRAS.map((s) => (
            <li key={s.href}>
              <Link href={s.href} className="group grid min-h-11 grid-cols-[2.75rem_1fr_auto] items-center gap-x-4 gap-y-1 py-5">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                  <Icono nombre={s.icono} />
                </span>
                <span>
                  <span className="block font-semibold">{s.titulo}</span>
                  <span className="block text-muted">{s.texto}</span>
                  <span className="mt-1 block text-sm font-semibold text-brand-ink sm:hidden dark:text-brand-strong">{s.nota}</span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="hidden text-right text-sm font-semibold text-brand-ink sm:block dark:text-brand-strong">{s.nota}</span>
                  <Icono nombre="flecha" className="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand motion-reduce:transition-none" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="region" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="h2">En persona, en toda la Región de Murcia.</h2>
            <p className="entrada mt-5">
              Salimos desde Lorca y vamos a tu empresa esté donde esté: la capital, el Campo de Cartagena, la costa, el Altiplano o el Noroeste. Fuera de la región trabajamos en remoto con toda España y con otros países.
            </p>
            <p className="mt-6 text-muted">
              ¿Tu negocio está en Lorca o en el Guadalentín? Mira la <Link href="/agencia-ia-lorca" className="enlace">agencia de IA en Lorca</Link>.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2.5" aria-label="Municipios a los que vamos en persona">
            {MUNICIPIOS.map((m) => (
              <li
                key={m}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.95rem] ${
                  m === "Lorca" ? "border-brand bg-brand font-semibold text-white" : "border-line bg-raised"
                }`}
              >
                <Icono nombre="ubicacion" className={`h-4 w-4 ${m === "Lorca" ? "text-white" : "text-brand"}`} />
                {m}
                {m === "Lorca" && <span className="text-[0.8rem] font-normal text-white/80">· sede</span>}
              </li>
            ))}
            <li className="inline-flex min-h-11 items-center rounded-full border border-dashed border-line px-4 text-[0.95rem] text-muted">y el resto de la región</li>
          </ul>
        </div>
      </Seccion>

      <Seccion id="sectores">
        <Encabezado
          titulo="Sectores de la región en los que encaja."
          entrada="Algunos sectores de la región y lo que haría un agente en cada uno. Se adapta a cómo trabaja tu empresa."
        />
        <ul className="mt-12 grid gap-x-12 border-t border-line sm:grid-cols-2">
          {SECTORES.map((s) => (
            <li key={s.titulo} className="border-b border-line">
              <Link href={s.href} className="group grid min-h-11 grid-cols-[2.75rem_1fr_auto] items-start gap-4 py-6">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                  <Icono nombre={s.icono} />
                </span>
                <span>
                  <span className="block font-semibold">{s.titulo}</span>
                  <span className="mt-1 block text-muted">{s.texto}</span>
                </span>
                <Icono nombre="flecha" className="mt-3 h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-brand motion-reduce:transition-none" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-muted">
          ¿Quieres verlo antes? Abre las <Link href="/demos" className="enlace">demos por sector</Link>, con datos de ejemplo.
        </p>
      </Seccion>

      <Seccion tono="noche" className="relative overflow-hidden">
        <LogoFondo />
        <div className="relative">
          <h2 className="h2 max-w-3xl">Así lo ponemos en marcha.</h2>
          <p className="mt-5 max-w-2xl text-[1.1rem] text-night-muted">
            Cuatro pasos. Tu equipo sigue con su WhatsApp, su teléfono y sus programas de siempre.
          </p>
          <Pasos pasos={PASOS} tono="noche" />
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ} />

      <BandaFinal
        titulo="¿Tu empresa está en la Región de Murcia? Hablamos."
        texto="Escríbenos por WhatsApp y te contesta Hermes, nuestro propio agente. Si te encaja, vamos a verte y te enseñamos la demo de tu sector."
        mensajeWhatsApp="Hola, tengo una empresa en la Región de Murcia y quiero ver qué puede hacer la IA por ella."
        boton="Escribir por WhatsApp"
      />
    </>
  );
}
