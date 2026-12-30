import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HojaAgente, LlamadaConFicha, MovilChat } from "@/components/escenas/Escenas";
import { ScilaIntelligence } from "@/components/inicio/ScilaIntelligence";
import { PlacaPorque } from "@/components/inicio/PlacaPorque";
import { UnaNoche } from "@/components/noche/UnaNoche";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { BandaFinal, Encabezado, JsonLd, Pasos, Preguntas, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { Carrusel3D } from "@/components/ui/Carrusel3D";
import { VideoTarjeta } from "@/components/ui/VideoTarjeta";
import { Pestanas } from "@/components/ui/Pestanas";
import { HERMES_TARIFAS, PLANES_HERMES } from "@/content/hermes";
import { EMPRESA } from "@/lib/empresa";
import { DESCRIPCION_INICIO, FICHA_GOOGLE, NOMBRE_SITIO, REDES_SOCIALES, URL_SITIO, enlaceWhatsApp, metadatosDePagina } from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({ descripcion: DESCRIPCION_INICIO, ruta: "/" });

// Datos estructurados: solo datos reales. La dirección va sin calle (en Google
// Maps somos empresa de servicios en zona y no se atiende al público).
const ORGANIZACION = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${URL_SITIO}/#empresa`,
  name: NOMBRE_SITIO,
  alternateName: EMPRESA.nombreComercial,
  legalName: EMPRESA.titular,
  taxID: EMPRESA.nif,
  description:
    "Agencia de Lorca (Murcia) que crea agentes de inteligencia artificial para negocios: agente de WhatsApp, agente de llamadas y agentes a medida.",
  url: `${URL_SITIO}/`,
  logo: `${URL_SITIO}/icon`,
  image: `${URL_SITIO}/opengraph-image`,
  email: EMPRESA.email,
  telephone: `+34 ${EMPRESA.telefono}`,
  address: { "@type": "PostalAddress", addressLocality: "Lorca", postalCode: "30815", addressRegion: "Región de Murcia", addressCountry: "ES" },
  areaServed: [
    { "@type": "City", name: "Lorca" },
    { "@type": "AdministrativeArea", name: "Región de Murcia" },
    { "@type": "Country", name: "España" },
  ],
  hasMap: FICHA_GOOGLE,
  sameAs: [FICHA_GOOGLE, ...REDES_SOCIALES.map((r) => r.url)],
};

const HERRAMIENTAS = [
  { nombre: "WhatsApp", icono: "whatsapp" },
  { nombre: "Tu teléfono", icono: "telefono" },
  { nombre: "Tu agenda", icono: "agenda" },
  { nombre: "Tu correo", icono: "correo" },
  { nombre: "Hojas de cálculo", icono: "tabla" },
  { nombre: "Google Maps", icono: "mapa" },
  { nombre: "Instagram", icono: "instagram" },
];

const METODO = [
  { titulo: "Detectamos", texto: "Miramos tu semana real y contamos lo que se repite: lo que te preguntan, quién llama y qué papeles vuelven cada semana." },
  { titulo: "Diseñamos", texto: "Con eso diseñamos a tu agente: qué contesta, qué apunta, qué te pasa a ti y cómo habla con tus clientes." },
  { titulo: "Automatizamos", texto: "Lo conectamos con lo que ya usas para que cada mensaje, cada llamada y cada factura acaben solos en su sitio." },
  { titulo: "Acompañamos", texto: "Lo pruebas tú antes que nadie y, cada vez que algo cambia en tu negocio, se lo enseñamos." },
];

const SI = [
  "Dice que es un asistente desde el primer mensaje.",
  "Contesta con tus precios, tus horarios y tus normas.",
  "Trabaja a cualquier hora, también los fines de semana.",
  "Te deja una nota de todo lo que ha hecho.",
];
const NO = [
  "No se inventa precios ni promete lo que no puede cumplir.",
  "No decide por ti lo delicado: descuentos, quejas, excepciones.",
  "No se queda con lo que no sabe: te lo pasa con todo el contexto.",
];

