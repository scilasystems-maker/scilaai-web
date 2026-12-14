import type { Metadata } from "next";
import Link from "next/link";
import { MovilChat } from "@/components/escenas/Escenas";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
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

const SERVICIOS = [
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
  { titulo: "Bares y restaurantes", texto: "Reservas por WhatsApp, carta QR y pedidos que llegan a cocina.", href: "/ia-para-restaurantes" },
  { titulo: "Talleres y concesionarios", texto: "Citas de taller y compradores que preguntan por un coche de noche.", href: "/ia-para-concesionarios" },
  { titulo: "Muebles y estudios de cocinas", texto: "Diseño de la cocina en 3D y presupuesto con vuestras tarifas.", href: "/cocinas" },
  { titulo: "Empresas con turnos", texto: "Fichajes, cuadrantes y la pre-nómina para tu asesoría.", href: "/fichaje-y-nominas" },
  { titulo: "Clínicas, peluquerías y estética", texto: "Citas, cambios y recordatorios sin coger el teléfono con las manos ocupadas.", href: "/agente-whatsapp-ia" },
  { titulo: "Asesorías, transporte y almacenes", texto: "Documentos, albaranes y avisos que hoy se pasan a mano.", href: "/optimizacion-de-procesos-con-ia" },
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

export default function AgenciaLorca() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Lorca y el Guadalentín"
        titulo="Agencia de IA en Lorca, al lado de tu negocio."
        entrada="Scila AI es una agencia de Lorca que crea agentes de inteligencia artificial para negocios. Contestan tu WhatsApp, cogen el teléfono cuando no puedes y hacen las tareas que se repiten cada día. Si tu negocio está en Lorca o en la comarca, vamos a verte y lo montamos contigo."
        acciones={
          <>
            <a href={enlaceWhatsApp("Hola, tengo un negocio en Lorca y quiero ver qué puede hacer la IA por él.")} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Escríbenos por WhatsApp
            </a>
            <a href={ENLACE_TELEFONO} className="boton boton-secundario">
              <Icono nombre="telefono" />
              <span className="num">{EMPRESA.telefono}</span>
            </a>
          </>
        }
        datos={["Somos de Lorca", "Vamos a tu negocio en la Región de Murcia", "En remoto, para toda España"]}
        escena={
          <figure className="flex flex-col items-center gap-3">
            <MovilChat
              negocio="Peluquería del ejemplo"
              iniciales="PE"
              sello="CITA"
              lineas={[
                { de: "cliente", texto: "Hola, ¿tenéis hueco el martes para corte y color?", hora: "21:52" },
                { de: "agente", texto: "Sí, el martes a las 10:00 o a las 16:30. ¿Cuál te viene mejor?", hora: "21:52" },
                { de: "cliente", texto: "A las 16:30", hora: "21:53" },
                { de: "agente", texto: "Reservado. El lunes te mando un recordatorio.", hora: "21:53" },
              ]}
            />
            <figcaption className="ejemplo">Ejemplo con datos inventados</figcaption>
          </figure>
        }
      />

      <Seccion id="servicios">
        <Encabezado
          titulo="Lo que hacemos para negocios de Lorca."
          entrada="Agentes de IA para el día a día y, alrededor, lo que hace falta para que te encuentren: Google, redes y web."
        />
        <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICIOS.map((s) => (
            <li key={s.href}>
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                <Icono nombre={s.icono} />
              </span>
              <h3 className="text-[1.2rem] font-semibold leading-snug tracking-[-0.01em]">
                <Link href={s.href} className="hover:text-brand-ink">
                  {s.titulo}
                </Link>
              </h3>
              <p className="mt-2 text-muted">{s.texto}</p>
              <p className="mt-3 text-sm font-medium text-brand-ink dark:text-brand-strong">{s.nota}</p>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion id="sectores" tono="gris">
        <Encabezado
          titulo="Pensado para los negocios de aquí."
          entrada="Bares, talleres, tiendas de muebles, clínicas, asesorías, transporte. Cada uno tiene su forma de trabajar, y el agente se adapta a la tuya."
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {SECTORES.map((s) => (
            <li key={s.titulo} className="bg-raised">
              <Link href={s.href} className="group flex h-full min-h-11 flex-col gap-2 p-6 hover:bg-surface">
                <span className="inline-flex items-center justify-between gap-3 font-semibold">
                  {s.titulo}
                  <Icono nombre="flecha" className="h-4.5 w-4.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </span>
                <span className="text-muted">{s.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Seccion>

      <Seccion>
        <Encabezado titulo="Cómo trabajamos contigo." />
        <Pasos pasos={PASOS} />
        <div className="mt-12 rounded-2xl border border-line bg-raised p-6">
          <p className="font-semibold">¿Tu negocio no está en Lorca?</p>
          <p className="mt-2 text-muted">
            En el resto de la Región de Murcia también vamos en persona. Con negocios del resto de España y de otros países lo hacemos todo en remoto: videollamada, WhatsApp y correo. Cuéntanos en{" "}
            <Link href="/contacto" className="enlace">contacto</Link>.
          </p>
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
