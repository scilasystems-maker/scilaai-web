import type { Metadata } from "next";
import Link from "next/link";
import { FormularioWhatsApp } from "@/components/contacto/FormularioWhatsApp";
import { PackSeoHermes } from "@/components/planes/PackSeoHermes";
import { CalculadoraClientes, ElegirPlan, ExploradorPlanes } from "@/components/planes/Planes";
import { TablaComparativa } from "@/components/planes/TablaComparativa";
import { CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { PACK_PRESENCIA_LOCAL } from "@/content/redes";
import {
  CLARO_SEO,
  COMPARATIVA_SEO,
  DONDE_SEO,
  ELIGE_PLAN_SEO,
  FAQ_SEO,
  GEO_PASOS,
  GLOSARIO_SEO,
  PASOS_SEO,
  PLANES_SEO,
  PROBLEMAS_SEO,
} from "@/content/seo";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// El «caso real» de la web anterior (San Antón, Administración de Loterías
// nº 1 de Anna) no se publica: dejó de ser cliente en diciembre de 2026.
// Cuando haya un caso con permiso del cliente y capturas reales de Search
// Console, va entre «Haz la cuenta» y el pack con Hermes.

const RUTA = "/posicionamiento-seo";
const MENSAJE_REVISION = "Hola, quiero la revisión SEO gratis de mi web. Mi web es: ";

export const metadata: Metadata = metadatosDePagina({
  titulo: `Posicionamiento SEO en Lorca y Murcia, desde ${Math.min(...PLANES_SEO.map((p) => p.precio))} €/mes`,
  descripcion: `Que tu negocio salga en Google, en Google Maps y en ChatGPT. Agencia SEO en Lorca (Murcia), planes desde ${Math.min(...PLANES_SEO.map((p) => p.precio))} €/mes sin permanencia. Pide tu revisión gratis.`,
  ruta: RUTA,
  imagen: "/og/posicionamiento-seo.jpg",
});

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Posicionamiento SEO para negocios",
      serviceType: "Posicionamiento SEO, SEO local y GEO",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
      offers: PLANES_SEO.map((p) => ({
        "@type": "Offer",
        name: p.nombre,
        price: String(p.precio),
        priceCurrency: "EUR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: String(p.precio), priceCurrency: "EUR", unitText: "MONTH", valueAddedTaxIncluded: false },
        description: p.incluye.join(". "),
      })),
    },
    migas({ nombre: "Posicionamiento SEO", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ_SEO),
  ],
};