const FAQ_INICIO = [
  { p: "¿Mis clientes sabrán que hablan con una IA?", r: "Sí. El agente se presenta como el asistente de tu negocio desde el primer mensaje. Nadie tiene que creerse que habla con una persona." },
  { p: "¿Qué pasa si le preguntan algo que no sabe?", r: "No se lo inventa. Le dice al cliente que lo consulta y te lo pasa a ti con la conversación entera, para que contestes sin preguntar dos veces." },
  { p: "¿Tengo que saber de tecnología?", r: "No. Lo preparamos nosotros con la información de tu negocio. Tú nos cuentas cómo trabajas y nos dices qué cambiar." },
  { p: "¿Trabajáis con negocios de fuera de Murcia o de España?", r: "Sí. En Lorca y la Región de Murcia podemos ir en persona. Con el resto de España y con otros países lo hacemos todo en remoto: videollamada, WhatsApp y correo." },
  { p: "¿Cuánto cuesta?", r: "Hermes, el agente de WhatsApp, va desde 59 € al mes, sin IVA y sin permanencia, y puedes probarlo 15 días gratis si ya usas WhatsApp Business. El agente de llamadas y los agentes a medida se presupuestan según lo que necesites." },
  { p: "¿Puedo verlo funcionar antes?", r: "Sí. Escribe a nuestro WhatsApp: te contesta Hermes, el mismo agente que montamos para los negocios. Y en esta página puedes probar Scila Intelligence con tu tipo de negocio." },
];

// Sectores del carrusel de la portada, en este orden («Toda tu empresa» primero)
const SECTORES = [
  {
    id: "empresa",
    etiqueta: "Toda tu empresa",
    titulo: "Un edificio de agentes, una planta por tarea",
    texto: "Recepción, citas, presupuestos, cobros… Cada planta es un agente trabajando y lo delicado te espera para que des el OK desde el móvil.",
    puntos: ["Añade los departamentos que necesites", "Tú apruebas los borradores", "Con tu nombre y tu sector"],
    href: "/edificio-de-agentes",
    cta: "Entrar en el edificio",
  },
  {
    id: "numeros",
    etiqueta: "Tus números",
    titulo: "Dónde ganas y dónde pierdes, cada mes",
    texto: "Mandas tus facturas y tus ventas por WhatsApp y el agente te dice qué te deja dinero, por dónde se escapa y qué tres cosas haría. Vale para cualquier empresa.",
    puntos: ["Avisos cuando algo no puede esperar", "Informe del mes en una página", "Pruébalo con tus cifras"],
    href: "/analista-de-negocio",
    cta: "Abrir el analista",
  },
  {
    id: "restaurantes",
    etiqueta: "Restaurantes",
    titulo: "Carta QR, cocina y sala conectadas",
    texto: "El cliente pide desde su móvil sin descargar nada, cocina recibe cada plato por pases y tú ves el día entero. Y el agente de WhatsApp lleva las reservas.",
    puntos: ["Reservas y grupos por WhatsApp", "Pedidos plato a plato a cocina", "Aviso cuando un proveedor sube un precio"],
    href: "/ia-para-restaurantes",
    cta: "Abrir la demo del restaurante",
  },
  {
    id: "cocinas",
    etiqueta: "Estudios de cocinas",
    titulo: "Tres propuestas con plano, 3D y presupuesto",
    texto: "Metéis las medidas y el agente diseña tres cocinas con vuestro catálogo y vuestras tarifas. El cliente la ve en 360° desde el móvil y firma la señal.",
    puntos: ["Plano acotado en PDF y DXF", "Imágenes con luz real y vista 360°", "Presupuesto línea a línea"],
    href: "/cocinas",
    cta: "Abrir Scila Cocinas",
  },
  {
    id: "turnos",
    etiqueta: "Equipos con turnos",
    titulo: "Fichajes, cuadrantes y pre-nómina",
    texto: "La IA revisa los fichajes, monta los turnos con tus reglas y deja la pre-nómina lista para tu asesoría. Tu equipo ficha por WhatsApp o en una tablet.",
    puntos: ["Avisos de la IA con un clic", "Cuadrantes con su coste", "Solicitudes y ausencias por WhatsApp"],
    href: "/fichaje-y-nominas",
    cta: "Abrir la demo de fichajes",
  },
  {
    id: "transporte",
    etiqueta: "Transporte y distribución",
    titulo: "Cada palé que sale, controlado hasta que vuelve",
    texto: "El camionero manda la foto del albarán por WhatsApp y la IA la lee. El saldo de palés de cada cliente se actualiza solo, y el agente reclama a quien acumula.",
    puntos: ["Albaranes leídos por WhatsApp", "Saldo y límite de cada cliente", "Reclama, llama y prepara el cargo"],
    href: "/control-de-palets",
    cta: "Abrir la demo de palés",
  },
  {
    id: "servicios",
    etiqueta: "Empresas de servicios",
    titulo: "El técnico manda un audio y el parte se hace solo",
    texto: "Tus técnicos cuentan por WhatsApp lo que han hecho y la IA rellena el parte con horas y material. El cliente lo firma en el móvil y la oficina lo recibe listo para facturar.",
    puntos: ["Audios, fotos y mensajes, sin apps", "Firma del cliente y parte en PDF", "Resumen diario para el jefe"],
    href: "/partes-de-trabajo",
    cta: "Abrir la demo de partes",
  },
];

