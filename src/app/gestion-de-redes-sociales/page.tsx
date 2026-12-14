import type { Metadata } from "next";
import Link from "next/link";
import { FormularioWhatsApp } from "@/components/contacto/FormularioWhatsApp";
import { MovilChat } from "@/components/escenas/Escenas";
import { CalculadoraClientes, ElegirPlan, ExploradorPlanes } from "@/components/planes/Planes";
import { TablaComparativa } from "@/components/planes/TablaComparativa";
import { DemoRedes } from "@/components/redes/DemoRedes";
import { CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import {
  COMPARATIVA_REDES,
  CONDICIONES_REDES,
  ELIGE_PLAN_REDES,
  EXTRAS_REDES,
  FAQ_REDES,
  GLOSARIO_REDES,
  PACK_PRESENCIA_LOCAL,
  PASOS_REDES,
  PLANES_REDES,
  QUE_HACEMOS_REDES,
} from "@/content/redes";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// No se enlaza el Instagram de Scila mientras no publique con regularidad
// (la página vende 30 publicaciones al mes). Sin casos ni testimonios.

const RUTA = "/gestion-de-redes-sociales";
const MENSAJE = "Hola, quiero que llevéis las redes de mi negocio. Mi negocio es: ";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Community manager y gestión de redes en Lorca y Murcia",
  descripcion: `Llevamos el Instagram, Facebook, TikTok, LinkedIn y perfil de Google de tu negocio desde Lorca (Murcia). Desde ${Math.min(...PLANES_REDES.map((p) => p.precio))} €/mes; tú solo apruebas el calendario.`,
  ruta: RUTA,
  imagen: "/og/gestion-de-redes-sociales.jpg",
});

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Gestión de redes sociales (community manager)",
      serviceType: "Gestión de redes sociales para negocios",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
      offers: PLANES_REDES.map((p) => ({
        "@type": "Offer",
        name: `Plan ${p.nombre}`,
        price: String(p.precio),
        priceCurrency: "EUR",
        priceSpecification: { "@type": "UnitPriceSpecification", price: String(p.precio), priceCurrency: "EUR", unitText: "MONTH", valueAddedTaxIncluded: false },
        description: p.resumen,
      })),
    },
    migas({ nombre: "Redes sociales", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ_REDES),
  ],
};

