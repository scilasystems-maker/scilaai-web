import type { Metadata } from "next";
import Link from "next/link";
import { MovilChat } from "@/components/escenas/Escenas";
import { BandaFinal, Encabezado, JsonLd, LogoFondo, Pasos, Preguntas, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { CabeceraNoche } from "@/components/zonas/CabeceraNoche";
import { RadarZonas } from "@/components/zonas/RadarZonas";
import { SiluetaLorca } from "@/components/zonas/SiluetaLorca";
import { PLANES_HERMES } from "@/content/hermes";
import { PLANES_REDES } from "@/content/redes";
import { PLANES_SEO } from "@/content/seo";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Página local de Lorca (palabras «agencia ia lorca» e «ia lorca» del mapa SEO).
// Sin calle: en el domicilio de Lorca no se atiende al público y la ficha de
// Google es de empresa de servicios en zona. Sin clientes ni casos: el chat es
// un ejemplo inventado y va marcado.

const RUTA = "/agencia-ia-lorca";

const DESDE_HERMES = Math.min(...PLANES_HERMES.map((p) => p.precioMes));
const DESDE_SEO = Math.min(...PLANES_SEO.map((p) => p.precio));
const DESDE_REDES = Math.min(...PLANES_REDES.map((p) => p.precio));

export const metadata: Metadata = metadatosDePagina({
  titulo: "Agencia de IA en Lorca: agentes para tu negocio",
  descripcion:
    "Agencia de inteligencia artificial en Lorca (Murcia): agentes que contestan tu WhatsApp, cogen tus llamadas y hacen tareas. Vamos a tu negocio.",
  ruta: RUTA,
});

const AGENTES = [
  {
    href: "/agente-whatsapp-ia",
    icono: "whatsapp",
    titulo: "Hermes, agente de WhatsApp",
    texto: "Contesta con tu mismo número a cualquier hora, entiende audios y da citas en tu agenda.",
    nota: `Desde ${DESDE_HERMES} € al mes, sin IVA y sin permanencia`,
  },
  {
    href: "/agente-de-llamadas",
    icono: "telefono",
    titulo: "Agente de llamadas",
    texto: "Coge el teléfono cuando estás atendiendo o con la persiana bajada y te deja la ficha hecha.",
    nota: "Se presupuesta según las llamadas que recibes",
  },
  {
    href: "/optimizacion-de-procesos-con-ia",
    icono: "engranaje",
    titulo: "Agentes a medida",
    texto: "Para la tarea que se repite cada día: presupuestos, facturas, albaranes, reseñas.",
    nota: "Se presupuesta según la tarea",
  },
];

const EXTRAS = [
  {
    href: "/posicionamiento-seo",
    icono: "lupa",
    titulo: "Salir en Google y en Google Maps",
    texto: "Que te encuentren cuando alguien busca lo tuyo en Lorca, también en ChatGPT.",
    nota: `Desde ${DESDE_SEO} € al mes, sin IVA`,
  },
  {
    href: "/gestion-de-redes-sociales",
    icono: "corazon",
    titulo: "Redes sociales",
    texto: "Llevamos tu Instagram, Facebook, TikTok y perfil de Google. Tú apruebas el calendario.",
    nota: `Desde ${DESDE_REDES} € al mes, sin IVA`,
  },
  {
    href: "/paginas-web-3d",
    icono: "cubo",
    titulo: "Páginas web 3D",
    texto: "Con movimiento, adaptadas al móvil y conectadas a tu WhatsApp.",
    nota: "Lista en una semana como máximo",
  },
];

const SECTORES = [
  { titulo: "Bares y restaurantes", texto: "Reservas por WhatsApp, carta QR y pedidos que llegan a cocina.", href: "/ia-para-restaurantes", icono: "plato" },
  { titulo: "Talleres y concesionarios", texto: "Citas de taller y compradores que preguntan por un coche de noche.", href: "/ia-para-concesionarios", icono: "coche" },
  { titulo: "Muebles y estudios de cocinas", texto: "Diseño de la cocina en 3D y presupuesto con vuestras tarifas.", href: "/cocinas", icono: "cocina" },
  { titulo: "Empresas con turnos", texto: "Fichajes, cuadrantes y la pre-nómina para tu asesoría.", href: "/fichaje-y-nominas", icono: "reloj" },
  { titulo: "Clínicas, peluquerías y estética", texto: "Citas, cambios y recordatorios sin coger el teléfono con las manos ocupadas.", href: "/agente-whatsapp-ia", icono: "persona" },
  { titulo: "Asesorías, transporte y almacenes", texto: "Documentos, albaranes y avisos que hoy se pasan a mano.", href: "/optimizacion-de-procesos-con-ia", icono: "documento" },
];

const PASOS = [
  { titulo: "Hablamos", texto: "Por WhatsApp, por teléfono o en tu negocio. Nos cuentas qué se queda sin contestar y qué tareas te quitan más tiempo." },
  { titulo: "Te enseñamos la demo", texto: "Con un ejemplo de tu sector, para que veas cómo contestaría el agente antes de decidir nada." },
  { titulo: "Lo montamos contigo", texto: "Lo conectamos a tu WhatsApp, tu teléfono o tu agenda y lo probamos con conversaciones reales antes de abrirlo a tus clientes." },
  { titulo: "Seguimos cerca", texto: "Revisamos las primeras semanas contigo. Si hace falta cambiar algo, nos escribes y lo ajustamos." },
];

const FAQ = [
  {
    p: "¿Dónde está Scila AI?",
    r: "En Lorca (Murcia). No tenemos oficina abierta al público: vamos nosotros a tu negocio o hablamos por videollamada, WhatsApp o teléfono.",
  },
  {
    p: "¿Venís en persona a mi negocio?",
    r: "Sí, en Lorca, sus pedanías y el resto de la Región de Murcia. Con el resto de España y con otros países lo hacemos todo en remoto.",
  },
  {
    p: "¿Cuánto cuesta un agente de IA?",
    r: `Hermes, el agente de WhatsApp, va desde ${DESDE_HERMES} € al mes sin IVA, sin permanencia, y puedes probarlo 15 días gratis. El agente de llamadas y los agentes a medida se presupuestan según lo que tengan que hacer en tu negocio.`,
  },
  {
    p: "¿Tengo que saber de informática?",
    r: "No. Lo dejamos funcionando nosotros y tú sigues con tu WhatsApp y tu móvil de siempre. Cuando el agente no sabe algo o el cliente pide hablar con una persona, te pasa la conversación con un resumen.",
  },
  {
    p: "¿También hacéis webs, SEO y redes en Lorca?",
    r: `Sí. Páginas web 3D, posicionamiento en Google y Google Maps desde ${DESDE_SEO} € al mes y gestión de redes desde ${DESDE_REDES} € al mes, sin IVA.`,
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Agencia de inteligencia artificial en Lorca",
      serviceType: "Agentes de inteligencia artificial para negocios",
      provider: PROVEEDOR_SCHEMA,
      areaServed: [
        { "@type": "City", name: "Lorca" },
        { "@type": "AdministrativeArea", name: "Región de Murcia" },
      ],
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Agencia de IA en Lorca", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ),
  ],
};

const LINEAS_CHAT = [
  { de: "cliente" as const, texto: "Hola, ¿tenéis hueco el martes para corte y color?", hora: "21:52" },
  { de: "agente" as const, texto: "Sí, el martes a las 10:00 o a las 16:30. ¿Cuál te viene mejor?", hora: "21:52" },
  { de: "cliente" as const, texto: "A las 16:30", hora: "21:53" },
  { de: "agente" as const, texto: "Reservado. El lunes te mando un recordatorio.", hora: "21:53" },
];

export default function AgenciaLorca() {
  return (
    <>
      <JsonLd datos={SCHEMA} />

      {/* Cabecera: Lorca de noche, cuando tu negocio cierra y el agente sigue */}
      <section id="lorca-noche" className="relative overflow-hidden bg-night text-night-ink">
        <CabeceraNoche id="lorca-noche" />
        <div className="contenedor relative grid items-center gap-12 pt-14 md:pt-20 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-sm font-semibold text-[#b9a8ff]">Lorca y el Guadalentín</p>
            <h1 className="titular mt-5 text-[clamp(2.6rem,5.6vw,4.6rem)]">
              Agencia de IA en Lorca, <span className="text-[#b9a8ff]">al lado de tu negocio.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.15rem] leading-relaxed text-night-muted">
              Scila AI es una agencia de Lorca que crea agentes de inteligencia artificial para negocios. Contestan tu WhatsApp, cogen el teléfono cuando no puedes y hacen las tareas que se repiten cada día. Si tu negocio está en Lorca o en la comarca, vamos a verte y lo montamos contigo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={enlaceWhatsApp("Hola, tengo un negocio en Lorca y quiero ver qué puede hacer la IA por él.")} target="_blank" rel="noopener" className="boton boton-whatsapp">
                <Icono nombre="whatsapp" />
                Escríbenos por WhatsApp
              </a>
              <a href={ENLACE_TELEFONO} className="boton boton-contorno-noche">
                <Icono nombre="telefono" />
                <span className="num">{EMPRESA.telefono}</span>
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.95rem] text-night-muted">
              {["Somos de Lorca", "Vamos a tu negocio en la Región de Murcia", "En remoto, para toda España"].map((d) => (
                <li key={d} className="inline-flex items-center gap-2">
                  <Icono nombre="check" className="h-4.5 w-4.5 text-[#4fd1a1]" />
                  {d}
                </li>
              ))}
            </ul>
          </div>
          <figure className="relative mx-auto w-full max-w-[21rem] lg:-mb-16">
            <MovilChat negocio="Peluquería del ejemplo" iniciales="PE" lineas={LINEAS_CHAT} className="mx-auto" />
            <div className="relative z-10 -mt-5 ml-auto w-[min(16.5rem,86%)] -rotate-2 rounded-2xl bg-[#ece6ff] p-4 text-[#1e1350] shadow-[0_18px_40px_-20px_rgb(0_0_0/0.6)] sm:-mr-8">
              <p className="text-[0.75rem] font-semibold text-[#5a16e8]">Para ti · Scila, 08:00</p>
              <p className="mt-1 text-[0.95rem] leading-snug">Esta noche: 2 citas nuevas y 1 llamada para devolver. Todo apuntado en tu agenda.</p>
            </div>
            <figcaption className="mt-3 text-center text-[0.8125rem] text-night-muted">Ejemplo con datos inventados</figcaption>
          </figure>
        </div>
        <SiluetaLorca className="relative h-[150px] md:h-[230px]" />
      </section>

      <Seccion id="servicios">
        <Encabezado
          titulo="Lo que hacemos para negocios de Lorca."
          entrada="Tres tipos de agente para el día a día de tu negocio y, alrededor, lo que hace falta para que te encuentren: Google, redes y web."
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
        <p className="mt-16 font-semibold">Y para que te encuentren</p>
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

      <Seccion id="zona" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="h2">De Lorca a donde haga falta.</h2>
            <p className="entrada mt-5">
              Somos de Lorca. Aquí, en las pedanías y en el resto de la Región de Murcia vamos a tu negocio en persona. Con el resto de España y con otros países trabajamos en remoto.
            </p>
            <ul className="mt-8 grid gap-5">
              <li className="grid grid-cols-[2.75rem_1fr] items-start gap-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white">
                  <Icono nombre="ubicacion" />
                </span>
                <span>
                  <span className="block font-semibold">En persona</span>
                  <span className="block text-muted">
                    Lorca, sus pedanías y <Link href="/agencia-ia-murcia" className="enlace">la Región de Murcia</Link>: Águilas, Puerto Lumbreras, Totana, Murcia, Cartagena…
                  </span>
                </span>
              </li>
              <li className="grid grid-cols-[2.75rem_1fr] items-start gap-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                  <Icono nombre="chat" />
                </span>
                <span>
                  <span className="block font-semibold">En remoto</span>
                  <span className="block text-muted">
                    Toda España y otros países, por videollamada, WhatsApp y correo. Cuéntanos en <Link href="/contacto" className="enlace">contacto</Link>.
                  </span>
                </span>
              </li>
            </ul>
          </div>
          <RadarZonas className="mx-auto max-w-[32rem]" />
        </div>
      </Seccion>

      <Seccion id="sectores">
        <Encabezado
          titulo="Pensado para los negocios de aquí."
          entrada="Bares, talleres, tiendas de muebles, clínicas, asesorías, transporte. Cada uno trabaja a su manera, y el agente se adapta a la tuya."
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
      </Seccion>

      <Seccion tono="noche" className="relative overflow-hidden">
        <LogoFondo />
        <div className="relative">
          <h2 className="h2 max-w-3xl">Cómo trabajamos contigo.</h2>
          <p className="mt-5 max-w-2xl text-[1.1rem] text-night-muted">
            Hablamos, lo ves funcionando con un ejemplo de tu sector y lo montamos contigo. Tú sigues con tu WhatsApp y tu móvil de siempre.
          </p>
          <Pasos pasos={PASOS} tono="noche" />
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ} />

      <BandaFinal
        titulo="¿Tienes un negocio en Lorca? Hablemos."
        texto="Escríbenos por WhatsApp y te contesta Hermes, nuestro propio agente. Si te encaja, quedamos en tu negocio y te enseñamos la demo de tu sector."
        mensajeWhatsApp="Hola, tengo un negocio en Lorca y quiero ver qué puede hacer la IA por él."
        boton="Escribir por WhatsApp"
      />
    </>
  );
}
