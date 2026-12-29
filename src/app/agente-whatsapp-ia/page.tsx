import type { Metadata } from "next";
import Link from "next/link";
import { MovilChat } from "@/components/escenas/Escenas";
import { CalculadoraHermes } from "@/components/hermes/CalculadoraHermes";
import { PlanesHermes } from "@/components/hermes/PlanesHermes";
import { BandaFinal, CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import {
  CONDICIONES_HERMES,
  CONEXION_HERMES,
  FAQ_HERMES,
  FUNCIONES_HERMES,
  GARANTIAS_HERMES,
  HERMES_TARIFAS,
  PASOS_HERMES,
  PLANES_HERMES,
} from "@/content/hermes";
import { EMPRESA } from "@/lib/empresa";
import { PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

const RUTA = "/agente-whatsapp-ia";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Agente de WhatsApp con IA para empresas: Hermes",
  descripcion: `Hermes, agente de WhatsApp con IA: contesta a tus clientes a cualquier hora con tu número de WhatsApp Business y da citas. Desde ${Math.min(...PLANES_HERMES.map((p) => p.precioMes))} €/mes, 15 días gratis.`,
  ruta: RUTA,
  imagen: "/og/agente-whatsapp-ia.jpg",
});

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#hermes`,
      name: "Hermes, agente de WhatsApp con IA",
      alternateName: ["Chatbot de WhatsApp con IA para empresas", "Agente de WhatsApp Business con IA"],
      serviceType: "Agente de WhatsApp con inteligencia artificial para negocios",
      description:
        "Hermes contesta el WhatsApp de un negocio a cualquier hora con su mismo número, entiende audios, da, cambia y anula citas con recordatorio y ayuda a vender.",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
      offers: PLANES_HERMES.map((p) => ({
        "@type": "Offer",
        name: p.nombre,
        price: String(p.precioMes),
        priceCurrency: "EUR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: String(p.precioMes), priceCurrency: "EUR", unitText: "MONTH", valueAddedTaxIncluded: false },
        description: `${p.lema}. ${p.mensajes} mensajes al mes.`,
      })),
    },
    migas({ nombre: "Hermes, agente de WhatsApp", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ_HERMES),
  ],
};

const COMPARA = [
  {
    titulo: "Chatbot de botones",
    icono: "menu",
    bien: false,
    puntos: [
      "El cliente elige en un menú: «pulsa 1 para pedir cita»",
      "Si escribe a su manera o manda un audio, se pierde",
      "Solo contesta lo que alguien dejó escrito",
    ],
  },
  {
    titulo: "Agente con IA, como Hermes",
    icono: "check-circulo",
    bien: true,
    puntos: [
      "El cliente escribe como siempre, también con audios",
      "Mira tu agenda, da la cita y se la recuerda",
      "Te pasa lo que no sabe, con un resumen",
    ],
  },
];

const NEGOCIOS: { titulo: string; texto: string; icono: string; href?: string; enlace?: string }[] = [
  {
    titulo: "Peluquerías y estética",
    texto: "Da citas a cualquier hora, las recuerda y, si alguien cancela, ofrece el hueco a tu lista de espera.",
    icono: "agenda",
  },
  {
    titulo: "Clínicas, dentistas y fisios",
    texto: "Contesta dudas de horarios y servicios, da la cita y pide que el paciente confirme dos horas antes.",
    icono: "corazon",
  },
  {
    titulo: "Restaurantes y bares",
    texto: "Toma reservas y contesta si hay mesa, el horario o la carta sin que tengas que soltar la bandeja.",
    icono: "plato",
    href: "/ia-para-restaurantes",
    enlace: "IA para restaurantes",
  },
  {
    titulo: "Talleres y concesionarios",
    texto: "Da cita de taller y contesta al que pregunta por un coche a las once de la noche.",
    icono: "coche",
    href: "/ia-para-concesionarios",
    enlace: "IA para concesionarios y talleres",
  },
  {
    titulo: "Tiendas y comercios",
    texto: "Contesta precios y horarios, apunta encargos para recoger y avisa a tus clientes de las promociones.",
    icono: "estrella",
  },
  {
    titulo: "Reformas y servicios",
    texto: "Sigue los presupuestos que no han contestado y vuelve a escribir a quien hace tiempo que no te llama.",
    icono: "documento",
  },
];