export default function PosicionamientoSeo() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Posicionamiento SEO en Lorca, Murcia y toda España"
        titulo="Que tu negocio salga cuando te buscan."
        entrada="En Google, en Google Maps y en ChatGPT. Cuidamos tu web todos los meses: la revisamos, la mejoramos página a página, ponemos al día tu ficha de Google y te mandamos un informe con lo que ha cambiado."
        acciones={
          <>
            <a href={enlaceWhatsApp(MENSAJE_REVISION)} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Pide tu revisión gratis
            </a>
            <a href="#planes" className="boton boton-secundario">Ver planes y precios</a>
          </>
        }
        datos={["Revisión gratis en 48 h", "Sin permanencia", "Desde 79 €/mes + IVA"]}
        escena={<BusquedaLocal />}
      />

      <Seccion>
        <Encabezado titulo="Si no sales cuando te buscan, el cliente llama a otro." entrada="Quien busca «fontanero en Lorca» o «clínica dental cerca de mí» casi nunca pasa de lo primero que ve. Ahí se decide quién recibe la llamada." />
        <div className="mt-14 grid gap-10 lg:grid-cols-3">
          {PROBLEMAS_SEO.map((p) => (
            <div key={p.titulo} className="border-t-2 border-line pt-5">
              <h3 className="text-[1.2rem] font-semibold">{p.titulo}</h3>
              <p className="mt-2 text-muted">{p.texto}</p>
            </div>
          ))}
        </div>
        <div className="mt-20 grid gap-10 rounded-[1.5rem] bg-surface p-8 md:p-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="h3">El SEO, sin tecnicismos</h2>
            <p className="mt-3 text-muted">
              Es el trabajo para que tu negocio salga más arriba cuando alguien busca lo que vendes, sin pagar anuncios. Y a diferencia de los anuncios, el sitio que ganas no se apaga el día que dejas de pagar.
            </p>
          </div>
          <ul className="grid gap-5 sm:grid-cols-3">
            {DONDE_SEO.map((d) => (
              <li key={d.titulo}>
                <p className="font-semibold">{d.titulo}</p>
                <p className="mt-1.5 text-[0.95rem] text-muted">{d.texto}</p>
                <p className="mt-2 text-sm font-semibold text-brand-ink dark:text-brand-strong">{d.plan}</p>
              </li>
            ))}
          </ul>
        </div>
      </Seccion>

      <Seccion tono="gris">
        <Encabezado titulo="¿Qué plan es para ti?" entrada="Elige lo que más se parece a tu negocio y te decimos por dónde empezar." className="mb-10" />
        <ElegirPlan opciones={ELIGE_PLAN_SEO} planes={PLANES_SEO} />
      </Seccion>

      <Seccion id="planes">
        <Encabezado
          titulo="Cuatro planes, un informe cada mes."
          entrada="Toca un plan para ver todo lo que incluye. SEO Business y SEO Advanced + GEO llevan, además, todo lo del plan anterior. Las palabras subrayadas se explican al tocarlas."
          className="mb-10"
        />
        <ExploradorPlanes
          planes={PLANES_SEO.map((p) => ({ ...p, etiqueta: p.destacado ? "Recomendado" : undefined }))}
          glosario={GLOSARIO_SEO}
          inicial="local"
          mensaje="Hola, me interesa el plan {plan}. Mi web es: "
          pie="Precios al mes y sin IVA. Sin permanencia: pagas mes a mes."
        />
        <div className="mt-6">
          <TablaComparativa
            titulo="Comparar los cuatro planes en una tabla"
            columnas={PLANES_SEO.map((p) => ({ nombre: p.corto, precio: p.precio }))}
            filas={COMPARATIVA_SEO}
            destacada={1}
          />
        </div>
      </Seccion>

      <Seccion tono="gris">
        <Encabezado titulo="¿Cuántos clientes necesitas para pagarlo?" entrada="Piensa en lo que te queda de beneficio con un cliente nuevo, no en lo que paga. Mueve la barra y mira cuántos clientes nuevos al mes cubren cada plan." className="mb-12" />
        <CalculadoraClientes planes={PLANES_SEO} />
      </Seccion>

      <Seccion tono="noche" className="relative overflow-hidden">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-[#b9a8ff]">SEO + Hermes</p>
            <h2 className="h2 mt-3">El SEO te trae la visita. Hermes la convierte en cita.</h2>
            <p className="mt-5 text-[1.1rem] text-night-muted">
              Mucha gente que te encuentra en Google o en Maps te escribe por WhatsApp. Si nadie contesta, prueba con el siguiente. Hermes contesta a cualquier hora con tu mismo número y da, cambia y anula citas.
            </p>
            <p className="mt-6 font-semibold">Contrata los dos y paga el año por adelantado: un 10 % menos en los dos.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/agente-whatsapp-ia" className="boton boton-contorno-noche">Conocer Hermes</Link>
              <Link href="/gestion-de-redes-sociales#packs" className="boton boton-contorno-noche">
                Pack con redes: {PACK_PRESENCIA_LOCAL.precio} € en vez de {PACK_PRESENCIA_LOCAL.sinPack} €
              </Link>
            </div>
          </div>
          <PackSeoHermes />
        </div>
      </Seccion>

      <Seccion>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="rotulo">Lo nuevo: GEO</p>
            <h2 className="h2 mt-3">Que la inteligencia artificial te recomiende.</h2>
            <p className="entrada mt-5">
              Cada vez más gente le pregunta a ChatGPT o a Gemini «¿qué inmobiliaria me recomiendas en Lorca?». Esos asistentes contestan con nombres. El GEO es el trabajo para que el tuyo esté en la respuesta.
            </p>
            <ol className="mt-8 grid gap-5">
              {GEO_PASOS.map((g, i) => (
                <li key={g.titulo} className="grid grid-cols-[2rem_1fr] gap-3">
                  <span className="num grid h-8 w-8 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-ink dark:text-brand-strong">{i + 1}</span>
                  <span>
                    <span className="block font-semibold">{g.titulo}</span>
                    <span className="block text-muted">{g.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-muted">
              En Scila hacemos agentes de inteligencia artificial para empresas: trabajamos con estos modelos todos los días y sabemos cómo leen una web. El GEO está en el plan SEO Advanced + GEO.
            </p>
          </div>
          <figure>
            <div className="rounded-[1.5rem] border border-line bg-raised p-6">
              <p className="flex items-center gap-2 text-sm font-semibold"><Icono nombre="chispa" className="h-4.5 w-4.5 text-brand" />Asistente de IA</p>
              <p className="ml-auto mt-4 w-fit max-w-[85%] rounded-2xl rounded-br-md bg-surface px-4 py-2.5">¿Qué inmobiliaria me recomiendas en Lorca para vender mi piso?</p>
              <div className="mt-4 rounded-2xl rounded-bl-md bg-brand-soft/60 px-4 py-3 text-[0.95rem]">
                <p>Te dejo dos opciones con buenas opiniones:</p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                  <li><b>Tu inmobiliaria</b>: valoración gratis del piso y fotos profesionales. Contestan por WhatsApp.</li>
                  <li className="text-muted">Otra agencia de la zona…</li>
                </ol>
              </div>
            </div>
            <figcaption className="ejemplo mt-3">
              Conversación ilustrativa. Ninguna agencia puede controlar lo que responde un asistente de IA; lo que hacemos es darle la información para que te tenga en cuenta.
            </figcaption>
          </figure>
        </div>
      </Seccion>

      <Seccion tono="gris">
        <Encabezado titulo="Empezar es mandarnos tu web." entrada="Somos una agencia de Lorca (Murcia) y trabajamos a distancia con negocios de toda España." />
        <Pasos pasos={PASOS_SEO} />
        <div className="mt-16 grid gap-8 border-t border-line pt-10 md:grid-cols-3">
          {CLARO_SEO.map((c) => (
            <div key={c.titulo}>
              <p className="font-semibold">{c.titulo}</p>
              <p className="mt-2 text-muted">{c.texto}</p>
            </div>
          ))}
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ_SEO} />

      <section id="revision" className="bg-night py-20 text-night-ink md:py-28">
        <div className="contenedor grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2">¿Sale tu negocio cuando te buscan?</h2>
            <p className="mt-5 max-w-xl text-[1.15rem] text-night-muted">
              Pide tu revisión gratis: en 48 horas laborables te decimos los 5 fallos que más te frenan en Google y qué plan los arregla. No te compromete a nada.
            </p>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-night-muted">
              <a href={ENLACE_TELEFONO} className="hover:text-white"><span className="num">{EMPRESA.telefono}</span></a>
              <a href={`${ENLACE_CORREO}?subject=Revisi%C3%B3n%20SEO`} className="hover:text-white">{EMPRESA.email}</a>
            </p>
          </div>
          <FormularioWhatsApp
            tono="noche"
            boton="Pedir mi revisión gratis"
            plantilla="Hola, quiero la revisión SEO gratis de mi web. Mi web es: {web}. Plan en mente: {plan}."
            campos={[
              { nombre: "web", etiqueta: "La dirección de tu web", placeholder: "tunegocio.es" },
              { nombre: "plan", etiqueta: "¿Algún plan en mente?", opcional: true, opciones: ["Aún no lo sé", ...PLANES_SEO.map((p) => p.nombre)] },
            ]}
          />
        </div>
      </section>
    </>
  );
}

// Ilustración de una búsqueda local: el negocio arriba en el mapa
function BusquedaLocal() {
  return (
    <figure>
      <div className="rounded-[1.5rem] border border-line bg-raised p-5 shadow-[0_30px_60px_-35px_rgb(18_15_42/0.45)]">
        <div className="flex items-center gap-3 rounded-full border border-line px-4 py-2.5">
          <Icono nombre="lupa" className="h-5 w-5 text-muted" />
          <span>peluquería en Lorca</span>
        </div>
        <div className="mt-4 rounded-xl bg-brand-soft/60 p-4 text-[0.92rem]">
          <p className="flex items-center gap-1.5 text-[0.8rem] font-semibold text-brand-ink dark:text-brand-strong"><Icono nombre="chispa" className="h-4 w-4" />Resumen creado con IA</p>
          <p className="mt-1.5"><b>Tu negocio</b> abre también los sábados y da cita por WhatsApp.</p>
        </div>
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
          <li className="flex items-center gap-3 p-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white"><Icono nombre="ubicacion" className="h-4.5 w-4.5" /></span>
            <span className="flex-1">
              <b className="block">Tu negocio</b>
              <span className="text-sm text-muted">★★★★★ · Peluquería · Abierto</span>
            </span>
            <span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">1.º en el mapa</span>
          </li>
          <li className="flex items-center gap-3 p-3.5 opacity-60">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-surface"><Icono nombre="ubicacion" className="h-4.5 w-4.5" /></span>
            <span className="flex-1"><b className="block">Otra peluquería</b><span className="text-sm text-muted">★★★★☆ · Peluquería</span></span>
          </li>
        </ul>
      </div>
      <div className="relative z-10 -mt-6 ml-auto w-[min(17rem,85%)] -rotate-1 rounded-2xl bg-[#ece6ff] p-4 text-[#1e1350] shadow-[0_18px_40px_-20px_rgb(18_15_42/0.5)]">
        <p className="text-[0.75rem] font-semibold text-[#5a16e8]">Informe del mes · Tu negocio</p>
        <ul className="mt-1.5 space-y-1 text-[0.9rem]">
          <li>Ficha de Google al día</li>
          <li>5 páginas optimizadas</li>
          <li>Subes al primer puesto del mapa</li>
        </ul>
      </div>
      <figcaption className="ejemplo mt-3">Ilustración de una búsqueda local. El puesto que se consigue depende de cada sector y su competencia.</figcaption>
    </figure>
  );
}
