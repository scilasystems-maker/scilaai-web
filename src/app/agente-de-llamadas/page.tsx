import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LlamadaConFicha } from "@/components/escenas/Escenas";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { BotonPreguntar } from "@/components/secciones/BotonPreguntar";
import { Icono } from "@/components/ui/Icono";
import { PROVEEDOR_SCHEMA, URL_SITIO, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Página nueva (dic. 2026): el agente de llamadas solo estaba en la portada.
// Sin precios ni versiones publicadas todavía: se presupuesta. Cuando existan,
// añadirlos aquí como los planes de Hermes (src/content/hermes.ts).

const RUTA = "/agente-de-llamadas";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Agente de llamadas con IA: recepcionista virtual para tu negocio",
  descripcion:
    "Un agente de IA que coge el teléfono cuando tú no puedes: atiende con el nombre de tu negocio, te deja la ficha hecha y da cita o te avisa. Desde Lorca (Murcia) para toda España.",
  ruta: RUTA,
});

const FUNCIONES = [
  { titulo: "Atiende con tu nombre", texto: "Coge la llamada como el asistente de tu negocio y entiende para qué llaman: una cita, un precio, un pedido, una urgencia.", icono: "telefono" },
  { titulo: "Te deja la ficha hecha", texto: "Quién es, qué quiere y para cuándo. Sin apuntes en un pósit ni llamadas perdidas que nadie devuelve.", icono: "documento" },
  { titulo: "Da cita o te avisa", texto: "Si es una cita, la da en tu agenda. Si hace falta una persona, te pasa el aviso con el resumen para que llames tú.", icono: "agenda" },
  { titulo: "En plena faena", texto: "Cuando estás con un cliente, debajo de un coche, a la hora de comer o con la persiana bajada.", icono: "reloj" },
  { titulo: "Dice que es una IA", texto: "Se presenta como asistente desde la primera frase. Nadie tiene que creerse que habla con una persona.", icono: "escudo" },
  { titulo: "Igual que en WhatsApp", texto: "Usa la misma información que Hermes, tu agente de WhatsApp: lo que cambias en uno, lo sabe el otro.", icono: "whatsapp" },
];

const CASOS = [
  { titulo: "Despachos y asesorías", texto: "Coge las llamadas en temporada alta, apunta el motivo y pasa el aviso a quien corresponda." },
  { titulo: "Talleres", texto: "«¿Está ya mi coche?», «¿me lo miráis esta semana?»: contesta con el estado que marca tu equipo y da cita." },
  { titulo: "Clínicas y centros", texto: "Cambia citas, recuerda qué traer y deja la ficha de quien llama por primera vez." },
  { titulo: "Restaurantes", texto: "Reservas por teléfono a la hora punta, con el número de personas y la hora apuntados." },
];

const PASOS = [
  { titulo: "Detectamos", texto: "Vemos cuántas llamadas recibes, a qué horas se pierden y para qué llama la gente." },
  { titulo: "Diseñamos", texto: "Qué contesta el agente, qué apunta, cuándo da cita y a quién avisa." },
  { titulo: "Automatizamos", texto: "Lo conectamos a tu número y a tu agenda, y lo probamos con llamadas de verdad antes de abrirlo." },
  { titulo: "Acompañamos", texto: "Revisamos contigo las primeras semanas. Cada llamada queda guardada con su resumen." },
];

