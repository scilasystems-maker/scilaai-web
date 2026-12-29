import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MovilChat } from "@/components/escenas/Escenas";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Falta el permiso de Huertas Motor para nombrarlos: no se nombra a ningún
// concesionario. El ejemplo es inventado y va marcado.
// SEO (29-12-2026): Google la enseña para «ia para concesionarios» en el
// puesto 21; el titular, «Qué hace la IA» y las preguntas usan también
// «talleres» («ia para talleres mecánicos» está en el mapa de palabras).

const RUTA = "/ia-para-concesionarios";

export const metadata: Metadata = metadatosDePagina({
  titulo: "IA para concesionarios y talleres: leads y citas",
  descripcion:
    "IA para concesionarios y talleres: un agente que contesta por WhatsApp y teléfono, agenda pruebas y citas de taller y avisa a tu comercial. Toda España.",
  ruta: RUTA,
  imagen: "/og/ia-para-concesionarios.jpg",
});

const VENTAS = [
  { titulo: "Contesta al momento", texto: "También por la noche y en fin de semana, a quien escribe por WhatsApp o llama preguntando por un coche.", icono: "chat" },
  { titulo: "Pregunta lo que importa", texto: "Qué modelo busca, cuánto quiere gastar, si va a financiar, si entrega su coche y cuándo puede pasar.", icono: "lupa" },
  { titulo: "Agenda la prueba", texto: "En los huecos que tú le marques, y manda un recordatorio el día antes.", icono: "agenda" },
  { titulo: "Deja la ficha hecha", texto: "Con todo lo hablado, para que tu comercial llame sabiendo de qué va.", icono: "documento" },
];

const TALLER = [
  ["Citas de taller", "Revisión, cambio de aceite, neumáticos. Propone un hueco y lo confirma."],
  ["«¿Está ya mi coche?»", "Contesta con el estado que marque tu equipo."],
  ["Presupuestos de taller", "Prepara el borrador con tus tarifas para que lo revise el jefe de taller."],
  ["Recordatorios", "De revisión e ITV, a los clientes que hayan dado permiso para recibirlos."],
  ["Reseñas", "Pide la reseña de Google después de la entrega o de la reparación."],
];

const PASOS = [
  { titulo: "Detectamos", texto: "Vemos por dónde os llegan los contactos (WhatsApp, teléfono, portales, web) y cuáles se quedan sin contestar." },
  { titulo: "Diseñamos", texto: "Qué contesta el agente, qué datos recoge y a quién avisa en ventas y en taller." },
  { titulo: "Automatizamos", texto: "Lo conectamos a vuestro WhatsApp, vuestro teléfono y vuestra agenda, y lo probamos con conversaciones reales antes de abrirlo a clientes." },
  { titulo: "Acompañamos", texto: "Revisamos las primeras semanas con vuestro equipo. Cada conversación queda guardada con su resumen." },
];

const USOS = [
  { titulo: "Ventas", texto: "Contesta a quien pregunta por un coche, recoge qué busca y agenda la prueba." },
  { titulo: "Taller", texto: "Da citas de revisión, contesta si el coche está listo y prepara presupuestos para revisar." },
  { titulo: "Posventa", texto: "Recordatorios de revisión e ITV a quien ha dado permiso, y petición de reseña después de la entrega." },
  { titulo: "Dirección", texto: "Un resumen de cada día: cuántos contactos, cuántas citas y qué se quedó pendiente." },
];

const FAQ = [
  { p: "¿Qué hace la IA en un concesionario?", r: "Atiende por WhatsApp y por teléfono a quien pregunta por un coche o por el taller, recoge lo que tu equipo necesita saber y deja hecha la prueba o la cita. Cuando llega el momento de tasar, negociar o firmar, le pasa el cliente a una persona." },
  { p: "¿Sirve para un taller mecánico sin concesionario?", r: "Sí. En un taller hace lo mismo que en el taller de un concesionario: da citas, contesta si el coche está listo, prepara el borrador del presupuesto y manda los recordatorios de revisión e ITV a quien haya dado permiso." },
  { p: "¿Sirve para un concesionario oficial y para una compraventa de segunda mano?", r: "Sí. Cambia de dónde sale la información de los coches disponibles y a quién avisa el agente, pero el funcionamiento es el mismo." },
  { p: "¿Qué pasa si el cliente quiere hablar con una persona?", r: "El agente le pasa la conversación a tu equipo en ese momento, o deja un aviso con el resumen si nadie puede atender." },
  { p: "¿Trabajáis fuera de Lorca?", r: "Sí. Vamos en persona a concesionarios de Lorca y de la Región de Murcia, y trabajamos en remoto con toda España." },
  { p: "¿Hacéis esto solo para concesionarios?", r: "No. Montamos agentes para talleres, restaurantes, transportes, despachos y más. Lo contamos en agentes a medida." },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "IA para concesionarios",
      serviceType: "Agente de IA para ventas y taller de concesionarios",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "IA para concesionarios", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ),
  ],
};