export default function Inicio() {
  return (
    <>
      <JsonLd datos={ORGANIZACION} />

      {/* Portada: la tienda en 3D a pantalla completa; el titular va en la primera escena */}
      <UnaNoche
        portada={
          <>
            <p className="h3d-kicker">Agentes de IA para negocios, desde Lorca a toda España</p>
            <h1>
              Tú cierras.
              <br />
              Scila sigue.
            </h1>
            <p className="h3d-lead">
              Agentes de inteligencia artificial que contestan tu WhatsApp, cogen tus llamadas y hacen el papeleo que se repite. De día y de noche, con la información de tu negocio.
            </p>
            <div className="h3d-cta">
              <a href={enlaceWhatsApp("Hola, Hermes. Vengo de la web y quiero probarte.")} target="_blank" rel="noopener" className="boton boton-principal">
                <Icono nombre="whatsapp" />
                Pruébalo: escribe a Hermes
              </a>
              <a href="#scila-intelligence" className="boton boton-secundario">
                Míralo con tu negocio
              </a>
            </div>
            <ul className="h3d-checks">
              <li><Icono nombre="check" />Hermes desde {PLANES_HERMES[0].precioMes} € al mes</li>
              <li><Icono nombre="check" />Sin permanencia</li>
              <li><Icono nombre="check" />{HERMES_TARIFAS.diasPrueba} días gratis con WhatsApp Business</li>
            </ul>
          </>
        }
      />

      <div className="border-y border-line bg-surface">
        <div className="contenedor flex flex-col gap-4 py-6 md:flex-row md:items-center md:gap-10">
          <p className="shrink-0 text-[0.95rem] font-semibold">Trabaja dentro de lo que ya usas</p>
          {/* Cinta que pasa sola: la lista va cuatro veces seguidas (las copias,
              ocultas para lectores de pantalla) y se desplaza media cinta en bucle */}
          <div className="cinta min-w-0 flex-1">
            <ul className="cinta-pista text-[0.95rem] text-muted">
              {[0, 1, 2, 3].map((copia) =>
                HERRAMIENTAS.map((h) => (
                  <li key={`${copia}-${h.nombre}`} aria-hidden={copia > 0 || undefined}>
                    <Icono nombre={h.icono} className="h-5 w-5" />
                    {h.nombre}
                  </li>
                )),
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Los agentes */}
      <Seccion id="agentes">
        <Encabezado
          titulo="Un agente para cada parte de tu día."
          entrada="Dos agentes listos para empezar y los que hagan falta a medida. Todos se presentan como asistentes, contestan con tu información y te pasan lo que necesita a una persona."
        />
        <Pestanas
          etiqueta="Agentes de Scila"
          className="mt-12"
          pestanas={[
            {
              id: "whatsapp",
              etiqueta: "WhatsApp",
              contenido: (
                <PanelAgente
                  titulo="Hermes, tu agente de WhatsApp"
                  texto="Contesta al momento con tu mismo número, entiende audios, da citas en tu agenda y te ayuda a vender. Es el que contesta nuestro propio WhatsApp."
                  puntos={["Responde precios, horarios y dudas a cualquier hora", "Da, cambia y anula citas, con recordatorio", "Te pasa lo delicado con un resumen"]}
                  precio={`Desde ${PLANES_HERMES[0].precioMes} € al mes, sin IVA y sin permanencia`}
                  href="/agente-whatsapp-ia"
                  cta="Ver planes de Hermes"
                  escena={
                    <MovilChat
                      negocio="Clínica Sonrisa"
                      iniciales="CS"
                      sello="RESERVADO"
                      lineas={[
                        { de: "cliente", texto: "Hola, ¿hacéis limpiezas dentales?", hora: "23:41" },
                        { de: "agente", texto: "Sí, cuesta 45 € y dura unos 30 minutos.", hora: "23:41" },
                        { de: "cliente", texto: "¿Tenéis hueco el jueves?", hora: "23:42" },
                        { de: "agente", texto: "Sí, a las 17:00. ¿Te lo reservo?", hora: "23:42" },
                        { de: "cliente", texto: "Perfecto", hora: "23:42" },
                        { de: "agente", texto: "Hecho. Te lo recuerdo el miércoles.", hora: "23:42" },
                      ]}
                    />
                  }
                />
              ),
            },
            {
              id: "llamadas",
              etiqueta: "Llamadas",
              contenido: (
                <PanelAgente
                  titulo="Un agente que coge el teléfono"
                  texto="Atiende cuando tú no puedes: en plena faena, a la hora de comer o con la persiana bajada. Entiende para qué llaman y te deja la ficha hecha."
                  puntos={["Atiende con el nombre de tu negocio", "Te deja quién es, qué quiere y para cuándo", "Da cita o avisa para que llames tú"]}
                  precio="Se presupuesta según tu negocio y las llamadas que recibes"
                  href="/agente-de-llamadas"
                  cta="Ver el agente de llamadas"
                  escena={
                    <LlamadaConFicha
                      negocio="Clínica Sonrisa"
                      quien="Marta López"
                      frases={[
                        { de: "cliente", texto: "«¿Puedo cambiar mi cita del viernes?»" },
                        { de: "agente", texto: "Claro. Te la paso al lunes a las 10:00." },
                      ]}
                      ficha={[
                        ["Quién", "Marta López"],
                        ["Qué quiere", "Cambiar la cita"],
                        ["Antes", "Viernes 12:00"],
                        ["Ahora", "Lunes 10:00"],
                      ]}
                      sello="CITA CAMBIADA"
                    />
                  }
                />
              ),
            },
            {
              id: "medida",
              etiqueta: "A medida",
              contenido: (
                <PanelAgente
                  titulo="Agentes para lo que se repite"
                  texto="Para lo que no es ni un mensaje ni una llamada. Si en tu negocio hay una tarea que se repite, estudiamos cómo la haces y preparamos un agente solo para ella."
                  puntos={["Presupuestos que salen solos", "Facturas leídas, apuntadas y revisadas", "Albaranes, palés, reseñas…"]}
                  precio="Se presupuesta según la tarea"
                  href="/optimizacion-de-procesos-con-ia"
                  cta="Ver agentes a medida"
                  escena={
                    <HojaAgente
                      titulo="Facturas.xlsx"
                      meta="noviembre"
                      columnas={["Proveedor", "Fecha", "Total"]}
                      sello="REVISAR"
                      filas={[
                        { celdas: ["Papelería Centro", "01/11", "42,10 €"] },
                        { celdas: ["Depósito Dental Sur", "03/11", "1.248,60 €"] },
                        { celdas: ["Laboratorio Ortiz", "04/11", "612,40 €"], estilo: "aviso" },
                        { celdas: ["Telefonía Uno", "05/11", "86,90 €"] },
                        { celdas: ["Total", "", "1.990,00 €"], estilo: "total" },
                      ]}
                      nota="La factura de Laboratorio Ortiz no cuadra con el pedido: mírala antes de pagar."
                    />
                  }
                />
              ),
            },
          ]}
        />
      </Seccion>

      {/* Scila Intelligence */}
      <Seccion id="scila-intelligence" tono="noche" className="relative overflow-hidden">
        <ScilaIntelligence />
      </Seccion>

      {/* Por sector */}
      <Seccion id="sectores">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Encabezado
            titulo="Hecho para tu sector, y para tocarlo."
            entrada="Cada sector tiene su forma de trabajar. Estas demos funcionan con datos de ejemplo: ábrelas y pruébalas como si fueran tuyas."
          />
          <Link href="/demos" className="boton boton-secundario shrink-0">
            Ver todas las demos
          </Link>
        </div>
        <Carrusel3D
          etiqueta="Sectores"
          className="mt-10"
          intervalo={9000} /* lo que dura cada vídeo: así se ve entero antes de pasar al siguiente */
          items={SECTORES.map((s) => ({
            id: s.id,
            etiqueta: s.etiqueta,
            href: s.href,
            cara: (
              <figure className="carrusel-foto">
                {/* Vídeo de 9 s en bucle hecho a partir de la demo (public/videos/sectores/<demo>.mp4 y su imagen fija .webp) */}
                <VideoTarjeta src={`/videos/sectores${s.href}.mp4`} poster={`/videos/sectores${s.href}.webp`} titulo={s.titulo} />
                <figcaption>{s.etiqueta}</figcaption>
              </figure>
            ),
            detalle: (
              <div className="grid gap-6 md:grid-cols-2 md:gap-14">
                <div>
                  <h3 className="h3">{s.titulo}</h3>
                  <p className="mt-3 text-muted">{s.texto}</p>
                </div>
                <div>
                  <ul className="grid gap-2.5">
                    {s.puntos.map((p) => (
                      <li key={p} className="flex gap-2.5"><Icono nombre="check" className="mt-1 h-4.5 w-4.5 shrink-0 text-ok" />{p}</li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Link href={s.href} className="boton boton-principal">{s.cta}</Link>
                    <span className="ejemplo">Vídeos con datos de ejemplo</span>
                  </div>
                </div>
              </div>
            ),
          }))}
        />
      </Seccion>

      {/* Método */}
      <Seccion id="como-trabajamos" tono="gris">
        <Encabezado
          titulo="Así trabajamos."
          entrada="Sin tecnicismos y sin cambiarte de herramientas. Empezamos por la tarea que más tiempo te quita y, cuando funciona, pasamos a la siguiente."
        />
        <Pasos pasos={METODO} />
      </Seccion>

      {/* Nuestro porqué (30-12-2026): «Lo real no se copia», la placa n.º 1 (dibujada con código) y el servicio
          «¿Por qué tú?». Sin precio publicado, sin clientes ni ejemplos, sin prometer ventas, y sin decir cuándo
          se entrega la placa ni si va incluida con otros servicios (está sin decidir). */}
      <Seccion id="nuestro-porque" tono="noche" className="relative overflow-hidden">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <div>
            <p className="mb-4 text-[0.9375rem] font-semibold text-[#b9a6ff]">Nuestro porqué</p>
            <h2 className="h2">Lo real no se copia.</h2>
            <p className="entrada mt-5 text-night-muted">
              Lo más valioso de un negocio es lo que tiene de real: quién lo lleva, cómo trabaja y por qué vuelven sus clientes. Eso no lo copia la competencia. Ni una IA.
            </p>
            <p className="mt-4 text-night-muted">
              Buscamos el porqué de cada negocio, lo resumimos en una frase y lo grabamos en una placa numerada para su local. La misma frase va en su web, su WhatsApp y sus redes.
            </p>
            <p className="mt-8 border-l-2 border-[#8f73ff] pl-5 text-[1.35rem] font-semibold leading-snug [font-stretch:90%] sm:text-[1.6rem]">
              Trabajamos con todos.
              <br />
              No repetimos ningún porqué.
            </p>
          </div>
          <figure>
            <PlacaPorque />
            <figcaption className="mt-6 text-center text-sm text-night-muted">La placa n.º 1 es la nuestra.</figcaption>
          </figure>
        </div>

        {/* El servicio */}
        <div className="mt-16 rounded-[1.5rem] border border-night-line bg-night-2 p-6 sm:p-8 lg:mt-20 lg:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr_1.1fr] lg:gap-12">
            <div>
              <p className="text-sm font-semibold text-[#b9a6ff]">El servicio</p>
              <h3 className="mt-2 text-[2rem] font-semibold leading-tight [font-stretch:88%] sm:text-[2.4rem]">¿Por qué tú?</h3>
              <p className="mt-3 text-night-muted">Para negocios que trabajan bien, pero que desde fuera parecen iguales que su competencia.</p>
              <a
                href={enlaceWhatsApp("Hola, me interesa el servicio ¿Por qué tú? Mi negocio es: ")}
                target="_blank"
                rel="noopener"
                className="boton boton-principal mt-7"
              >
                <Icono nombre="whatsapp" />
                Cuéntanos tu negocio
              </a>
            </div>
            <div>
              <h4 className="text-[0.95rem] font-semibold">Cómo lo hacemos</h4>
              <ul className="mt-4 grid gap-3 text-night-muted">
                {["Una hora contigo.", "Leemos tus reseñas públicas.", "Te comparamos con hasta cinco competidores."].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icono nombre="check" className="mt-0.5 h-5 w-5 shrink-0 text-[#b9a6ff]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-[0.95rem] font-semibold">Qué te llevas</h4>
              <ul className="mt-4 grid gap-3 text-night-muted">
                {[
                  "Tu porqué en una frase y tu placa.",
                  "Las pruebas reales que lo demuestran.",
                  "Una garantía o un detalle propio.",
                  "Tu concepto de marca, con 3 imágenes orientativas hechas con IA.",
                  "Los textos para tu web, tu WhatsApp, tus redes y tu mostrador.",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icono nombre="check" className="mt-0.5 h-5 w-5 shrink-0 text-[#b9a6ff]" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-night-muted">No incluye logo, fotos, web ni redes.</p>
            </div>
          </div>
        </div>
      </Seccion>

      {/* Más servicios */}
      <Seccion id="servicios">
        <Encabezado titulo="Más servicios." entrada="Además de los agentes: que te encuentren en Google y en redes, una web que se recuerda y tu propia app." />
        {/* Cuatro servicios: en fila en el ordenador y para deslizar en el móvil, para no alargar la portada */}
        <div className="sin-barra -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {[
            { href: "/posicionamiento-seo", t: "Posicionamiento SEO", x: "Que salgas en Google, en Google Maps y en ChatGPT. Revisión gratis de tu web en 48 horas.", p: "Desde 79 €/mes, sin permanencia", img: "/capturas/posicionamiento-seo.webp" },
            { href: "/gestion-de-redes-sociales", t: "Redes sociales", x: "Planificamos, creamos, publicamos y respondemos. Tú solo apruebas el calendario del mes.", p: "Desde 79 €/mes", img: "/capturas/gestion-de-redes-sociales.webp" },
            { href: "/paginas-web-3d", t: "Páginas web 3D", x: "Con movimiento y profundidad, adaptadas al móvil y conectadas a tu WhatsApp.", p: "Lista en una semana", img: "/capturas/paginas-web-3d.webp" },
            { href: "/desarrollo-de-apps", t: "Desarrollo de apps", x: "Tu negocio en su propia app: para el móvil, web o a medida, con IA si te sirve.", p: "Se presupuesta según tu idea", img: "/capturas/desarrollo-de-apps.webp" },
          ].map((s) => (
            <Link key={s.href} href={s.href} className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] border border-line bg-raised transition-colors hover:border-ink/40 sm:w-auto">
              <Image src={s.img} alt="" width={600} height={500} className="aspect-[6/4] h-auto w-full object-cover" />
              <div className="flex flex-1 flex-col p-6">
                <h3 className="h3 lg:text-[1.6rem]">{s.t}</h3>
                <p className="mt-2 text-muted">{s.x}</p>
                <p className="mt-auto pt-4 text-sm font-semibold text-brand-ink dark:text-brand-strong">{s.p}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="ejemplo mt-4">Ilustraciones de ejemplo<span className="sm:hidden"> · Desliza para ver los cuatro</span></p>
      </Seccion>

      {/* Límites */}
      <Seccion id="limites" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="h2">Una IA que sabe hasta dónde llega.</h2>
            <p className="entrada mt-5">
              Hermes contesta nuestro propio WhatsApp desde diciembre de 2026. Escríbele al {EMPRESA.telefono} y pruébalo como lo haría uno de tus clientes.
            </p>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-2 text-lg font-semibold text-ok"><Icono nombre="check-circulo" />Sí</p>
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {SI.map((s) => <li key={s} className="py-3.5">{s}</li>)}
              </ul>
            </div>
            <div>
              <p className="inline-flex items-center gap-2 text-lg font-semibold text-warn"><Icono nombre="escudo" />No</p>
              <ul className="mt-4 divide-y divide-line border-t border-line">
                {NO.map((s) => <li key={s} className="py-3.5">{s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ_INICIO} titulo="Antes de que preguntes." />

      <div id="contacto">
        <BandaFinal
          titulo="Hablemos de tu negocio."
          texto={
            <>
              Cuéntanos qué te quita tiempo y te decimos qué podría hacer un agente por ti. Por WhatsApp te contesta Hermes al momento; si prefieres que te llamemos, déjanos tus datos.{" "}
              <BotonPreguntar className="underline underline-offset-4">O pregúntale a Scila aquí mismo.</BotonPreguntar>
            </>
          }
          mensajeWhatsApp="Hola, quiero saber qué podría hacer un agente de Scila en mi negocio."
        />
      </div>
    </>
  );
}

function PanelAgente({
  titulo,
  texto,
  puntos,
  precio,
  href,
  cta,
  escena,
}: {
  titulo: string;
  texto: string;
  puntos: string[];
  precio: string;
  href: string;
  cta: string;
  escena: React.ReactNode;
}) {
  return (
    <div className="grid items-center gap-12 lg:grid-cols-2">
      <div>
        <h3 className="titular text-[clamp(1.9rem,3.2vw,2.6rem)]">{titulo}</h3>
        <p className="mt-4 text-[1.1rem] text-muted">{texto}</p>
        <ul className="mt-6 grid gap-3">
          {puntos.map((p) => (
            <li key={p} className="flex gap-3"><Icono nombre="check" className="mt-1 h-5 w-5 shrink-0 text-ok" />{p}</li>
          ))}
        </ul>
        <p className="mt-6 font-semibold">{precio}</p>
        <Link href={href} className="boton boton-principal mt-6">{cta}</Link>
      </div>
      <figure className="flex flex-col items-center">
        {escena}
        <figcaption className="ejemplo mt-4 self-start">Ejemplo con datos inventados</figcaption>
      </figure>
    </div>
  );
}
