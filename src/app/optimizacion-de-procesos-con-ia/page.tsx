import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { PROVEEDOR_SCHEMA, URL_SITIO, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Agentes a medida. La dirección es la que Google ya conoce
// (/optimizacion-de-procesos-con-ia); /agentes-a-medida redirige aquí.
// Faltan datos de la empresa y por eso no salen: plazos, dónde se guardan los
// datos, programas ya conectados y un caso real con permiso del cliente.

const RUTA = "/optimizacion-de-procesos-con-ia";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Agentes a medida: optimización de procesos con IA para pymes",
  descripcion:
    "Detectamos las tareas que tu equipo repite cada día y se las pasamos a un agente de IA: presupuestos, facturas, albaranes, palés, reseñas. Lorca y toda España.",
  ruta: RUTA,
  imagen: "/og/optimizacion-de-procesos-con-ia.jpg",
});

const PROCESOS = [
  { titulo: "Atención por WhatsApp", texto: "Contesta dudas, horarios y disponibilidad con tu información, pide los datos que necesitas y te pasa al cliente cuando toca decidir.", icono: "whatsapp" },
  { titulo: "Llamadas", texto: "Coge el teléfono cuando tú no puedes, apunta quién llama y para qué, y te deja un aviso.", icono: "telefono" },
  { titulo: "Presupuestos", texto: "Prepara el borrador con tus tarifas para que lo revises y lo envíes.", icono: "documento" },
  { titulo: "Facturas y albaranes", texto: "Lee el documento, saca los datos y los pasa a tu hoja de cálculo o a tu programa de gestión.", icono: "tabla" },
  { titulo: "Control de palés y stock", texto: "Apunta entradas y salidas y te enseña en un panel cuántos palés tiene cada cliente.", icono: "cubo" },
  { titulo: "Reseñas", texto: "Pide la reseña de Google cuando termina el trabajo y te avisa si alguien deja una mala.", icono: "estrella" },
];

const SECTORES = [
  { titulo: "Talleres", texto: "El cliente pregunta por WhatsApp si su coche está listo o pide cita para la revisión. El agente contesta y apunta la cita." },
  { titulo: "Restaurantes y catering", texto: "Recoge los datos de una comida de grupo o de un evento y prepara el presupuesto para que lo confirmes." },
  { titulo: "Transporte y logística", texto: "Lleva la cuenta de los palés de cada cliente y avisa cuando un saldo no cuadra." },
  { titulo: "Despachos y asesorías", texto: "Coge las llamadas en temporada alta, apunta el motivo y pasa el aviso a quien corresponda." },
  { titulo: "Concesionarios", texto: "Contesta a quien pregunta por un coche y agenda pruebas y citas de taller.", href: "/ia-para-concesionarios" },
];

const PASOS = [
  { titulo: "Detectamos", texto: "Nos sentamos contigo, en persona en Lorca o por videollamada, y apuntamos qué tareas se repiten, cuántas veces y quién las hace." },
  { titulo: "Diseñamos", texto: "Decidimos qué hace el agente, con qué información contesta y en qué momento te pasa el asunto a ti." },
  { titulo: "Automatizamos", texto: "Lo montamos y lo probamos con casos reales de tu empresa antes de que hable con un cliente." },
  { titulo: "Acompañamos", texto: "Revisamos contigo las primeras semanas y ajustamos lo que haga falta. El agente te deja una nota de todo lo que hace." },
];

const FAQ = [
  { p: "¿Qué procesos conviene automatizar primero?", r: "Los que se repiten muchas veces y siguen siempre los mismos pasos: contestar preguntas habituales, coger citas, pasar datos de un documento a otro. Los que dependen de tu criterio en cada caso van al final." },
  { p: "¿Tengo que cambiar los programas que uso?", r: "Partimos de lo que ya usáis: WhatsApp, vuestro teléfono, vuestras hojas de cálculo. Si algún paso necesita otra herramienta, os lo decimos antes de empezar." },
  { p: "¿Cuánto cuesta un agente a medida?", r: "Se presupuesta según la tarea: cuántas veces se repite, de dónde sale la información y dónde hay que apuntarla. Cuéntanosla y te decimos precio." },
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
        titulo="El trabajo que se repite, para un agente."
        entrada="Contestar las mismas preguntas, pasar albaranes a mano, preparar presupuestos que se parecen mucho. Vemos cómo trabajáis, elegimos qué tarea pasar primero a un agente de IA y la dejamos funcionando con lo que ya usáis."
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
        <Rejilla elementos={PROCESOS} />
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
                    {s.href && <Link href={s.href} className="enlace">Ver IA para concesionarios</Link>}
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
