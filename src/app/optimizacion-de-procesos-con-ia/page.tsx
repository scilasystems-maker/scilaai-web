import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { DEMOS } from "@/content/demos";
import { PROVEEDOR_SCHEMA, URL_SITIO, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Agentes a medida. La dirección es la que Google ya conoce
// (/optimizacion-de-procesos-con-ia); /agentes-a-medida redirige aquí.
// Faltan datos de la empresa y por eso no salen: plazos, dónde se guardan los
// datos, programas ya conectados y un caso real con permiso del cliente.
// SEO (29-12-2026): Google la enseña para «optimizar procesos con ia» y sus
// variantes (puestos 20 a 39 en Search Console); el titular, la entrada, «Qué
// es» y las preguntas usan esas formas de buscarlo.

const RUTA = "/optimizacion-de-procesos-con-ia";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Optimización de procesos con IA: agentes a medida",
  descripcion:
    "Optimiza los procesos de tu empresa con IA: pasamos a un agente las tareas que se repiten, como presupuestos, albaranes o partes. Lorca y toda España.",
  ruta: RUTA,
  imagen: "/og/optimizacion-de-procesos-con-ia.jpg",
});

const PROCESOS = [
  { titulo: "Atención por WhatsApp", texto: "Contesta dudas, horarios y disponibilidad con tu información, pide los datos que necesitas y te pasa al cliente cuando toca decidir.", icono: "whatsapp" },
  { titulo: "Llamadas", texto: "Coge el teléfono cuando tú no puedes, apunta quién llama y para qué, y te deja un aviso.", icono: "telefono" },
  { titulo: "Presupuestos", texto: "Prepara el borrador con tus tarifas para que lo revises y lo envíes.", icono: "documento" },
  { titulo: "Facturas y albaranes", texto: "Lee el documento, saca los datos y los pasa a tu hoja de cálculo o a tu programa de gestión.", icono: "tabla" },
  { titulo: "Control de palés y stock", texto: "Apunta entradas y salidas y te enseña en un panel cuántos palés tiene cada cliente.", icono: "cubo" },
  { titulo: "Partes de trabajo", texto: "El técnico manda un audio o una foto por WhatsApp y el agente prepara el parte para firmar y facturar.", icono: "documento" },
  { titulo: "Fichajes y turnos", texto: "Revisa los fichajes, avisa de lo que no cuadra y monta el cuadrante con las reglas que le dices.", icono: "reloj" },
  { titulo: "Reseñas", texto: "Pide la reseña de Google cuando termina el trabajo y te avisa si alguien deja una mala.", icono: "estrella" },
];

const SECTORES = [
  { titulo: "Talleres y concesionarios", texto: "El cliente pregunta por WhatsApp si su coche está listo o pide cita para la revisión. El agente contesta y apunta la cita.", href: "/ia-para-concesionarios", enlace: "Ver IA para concesionarios y talleres" },
  { titulo: "Restaurantes y catering", texto: "Recoge los datos de una comida de grupo o de un evento y prepara el presupuesto para que lo confirmes.", href: "/ia-para-restaurantes", enlace: "Ver IA para restaurantes" },
  { titulo: "Transporte y logística", texto: "Lleva la cuenta de los palés de cada cliente y avisa cuando un saldo no cuadra.", href: "/control-de-palets", enlace: "Ver el control de palés" },
  { titulo: "Empresas de servicios", texto: "Fontaneros, electricistas, climatización o limpieza: los partes llegan por WhatsApp y salen listos para facturar.", href: "/partes-de-trabajo", enlace: "Ver los partes de trabajo" },
  { titulo: "Despachos y asesorías", texto: "Coge las llamadas en temporada alta, apunta el motivo y pasa el aviso a quien corresponda." },
];

// Demos de procesos que se pueden abrir (datos de ejemplo)
const DEMOS_PROCESOS = ["control-de-palets", "partes-de-trabajo", "fichaje-y-nominas", "analista-de-negocio"]
  .map((slug) => DEMOS.find((d) => d.slug === slug))
  .filter((d) => d !== undefined);

const SI_NO = {
  si: [
    "Tareas que se repiten muchas veces al día o a la semana",
    "Que siguen casi siempre los mismos pasos",
    "Con la información en mensajes, documentos o una hoja de cálculo",
  ],
  no: [
    "Decisiones que dependen de tu criterio en cada caso",
    "Negociar un precio o atender una queja delicada",
    "Lo que cambia tanto que no hay dos casos iguales",
  ],
};