export default function Concesionarios() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Concesionarios, compraventas y talleres"
        titulo="IA para concesionarios y talleres, que contesta al momento."
        entrada="Son las diez de la noche y alguien pregunta por WhatsApp por el SUV gris del anuncio. A la mañana siguiente tu comercial está en una prueba y el teléfono del taller suena con el jefe de taller debajo de un coche. Un agente de IA contesta en esos momentos, apunta qué busca cada cliente y deja la cita hecha."
        acciones={
          <>
            <a href={enlaceWhatsApp("Hola, quiero ver la demo de IA para concesionarios.")} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Pide una demo para tu concesionario
            </a>
            <a href="#taller" className="boton boton-secundario">Ver lo del taller</a>
          </>
        }
        escena={
          <figure className="grid gap-4 sm:grid-cols-[1fr_0.9fr] sm:items-end">
            <MovilChat
              negocio="Automóviles del ejemplo"
              iniciales="AU"
              lineas={[
                { de: "cliente", texto: "Hola, ¿sigue disponible el SUV gris del anuncio?", hora: "22:14" },
                { de: "agente", texto: "Sí, sigue disponible. ¿Quieres venir a verlo? ¿Mejor por la mañana o por la tarde?", hora: "22:14" },
                { de: "cliente", texto: "El sábado por la mañana. Tengo un coche para entregar.", hora: "22:15" },
                { de: "agente", texto: "Te reservo el sábado a las 10:30 y el viernes te mando un recordatorio.", hora: "22:16" },
              ]}
            />
            <div className="panel p-5">
              <p className="font-semibold">Ficha para tu comercial</p>
              <dl className="mt-3 divide-y divide-line text-[0.92rem]">
                {[
                  ["Interés", "SUV gris del anuncio"],
                  ["Prueba", "Sábado, 10:30"],
                  ["Entrega", "Utilitario 2017, 98.000 km"],
                  ["Financiación", "Pendiente de preguntar"],
                ].map(([k, v]) => (
                  <div key={k} className="py-2">
                    <dt className="text-muted">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <figcaption className="ejemplo sm:col-span-2">Ejemplo con datos inventados</figcaption>
          </figure>
        }
      />

      <Seccion id="que-hace" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div>
            <h2 className="h2">¿Qué hace la IA en un concesionario?</h2>
            <p className="entrada mt-5">
              Atiende por WhatsApp y por teléfono a quien pregunta por un coche o por el taller, recoge lo que tu equipo necesita saber y deja hecha la prueba o la cita. La venta, la tasación y la firma siguen siendo de tu gente.
            </p>
          </div>
          <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2">
            {USOS.map((u) => (
              <li key={u.titulo} className="border-b border-line py-5">
                <p className="font-semibold">{u.titulo}</p>
                <p className="mt-1 text-muted">{u.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </Seccion>

      <Seccion id="ventas">
        <Encabezado titulo="En ventas." entrada="Es un agente que atiende por WhatsApp y por teléfono a quien pregunta por un coche, recoge lo que tu equipo necesita saber y le pasa el cliente a una persona cuando llega el momento de negociar." />
        <Rejilla elementos={VENTAS} columnas={4} />
      </Seccion>

      <Seccion id="taller" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <h2 className="h2">En el taller.</h2>
            <ul className="mt-8 divide-y divide-line border-y border-line">
              {TALLER.map(([t, x]) => (
                <li key={t} className="py-4">
                  <p className="font-semibold">{t}</p>
                  <p className="mt-1 text-muted">{x}</p>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl border border-line bg-raised p-6">
              <p className="font-semibold">¿Tienes un taller mecánico sin concesionario?</p>
              <p className="mt-2 text-muted">
                Todo lo de esta lista sirve igual para un taller independiente. Y si quieres ver dónde gana y dónde pierde dinero un taller, abre el{" "}
                <a href="/analista-de-negocio/demo?negocio=taller" className="enlace">analista de negocio con un taller de ejemplo</a>.
              </p>
            </div>
            <div className="mt-5 rounded-2xl border border-line bg-raised p-6">
              <p className="font-semibold">Lo que sigue haciendo tu equipo</p>
              <p className="mt-2 text-muted">
                La tasación del usado, la negociación y la firma son de tu gente. El agente prepara la conversación y se aparta en cuanto el cliente pide hablar con una persona.
              </p>
            </div>
          </div>
          <figure>
            <Image src="/capturas/whatsapp-taller.webp" alt="Ejemplo de cita de taller por WhatsApp" width={640} height={1385} className="mx-auto h-auto w-full max-w-[18rem] rounded-[1.75rem] border border-line" />
            <figcaption className="ejemplo mt-3 text-center">Ejemplo de cita de taller por WhatsApp, con datos inventados</figcaption>
          </figure>
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="Cómo lo montamos en tu concesionario." />
        <Pasos pasos={PASOS} />
        <p className="mt-12 text-muted">
          ¿No tienes concesionario? Mira lo que hacemos para otros sectores en <Link href="/optimizacion-de-procesos-con-ia" className="enlace">agentes a medida</Link>.
        </p>
      </Seccion>

      <Preguntas preguntas={FAQ} />

      <BandaFinal
        titulo="¿Cuántos mensajes se quedan sin contestar en tu concesionario?"
        texto="Escríbenos y te enseñamos la demo funcionando. Si te encaja, vemos juntos por dónde empezar: ventas o taller."
        mensajeWhatsApp="Hola, quiero ver la demo de IA para concesionarios."
        boton="Pedir demo por WhatsApp"
      />
    </>
  );
}
