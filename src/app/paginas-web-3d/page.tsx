import type { Metadata } from "next";
import Link from "next/link";
import { FormularioWhatsApp } from "@/components/contacto/FormularioWhatsApp";
import { CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { Maqueta3D } from "@/components/webs3d/Maqueta3D";
import { VisorEjemplos } from "@/components/webs3d/VisorEjemplos";
import { FAQ_WEB3D, INCLUYE_WEB3D, MONTAJE_WEB3D, PASOS_WEB3D, POR_QUE_WEB3D } from "@/content/webs3d";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Sin precios publicados: cada web se presupuesta. Sin trabajos de clientes
// que enseñar todavía: cuando los haya (con permiso), irán aparte de los
// ejemplos inventados.

const RUTA = "/paginas-web-3d";
const MENSAJE = "Hola, quiero presupuesto para una web 3D. Mi negocio es: ";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Páginas web 3D y diseño web en Lorca y Murcia",
  descripcion:
    "Diseño de páginas web en 3D para negocios, desde Lorca (Murcia): con movimiento, adaptadas al móvil y conectadas a tu WhatsApp. Listas en una semana como máximo. Pide tu presupuesto.",
  ruta: RUTA,
  imagen: "/og/paginas-web-3d.jpg",
});

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Diseño de páginas web 3D",
      serviceType: "Diseño web a medida con 3D y animación",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Páginas web 3D", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ_WEB3D),
  ],
};

export default function Webs3D() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Diseño de páginas web 3D desde Lorca (Murcia)"
        titulo="Tu web, en 3D. Lista en una semana."
        entrada="Webs de última generación, con movimiento y profundidad, que hacen que tu negocio parezca de marca grande. Adaptadas al móvil y conectadas a tu WhatsApp. Escribe tu negocio y mírala aquí al lado."
        acciones={
          <>
            <a href={enlaceWhatsApp(MENSAJE)} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Pide tu presupuesto
            </a>
            <a href="#ejemplos" className="boton boton-secundario">Ver webs de ejemplo</a>
          </>
        }
        datos={["Lista en una semana como máximo", "Adaptada al móvil", "Alojamiento, dominio y SEO básico cada mes"]}
        escena={<Maqueta3D />}
      />

      <Seccion>
        <Encabezado titulo="Así se monta tu web." entrada="De tu marca a publicada, en cinco pasos y en una semana como máximo." />
        <Pasos pasos={MONTAJE_WEB3D} />
      </Seccion>

      <Seccion id="ejemplos" tono="gris">
        <Encabezado
          titulo="Así podría ser la tuya."
          entrada="Cuatro webs en 3D para negocios inventados, con fotos de verdad. Muévete por ellas como si fueran reales: pasa la carta en 3D, mira la casa de noche o acerca el ratón a la bici."
          className="mb-10"
        />
        <VisorEjemplos />
      </Seccion>

      <Seccion>
        <Encabezado titulo="Una web que no se parece a las demás." entrada="La mayoría de webs de negocios se parecen entre sí. Una web con 3D y movimiento hace que el tuyo se vea distinto desde el primer segundo, sin perder lo importante: que se entienda y que te contacten." />
        <Rejilla elementos={POR_QUE_WEB3D.map((p, i) => ({ ...p, icono: ["cubo", "estrella", "telefono", "whatsapp"][i] }))} columnas={4} />
      </Seccion>

      <Seccion id="incluye" tono="gris">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.5rem] border border-line bg-raised p-8">
            <h2 className="h3">Tu web</h2>
            <ul className="mt-6 grid gap-3.5">
              {INCLUYE_WEB3D.map((i) => (
                <li key={i} className="flex gap-3"><Icono nombre="check" className="mt-1 h-5 w-5 shrink-0 text-ok" />{i}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5">
            <div className="rounded-[1.5rem] bg-night p-8 text-night-ink">
              <p className="text-sm text-night-muted">Plazo</p>
              <p className="mt-1"><span className="num text-[3.2rem] font-semibold leading-none [font-stretch:80%]">7 días</span></p>
              <p className="mt-2 text-night-muted">como máximo, desde que tenemos lo que necesitamos de tu negocio: textos, fotos y logo.</p>
            </div>
            <div className="rounded-[1.5rem] border border-line bg-raised p-8">
              <p className="font-semibold">Una cuota y te olvidas</p>
              <p className="mt-2 text-muted">Alojamiento, dominio y un SEO básico, por una cuota mensual. Te decimos la cifra en el presupuesto.</p>
            </div>
          </div>
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="De la idea a publicada, en una semana." entrada="Somos una agencia de Lorca (Murcia) y trabajamos a distancia con negocios de toda España." />
        <Pasos pasos={PASOS_WEB3D} />
        <div className="mt-20">
          <h2 className="h3">Una web que además trabaja</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { href: "/agente-whatsapp-ia", k: "Agente de WhatsApp", t: "Hermes", x: "Contesta a quien te escribe desde la web a cualquier hora, con tu mismo número, y da citas." },
              { href: "/posicionamiento-seo", k: "Posicionamiento SEO", t: "Que te encuentren", x: "Más allá del SEO básico: en Google, en Google Maps y en ChatGPT, con informe cada mes." },
              { href: "/gestion-de-redes-sociales", k: "Redes sociales", t: "Que te sigan", x: "Llevamos tus redes y llevan gente a tu web. Tú solo apruebas el calendario." },
            ].map((s) => (
              <Link key={s.href} href={s.href} className="rounded-[1.25rem] border border-line p-6 transition-colors hover:border-ink/40">
                <p className="text-sm font-semibold text-brand-ink dark:text-brand-strong">{s.k}</p>
                <p className="mt-1 text-xl font-semibold">{s.t}</p>
                <p className="mt-2 text-muted">{s.x}</p>
              </Link>
            ))}
          </div>
        </div>
      </Seccion>

      <Preguntas preguntas={FAQ_WEB3D} />

      <section className="bg-night py-20 text-night-ink md:py-28">
        <div className="contenedor grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2">¿Hacemos la tuya?</h2>
            <p className="mt-5 max-w-xl text-[1.15rem] text-night-muted">
              Cuéntanos tu negocio y te pasamos presupuesto. En una semana como máximo, tu web en 3D publicada.
            </p>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-night-muted">
              <a href={ENLACE_TELEFONO} className="hover:text-white"><span className="num">{EMPRESA.telefono}</span></a>
              <a href={`${ENLACE_CORREO}?subject=Presupuesto%20web%203D`} className="hover:text-white">{EMPRESA.email}</a>
            </p>
          </div>
          <FormularioWhatsApp
            tono="noche"
            boton="Pedir presupuesto"
            plantilla="Hola, quiero presupuesto para una web 3D. Mi negocio: {negocio}. Mi web actual: {web}."
            campos={[
              { nombre: "negocio", etiqueta: "Qué hace tu negocio", placeholder: "Restaurante en Lorca" },
              { nombre: "web", etiqueta: "Tu web actual", placeholder: "tunegocio.es", opcional: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}