const PASOS = [
  { titulo: "Detectamos", texto: "Nos sentamos contigo, en persona en Lorca o por videollamada, y apuntamos qué tareas se repiten, cuántas veces y quién las hace." },
  { titulo: "Diseñamos", texto: "Decidimos qué hace el agente, con qué información contesta y en qué momento te pasa el asunto a ti." },
  { titulo: "Automatizamos", texto: "Lo montamos y lo probamos con casos reales de tu empresa antes de que hable con un cliente." },
  { titulo: "Acompañamos", texto: "Revisamos contigo las primeras semanas y ajustamos lo que haga falta. El agente te deja una nota de todo lo que hace." },
];

const FAQ = [
  { p: "¿Qué es la optimización de procesos con IA?", r: "Es pasar a un agente de inteligencia artificial las tareas que tu equipo repite cada día: contestar las mismas preguntas, pasar datos de un albarán a una hoja, preparar presupuestos o partes. El agente hace la parte repetitiva y te deja a ti lo que necesita tu criterio." },
  { p: "¿Qué procesos conviene automatizar primero?", r: "Los que se repiten muchas veces y siguen siempre los mismos pasos: contestar preguntas habituales, coger citas, pasar datos de un documento a otro. Los que dependen de tu criterio en cada caso van al final." },
  { p: "¿Tengo que cambiar los programas que uso?", r: "Partimos de lo que ya usáis: WhatsApp, vuestro teléfono, vuestras hojas de cálculo. Si algún paso necesita otra herramienta, os lo decimos antes de empezar." },
  { p: "¿Cuánto cuesta un agente a medida?", r: "Se presupuesta según la tarea: cuántas veces se repite, de dónde sale la información y dónde hay que apuntarla. Cuéntanosla y te decimos precio." },
  { p: "¿Puedo verlo funcionando antes de contratar?", r: "Sí. En la web tienes demos con datos de ejemplo de varios procesos: control de palés, partes de trabajo, fichajes y cuadrantes, y un analista que revisa las cuentas del negocio. Y en la primera reunión te enseñamos cómo quedaría con un caso de tu empresa." },
  { p: "¿Qué pasa si el agente se equivoca?", r: "En lo importante, el agente prepara y tú confirmas: un presupuesto o un parte te llegan como borrador para que los revises. Si algo no le cuadra o no tiene la información, te pasa el asunto con un resumen en vez de inventárselo." },
  { p: "¿Trabajáis solo en Lorca?", r: "No. Vamos en persona a empresas de Lorca y de la Región de Murcia, y trabajamos en remoto con empresas de toda España." },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Agentes de IA a medida para optimizar procesos",
      serviceType: "Optimización de procesos con inteligencia artificial",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Agentes a medida", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ),
  ],
};