export default function Redes() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Community manager y gestión de redes desde Lorca (Murcia)"
        titulo="Tus redes, llevadas por expertos y por IA."
        entrada="Planificamos, creamos, publicamos, respondemos y te enseñamos los resultados cada mes. Tú solo apruebas el calendario."
        acciones={
          <>
            <a href={enlaceWhatsApp(MENSAJE)} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Dime qué plan me conviene
            </a>
            <a href="#prueba" className="boton boton-secundario">Mira cómo quedarían tus redes</a>
          </>
        }
        datos={["Desde 79 €/mes + IVA", "Una persona revisa cada publicación", "Tus cuentas, siempre tuyas"]}
        escena={<CalendarioMes />}
      />

      <Seccion id="prueba">
        <Encabezado titulo="Mira cómo quedarían tus redes." entrada="Escribe el nombre de tu negocio, elige a qué te dedicas y tu color. Toca una publicación para ver su texto." className="mb-12" />
        <DemoRedes />
      </Seccion>

      <Seccion tono="gris">
        <Encabezado
          titulo="Nos encargamos de tus redes de principio a fin."
          entrada="Hacemos el trabajo de un community manager, con un equipo y con IA. Calidad de agencia a precio de negocio local: cinco planes, de 79 € a 699 € al mes."
        />
        <Rejilla elementos={QUE_HACEMOS_REDES.map((q, i) => ({ ...q, icono: ["check-circulo", "chispa", "ojo"][i] }))} />
      </Seccion>

      <Seccion>
        <Encabezado titulo="¿Qué plan es para ti?" entrada="Elige lo que más se parece a tu negocio y te decimos por dónde empezar." className="mb-10" />
        <ElegirPlan
          opciones={ELIGE_PLAN_REDES}
          planes={PLANES_REDES.map((p) => ({ ...p, lema: p.para }))}
        />
      </Seccion>

      <Seccion id="planes" tono="gris">
        <Encabezado
          titulo="Cinco planes, resultados cada mes."
          entrada="Toca un plan para ver todo lo que incluye. Del Local en adelante, cada uno lleva todo lo del anterior. Las palabras subrayadas se explican al tocarlas."
          className="mb-10"
        />
        <ExploradorPlanes
          planes={PLANES_REDES.map((p) => ({ ...p, lema: p.para, nota: `IVA no incluido. Son ${p.piezas}` }))}
          glosario={GLOSARIO_REDES}
          inicial="local"
          mensaje="Hola, me interesa el plan {plan} de redes sociales. Mi negocio es: "
          pie="Precios al mes y sin IVA. Permanencia de 3 meses; después, mes a mes."
        />
        <div className="mt-6">
          <TablaComparativa
            titulo="Ver los cinco planes en una tabla"
            columnas={PLANES_REDES.map((p) => ({ nombre: p.nombre, precio: p.precio }))}
            filas={COMPARATIVA_REDES}
            destacada={2}
            nota="La inversión en anuncios no está incluida: se paga directamente a la plataforma."
          />
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="¿Cuántos clientes necesitas para pagarlo?" entrada="Mueve la barra con lo que te deja de beneficio un cliente nuevo y mira cuántos al mes cubren cada plan." className="mb-12" />
        <CalculadoraClientes planes={PLANES_REDES} />
      </Seccion>

      <Seccion tono="noche">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-[#b9a8ff]">Lo que nos diferencia</p>
            <h2 className="h2 mt-3">Un agente de IA que contesta tus mensajes a cualquier hora.</h2>
            <p className="mt-5 text-[1.1rem] text-night-muted">
              Muchos clientes escriben por Instagram o Facebook cuando ya has cerrado. En el plan Premium IA, un agente les contesta al momento con la información de tu negocio. Siempre se presenta como asistente automático.
            </p>
            <ul className="mt-6 grid gap-2.5">
              {["Responde dudas sobre horarios, precios y servicios", "Toma datos o reservas", "Pasa a una persona lo que no sabe resolver", "Se entrena con la información de tu negocio al empezar"].map((t) => (
                <li key={t} className="flex gap-2.5"><Icono nombre="check" className="mt-1 h-4.5 w-4.5 shrink-0 text-[#4fd1a1]" />{t}</li>
              ))}
            </ul>
            <p className="mt-7 text-night-muted">Viene en Premium IA y se puede añadir a los demás planes por 149 € al mes.</p>
          </div>
          <figure className="flex flex-col items-center">
            <MovilChat
              negocio="Tu restaurante"
              iniciales="TR"
              lineas={[
                { de: "cliente", texto: "Hola, ¿tenéis mesa para cuatro mañana a las 21:00?", hora: "23:41" },
                { de: "agente", texto: "¡Hola! Soy el asistente automático. Mañana a las 21:00 hay mesa para cuatro. ¿A nombre de quién la apunto?", hora: "23:41" },
                { de: "cliente", texto: "De Laura, gracias", hora: "23:42" },
                { de: "agente", texto: "Apuntada, Laura. Mañana a las 21:00, cuatro personas. ¡Os esperamos!", hora: "23:42" },
              ]}
            />
            <figcaption className="mt-4 self-start text-[0.8125rem] text-night-muted">Conversación de ejemplo con datos inventados</figcaption>
          </figure>
        </div>
      </Seccion>

      <Seccion id="packs">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2">Combínalo con otros servicios.</h2>
            <div className="mt-8 grid gap-4">
              <div className="rounded-[1.25rem] border-2 border-brand p-6">
                <p className="text-sm font-semibold text-brand-ink dark:text-brand-strong">Presencia Local</p>
                <p className="mt-1 text-xl font-semibold">Redes Local + SEO Local</p>
                <p className="mt-3">
                  <span className="num text-[2.2rem] font-semibold [font-stretch:82%]">{PACK_PRESENCIA_LOCAL.precio} €</span>
                  <span className="text-muted">/mes en vez de <s>{PACK_PRESENCIA_LOCAL.sinPack} €</s></span>
                </p>
                <p className="mt-2 text-muted">Tu negocio activo en redes y bien colocado en Google y Google Maps.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href={enlaceWhatsApp("Hola, quiero el pack Presencia Local (redes Local + SEO Local).")} target="_blank" rel="noopener" className="boton boton-principal">Quiero el pack</a>
                  <Link href="/posicionamiento-seo#planes" className="boton boton-secundario">Ver SEO Local</Link>
                </div>
              </div>
              <div className="rounded-[1.25rem] border border-line p-6">
                <p className="text-sm font-semibold text-muted">Redes + WhatsApp</p>
                <p className="mt-1 text-xl font-semibold">Un solo entrenamiento para los dos</p>
                <p className="mt-2 text-muted">Si ya tienes nuestro agente de WhatsApp, el de Instagram y Facebook usa la misma información.</p>
                <Link href="/agente-whatsapp-ia" className="enlace mt-4 inline-block font-medium">Conocer Hermes</Link>
              </div>
            </div>
          </div>
          <div>
            <h2 className="h3">Extras</h2>
            <p className="mt-2 text-muted">Cualquier plan se puede ampliar con estos servicios sueltos. Precios sin IVA.</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {EXTRAS_REDES.map((e) => (
                <li key={e.titulo} className="flex items-baseline justify-between gap-6 py-3.5">
                  <span>
                    {e.titulo}
                    {e.nota && <span className="block text-sm text-muted">{e.nota}</span>}
                  </span>
                  <span className="num shrink-0 font-semibold">{e.precio}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Seccion>

      <Seccion tono="gris">
        <Encabezado titulo="En dos semanas, tus redes en marcha." entrada="Somos una agencia de Lorca (Murcia) y llevamos las redes a distancia, estés donde estés." />
        <Pasos pasos={PASOS_REDES} />
        <p className="mt-10 max-w-3xl text-muted">
          Si no hay respuesta al calendario en 3 días laborables, se publica según lo previsto. Cada pieza admite hasta 2 rondas de cambios. Un aviso urgente fuera de calendario (un cierre, un cambio de horario) se publica en 24 horas laborables y cuenta dentro de las publicaciones del plan.
        </p>
        <details className="group mt-12 rounded-[1.5rem] border border-line bg-raised">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 font-semibold [&::-webkit-details-marker]:hidden">
            Condiciones: permanencia de 3 meses, facturación, baja y uso de IA
            <Icono nombre="chevron" className="h-5 w-5 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <dl className="grid gap-x-10 gap-y-6 border-t border-line p-6 sm:grid-cols-2 lg:grid-cols-3">
            {CONDICIONES_REDES.map((c) => (
              <div key={c.titulo}>
                <dt className="font-semibold">{c.titulo}</dt>
                <dd className="mt-1 text-muted">{c.texto}</dd>
              </div>
            ))}
          </dl>
        </details>
      </Seccion>

      <Preguntas preguntas={FAQ_REDES} />

      <section className="bg-night py-20 text-night-ink md:py-28">
        <div className="contenedor grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2">Te preparamos el plan que encaja con tu negocio.</h2>
            <p className="mt-5 max-w-xl text-[1.15rem] text-night-muted">
              Escríbenos, cuéntanos qué haces y dónde quieres llegar, y te decimos qué plan te conviene.
            </p>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-night-muted">
              <a href={ENLACE_TELEFONO} className="hover:text-white"><span className="num">{EMPRESA.telefono}</span></a>
              <a href={`${ENLACE_CORREO}?subject=Gesti%C3%B3n%20de%20redes%20sociales`} className="hover:text-white">{EMPRESA.email}</a>
            </p>
          </div>
          <FormularioWhatsApp
            tono="noche"
            boton="Enviar por WhatsApp"
            plantilla="Hola, quiero que llevéis las redes de mi negocio. Mi negocio: {negocio}. Mis redes: {redes}. Plan en mente: {plan}."
            campos={[
              { nombre: "negocio", etiqueta: "Qué hace tu negocio", placeholder: "Cafetería en Lorca" },
              { nombre: "redes", etiqueta: "Tus redes", placeholder: "@tunegocio", opcional: true },
              { nombre: "plan", etiqueta: "¿Algún plan en mente?", opcional: true, opciones: ["Aún no lo sé", ...PLANES_REDES.map((p) => p.nombre)] },
            ]}
          />
        </div>
      </section>
    </>
  );
}

// Ilustración: el calendario del mes en el móvil del dueño
function CalendarioMes() {
  const dias = Array.from({ length: 30 }, (_, i) => i + 1);
  const publicados = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  return (
    <figure className="flex flex-col items-center lg:items-end">
      <div className="w-full max-w-[21rem] rounded-[2.25rem] bg-night p-5 text-night-ink shadow-[0_40px_70px_-35px_rgb(18_15_42/0.7)]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#5a16e8] font-bold">TN</span>
          <div className="leading-tight">
            <p className="font-semibold">Tu negocio</p>
            <p className="text-sm text-night-muted">Calendario del mes · 30 publicaciones</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-1.5">
          {dias.map((d) => (
            <span key={d} className={`num grid aspect-square place-items-center rounded-md text-[0.75rem] ${publicados.has(d) ? "bg-[#5a16e8] text-white" : "bg-white/8 text-night-muted"}`}>
              {d}
            </span>
          ))}
        </div>
        <div className="mt-4 grid gap-2 text-[0.85rem]">
          <p className="rounded-xl bg-white/8 px-3 py-2"><b className="text-[#4fd1a1]">Publicado · 13:00</b> Menú del día, con foto y texto.</p>
          <p className="rounded-xl bg-white/8 px-3 py-2"><b className="text-[#c8bbff]">Comentario respondido</b> «¿Abrís el domingo?» Sí, de 9 a 14.</p>
          <p className="rounded-xl bg-white/8 px-3 py-2"><b className="text-[#f2b66b]">Te avisamos al momento</b> Una queja en un mensaje privado.</p>
        </div>
        <p className="mt-4 rounded-xl bg-white px-3 py-2.5 text-center text-sm font-semibold text-[#120f2a]">Aprobar calendario</p>
      </div>
      <figcaption className="ejemplo mt-3">Ilustración con datos de ejemplo</figcaption>
    </figure>
  );
}