const FAQ = [
  { p: "¿Cuánto cuesta el agente de llamadas?", r: "Se presupuesta según tu negocio y las llamadas que recibes. Cuéntanos cómo trabajas y te pasamos precio." },
  { p: "¿Mis clientes sabrán que hablan con una IA?", r: "Sí. El agente se presenta como el asistente de tu negocio desde la primera frase." },
  { p: "¿Qué pasa si alguien quiere hablar con una persona?", r: "El agente te pasa el aviso con el resumen de la llamada para que llames tú, o la deriva a quien corresponda si así lo prefieres." },
  { p: "¿Puedo tenerlo junto al agente de WhatsApp?", r: "Sí. Los dos usan la misma información de tu negocio, así que contestan igual por teléfono y por WhatsApp." },
  { p: "¿Trabajáis fuera de Lorca?", r: "Sí. En Lorca y la Región de Murcia podemos ir en persona; con el resto de España trabajamos en remoto." },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Agente de llamadas con IA",
      serviceType: "Recepcionista virtual con inteligencia artificial",
      description: "Agente de IA que atiende las llamadas de un negocio, deja la ficha hecha y da cita o avisa.",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Agente de llamadas", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ),
  ],
};

export default function AgenteDeLlamadas() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Agente de llamadas con IA"
        titulo="Coge el teléfono cuando tú no puedes."
        entrada="En plena faena, a la hora de comer o con la persiana bajada. Un agente atiende con el nombre de tu negocio, entiende para qué llaman y te deja la ficha hecha: quién es, qué quiere y para cuándo."
        acciones={
          <>
            <Link href="/contacto?trabajo=Agente%20de%20llamadas" className="boton boton-principal">Pedir presupuesto</Link>
            <BotonPreguntar pregunta="¿Cómo funcionaría el agente de llamadas en mi negocio?" className="boton boton-secundario">
              <Icono nombre="chat" />
              Pregúntale a Scila
            </BotonPreguntar>
          </>
        }
        datos={["Ninguna llamada sin respuesta", "Ficha hecha de cada llamada", "Se presupuesta según tu negocio"]}
        escena={
          <figure>
            <LlamadaConFicha
              negocio="Talleres Ruiz"
              quien="Andrés Molina"
              frases={[
                { de: "agente", texto: "Talleres Ruiz, buenas tardes. Soy el asistente, ¿en qué te ayudo?" },
                { de: "cliente", texto: "«Me ha salido el testigo del motor, ¿me lo miráis esta semana?»" },
                { de: "agente", texto: "Te lo miramos el jueves a las 9:00. Te mando la cita por WhatsApp." },
              ]}
              ficha={[
                ["Quién", "Andrés Molina"],
                ["Qué quiere", "Testigo del motor"],
                ["Cita", "Jueves, 9:00"],
                ["Aviso", "Confirmación enviada"],
              ]}
            />
            <figcaption className="ejemplo mt-5">Ejemplo con datos inventados</figcaption>
          </figure>
        }
      />

      <Seccion>
        <Encabezado titulo="Lo que hace en cada llamada." entrada="Contesta con tu información y con nada más. Lo que no sabe o lo que es delicado te lo pasa a ti." />
        <Rejilla elementos={FUNCIONES} />
      </Seccion>

      <Seccion tono="gris">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="h2">Donde más se nota.</h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {CASOS.map((c) => (
                <li key={c.titulo} className="py-5">
                  <h3 className="font-semibold">{c.titulo}</h3>
                  <p className="mt-1 text-muted">{c.texto}</p>
                </li>
              ))}
            </ul>
          </div>
          <figure>
            <Image src="/capturas/aviso-llamada.webp" alt="Ejemplo de aviso de llamada que recibe el dueño por WhatsApp" width={640} height={1385} className="mx-auto h-auto w-full max-w-[18rem] rounded-[1.75rem] border border-line" />
            <figcaption className="ejemplo mt-3 text-center">El aviso que te llega por WhatsApp. Ejemplo con datos inventados</figcaption>
          </figure>
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="Cómo lo montamos." />
        <Pasos pasos={PASOS} />
      </Seccion>

      <Preguntas preguntas={FAQ} />

      <BandaFinal
        titulo="¿Cuántas llamadas se te escapan a la semana?"
        texto="Cuéntanos cuántas recibes y a qué horas, y te decimos cómo lo haría el agente en tu negocio y cuánto costaría."
        mensajeWhatsApp="Hola, quiero información del agente de llamadas para mi negocio."
      />
    </>
  );
}