export default function AgentesAMedida() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Agentes a medida · optimización de procesos con IA"
        titulo="Optimiza los procesos de tu empresa con IA."
        entrada="Contestar las mismas preguntas, pasar albaranes a mano, preparar presupuestos que se parecen mucho: el trabajo que se repite, para un agente. Vemos cómo trabajáis, elegimos qué tarea pasar primero a un agente de IA y la dejamos funcionando con lo que ya usáis."
        acciones={
          <>
            <Link href="/contacto?trabajo=Agente%20a%20medida" className="boton boton-principal">Cuéntanos qué se repite</Link>
            <Link href="/edificio-de-agentes" className="boton boton-secundario">Ver el edificio de agentes</Link>
          </>
        }
        datos={["Con lo que ya usáis", "Probado con casos reales", "Se presupuesta según la tarea"]}
        escena={
          <figure>
            <Image src="/capturas/panel-pales.webp" alt="Ejemplo de panel de control de palés por cliente" width={1400} height={875} className="h-auto w-full rounded-2xl border border-line shadow-[0_30px_60px_-35px_rgb(18_15_42/0.5)]" priority />
            <figcaption className="ejemplo mt-3">Ejemplo de panel de control de palés, con datos inventados</figcaption>
          </figure>
        }
      />

      <Seccion>
        <Encabezado
          titulo="Los procesos que más nos piden."
          entrada={
            <>
              Si el tuyo no está, cuéntanoslo: cada agente se hace para una tarea concreta.{" "}
              <BotonPreguntar pregunta="Tengo una tarea que se repite en mi empresa. ¿Podría hacerla un agente a medida?" className="enlace">Pregúntale a Scila</BotonPreguntar>.
            </>
          }
        />
        <Rejilla elementos={PROCESOS} columnas={4} />
      </Seccion>

      <Seccion id="que-es" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <h2 className="h2">¿Qué es optimizar procesos con IA?</h2>
            <p className="entrada mt-5">
              Es pasar a un agente de inteligencia artificial las tareas que tu equipo repite cada día. El agente lee el mensaje, el audio o el documento, hace la parte repetitiva y deja el resultado donde lo necesitas: en tu hoja, en tu programa o en tu WhatsApp. Lo que necesita tu criterio te llega a ti.
            </p>
            <p className="mt-5 text-muted">
              La diferencia con un programa de los de siempre es que el agente entiende lo que le escriben, aunque cada cliente lo diga a su manera, y no hace falta rellenar un formulario. Lo explicamos con más calma en{" "}
              <Link href="/blog/agente-de-ia-o-chatbot-diferencias" className="enlace">agente de IA o chatbot</Link>.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-raised p-6">
              <p className="flex items-center gap-2 font-semibold">
                <Icono nombre="check-circulo" className="h-5 w-5 text-ok" />
                Lo que sí conviene
              </p>
              <ul className="mt-4 grid gap-3 text-muted">
                {SI_NO.si.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-raised p-6">
              <p className="flex items-center gap-2 font-semibold">
                <Icono nombre="persona" className="h-5 w-5 text-brand-ink dark:text-brand-strong" />
                Lo que sigue siendo tuyo
              </p>
              <ul className="mt-4 grid gap-3 text-muted">
                {SI_NO.no.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Seccion>

      <Seccion id="demos">
        <Encabezado
          titulo="Procesos optimizados que puedes probar."
          entrada="Demos con datos de ejemplo. Ábrelas y tócalo todo: así funcionaría con los datos de tu empresa."
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DEMOS_PROCESOS.map((d) => (
            <li key={d.slug} className="group overflow-hidden rounded-[1.25rem] border border-line bg-raised">
              <Link href={`/${d.slug}`} className="block">
                <Image src={d.captura} alt={`Captura de la demo ${d.nombre}`} width={840} height={525} className="aspect-[16/10] h-auto w-full object-cover" />
              </Link>
              <div className="p-5">
                <p className="text-sm text-muted">{d.sector}</p>
                <h3 className="mt-1 font-semibold">
                  <Link href={`/${d.slug}`} className="hover:underline">{d.nombre}</Link>
                </h3>
                <p className="mt-2 text-[0.95rem] text-muted">{d.resumen}</p>
                <a href={`/${d.slug}/demo`} className="enlace mt-4 inline-flex min-h-11 items-center gap-1.5 font-medium">
                  <Icono nombre="ojo" className="h-4.5 w-4.5" />
                  Abrir la demo
                </a>
              </div>
            </li>
          ))}
        </ul>
        <p className="ejemplo mt-6">Capturas y demos con datos de ejemplo.</p>
      </Seccion>

      <Seccion tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="h2">Una IA que sabe hasta dónde llega.</h2>
            <p className="entrada mt-5">
              El agente contesta con lo que tú le has enseñado. Si una pregunta se sale de ahí, si el cliente quiere negociar o si algo no le cuadra, te pasa la conversación con un resumen para que no tengas que leerla entera. Las decisiones siguen siendo tuyas.
            </p>
            <div className="mt-8 rounded-2xl border border-line bg-raised p-6">
              <p className="flex items-center gap-2 font-semibold"><Icono nombre="flecha-arriba" className="h-5 w-5 text-brand-ink dark:text-brand-strong" />Por dónde empezar</p>
              <p className="mt-2 text-muted">
                Elige un solo proceso: el que más horas os quita o el que más clientes os hace perder por no contestar a tiempo. Empezamos por ahí. Cuando funcione, pasamos al siguiente.
              </p>
            </div>
          </div>
          <div>
            <h3 className="h3">Ejemplos por sector</h3>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {SECTORES.map((s) => (
                <li key={s.titulo} className="py-5">
                  <p className="font-semibold">{s.titulo}</p>
                  <p className="mt-1 text-muted">
                    {s.texto}{" "}
                    {s.href && <Link href={s.href} className="enlace">{s.enlace}</Link>}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="Cómo lo hacemos." />
        <Pasos pasos={PASOS} />
      </Seccion>

      <Preguntas preguntas={FAQ} />

      <BandaFinal
        titulo="¿Qué se repite en tu empresa?"
        texto="Escríbenos y cuéntanoslo en dos líneas. Te decimos qué parte puede hacer un agente y por dónde empezaríamos."
        mensajeWhatsApp="Hola, quiero optimizar un proceso de mi empresa con IA."
      />
    </>
  );
}