export default function Hermes() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Hermes · chatbot de WhatsApp con IA"
        titulo="Agente de WhatsApp con IA que contesta a tus clientes a cualquier hora."
        entrada="Tus clientes escriben cuando pueden: a las once de la noche, en domingo, con un audio de un minuto. Hermes les contesta al momento con tu información, les da cita en tu agenda y te deja a ti solo lo que necesita una persona. Con tu mismo número de WhatsApp Business."
        acciones={
          <>
            <a href={enlaceWhatsApp("Hola, Hermes")} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Pruébalo: escribe a Hermes
            </a>
            <a href="#planes" className="boton boton-secundario">Ver planes y precios</a>
          </>
        }
        datos={["Desde 59 € al mes", "Sin permanencia", "Con tu número", `${HERMES_TARIFAS.diasPrueba} días gratis si ya usas WhatsApp Business`]}
        escena={
          <figure className="flex flex-col items-center lg:items-end">
            <MovilChat
              negocio="Peluquería Alba"
              iniciales="PA"
              sello="CITA RESERVADA"
              lineas={[
                { de: "cliente", texto: "Nota de voz (0:14): «¿Tenéis hueco el viernes por la tarde para cortar y peinar?»", hora: "23:47" },
                { de: "agente", texto: "¡Hola! El viernes tengo libre a las 17:30 y a las 19:00. ¿Cuál te va mejor?", hora: "23:47" },
                { de: "cliente", texto: "A las 19:00", hora: "23:48" },
                { de: "agente", texto: "Hecho: viernes a las 19:00, corte y peinado. Te lo recuerdo el jueves.", hora: "23:48" },
              ]}
            />
            <figcaption className="ejemplo mt-4">Ejemplo con datos inventados</figcaption>
          </figure>
        }
      />

      <div className="border-b border-line bg-ok-soft">
        <div className="contenedor flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">
            Hermes ya contesta el WhatsApp de Scila AI. Escríbele ahora al <span className="num">{EMPRESA.telefono}</span> y pregúntale lo que le preguntaría uno de tus clientes.
          </p>
          <a href={enlaceWhatsApp("Hola, Hermes")} target="_blank" rel="noopener" className="boton boton-whatsapp shrink-0">
            <Icono nombre="whatsapp" />
            Abrir WhatsApp
          </a>
        </div>
      </div>

      <Seccion id="que-es" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:items-start">
          <div>
            <h2 className="h2">¿Qué es un agente de WhatsApp con IA?</h2>
            <p className="entrada mt-5">
              Es un programa que contesta el WhatsApp de tu negocio por ti. No va con un menú de botones: entiende lo que escribe cada cliente con sus palabras, también los audios, y hace tareas, como dar una cita o cambiarla. Lo que no sabe, o lo que tienes que decidir tú, te lo pasa con un resumen.
            </p>
            <p className="mt-5 text-muted">
              Por eso no es el chatbot de toda la vida: lo contamos con ejemplos en{" "}
              <Link href="/blog/agente-de-ia-o-chatbot-diferencias" className="enlace">agente de IA o chatbot</Link>. Se conecta a tu WhatsApp Business a través de Meta, que cobra sus mensajes aparte; lo explicamos con números en{" "}
              <Link href="/blog/cuanto-cuesta-un-chatbot-de-whatsapp" className="enlace">cuánto cuesta un chatbot de WhatsApp</Link>.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {COMPARA.map((c) => (
              <div key={c.titulo} className="rounded-2xl border border-line bg-raised p-6">
                <p className="flex items-center gap-2 font-semibold">
                  <Icono nombre={c.icono} className={`h-5 w-5 ${c.bien ? "text-ok" : "text-muted"}`} />
                  {c.titulo}
                </p>
                <ul className="mt-4 grid gap-3 text-muted">
                  {c.puntos.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Seccion>

      <Seccion id="que-hace">
        <Encabezado
          titulo="Qué hace Hermes por tu negocio."
          entrada="Lo preparamos con tu información: tus servicios, tus precios, tus horarios y tu forma de hablar. Hermes contesta con eso y con nada más."
        />
        <Rejilla elementos={FUNCIONES_HERMES.map((f) => ({ titulo: f.titulo, texto: f.texto, icono: f.icono, nota: f.planes }))} />

        <div id="negocios" className="mt-24 scroll-mt-28 border-t border-line pt-16">
          <Encabezado
            titulo="En qué empresas encaja."
            entrada="Sobre todo en las que reciben muchas preguntas repetidas o trabajan con citas, reservas o encargos. Algunos ejemplos de lo que haría Hermes:"
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {NEGOCIOS.map((n) => (
              <li key={n.titulo} className="flex flex-col rounded-2xl border border-line bg-raised p-6">
                <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-ink dark:text-brand-strong">
                  <Icono nombre={n.icono} />
                </span>
                <h3 className="text-[1.15rem] font-semibold leading-snug">{n.titulo}</h3>
                <p className="mt-2 text-muted">{n.texto}</p>
                {n.href && (
                  <Link href={n.href} className="enlace mt-4 inline-flex min-h-11 items-center gap-1.5 self-start font-medium">
                    {n.enlace}
                    <Icono nombre="flecha" className="h-4 w-4" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Seccion>

      <Seccion id="numero" tono="gris">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <h2 className="h2">Con tu mismo número.</h2>
            <p className="entrada mt-5">
              Tus clientes siguen escribiendo al WhatsApp de siempre. Tú ves y contestas todas las conversaciones desde tu panel, y puedes entrar en cualquiera cuando quieras.
            </p>
            <p className="mt-5 text-muted">
              La conexión la hacemos nosotros en una reunión de 30 minutos: tú solo escaneas un código QR y pones tu tarjeta para Meta. Si tienes activado el agente de IA de Meta en ese número, hay que desactivarlo antes: WhatsApp solo admite uno por número.
            </p>
          </div>
          <ul className="divide-y divide-line rounded-[1.25rem] border border-line bg-raised">
            {CONEXION_HERMES.map((c) => (
              <li key={c.situacion} className="grid gap-2 p-5 sm:grid-cols-[1fr_auto] sm:gap-6">
                <div>
                  <p className="font-semibold">{c.situacion}</p>
                  <p className="mt-1 text-muted">{c.hacer}</p>
                </div>
                <p className={`self-start rounded-full px-3 py-1 text-sm font-semibold sm:justify-self-end ${c.listo === "El mismo día" ? "bg-ok-soft text-ok" : "bg-surface text-muted"}`}>
                  {c.listo}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 text-sm text-muted">
          Si te ponemos un número nuevo, la línea es de Scila AI y la cuenta de WhatsApp va a tu nombre; si te das de baja, la línea vuelve a Scila AI.
        </p>
      </Seccion>

      <Seccion id="planes">
        <Encabezado titulo="Planes y precios." entrada="Tres planes, todos con agenda desde el más barato. Sin permanencia y sin IVA." className="mb-10" />
        <PlanesHermes />
        <dl className="mt-14 grid gap-x-10 gap-y-8 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {CONDICIONES_HERMES.map((c) => (
            <div key={c.titulo}>
              <dt className="font-semibold">{c.titulo}</dt>
              <dd className="mt-1.5 text-muted">{c.texto}</dd>
            </div>
          ))}
        </dl>
      </Seccion>

      <Seccion id="calcula" tono="gris">
        <Encabezado
          titulo="Calcula tu mes."
          entrada="Mueve la barra con los mensajes que te llegan al mes y mira lo que pagarías con cada plan, contando también lo que cobra WhatsApp (Meta) aparte."
          className="mb-12"
        />
        <CalculadoraHermes />
      </Seccion>

      <Seccion id="empezar">
        <Encabezado titulo="Cómo empezar." entrada="Si ya usas WhatsApp Business, Hermes puede estar contestando el mismo día." />
        <Pasos pasos={PASOS_HERMES} />
        <div className="mt-20 grid gap-8 rounded-[1.5rem] bg-surface p-8 md:grid-cols-3 md:p-10">
          <h2 className="h3 md:col-span-3">Sin letra pequeña</h2>
          {GARANTIAS_HERMES.map((g) => (
            <div key={g.titulo}>
              <p className="flex items-center gap-2 font-semibold"><Icono nombre="escudo" className="h-5 w-5 text-brand-ink dark:text-brand-strong" />{g.titulo}</p>
              <p className="mt-2 text-muted">{g.texto}</p>
            </div>
          ))}
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ_HERMES} />

      <BandaFinal
        titulo="Escríbele a Hermes ahora."
        texto="Pregúntale lo que le preguntaría uno de tus clientes. Así ves cómo contestaría en tu negocio, y si te convence, te ayudamos a elegir plan."
        mensajeWhatsApp="Hola, Hermes"
        boton={`Abrir WhatsApp · ${EMPRESA.telefono}`}
      />
    </>
  );
}
