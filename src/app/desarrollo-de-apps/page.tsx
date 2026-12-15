import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MaquetaApp } from "@/components/apps/MaquetaApp";
import { FormularioWhatsApp } from "@/components/contacto/FormularioWhatsApp";
import { CabeceraPagina, Encabezado, JsonLd, Pasos, Preguntas, Rejilla, Seccion } from "@/components/secciones/Bloques";
import { Icono } from "@/components/ui/Icono";
import { COMPARA_APP, DEMOS_COMO_APP, FAQ_APP, INCLUYE_APP, PASOS_APP, TIPOS_APP } from "@/content/apps";
import { DEMOS } from "@/content/demos";
import { EMPRESA } from "@/lib/empresa";
import { ENLACE_CORREO, ENLACE_TELEFONO, PROVEEDOR_SCHEMA, URL_SITIO, enlaceWhatsApp, faqSchema, metadatosDePagina, migas } from "@/lib/sitio";

// Sin precio ni plazo publicados: cada app se presupuesta (14-12-2026). Los
// ejemplos son las demos de la web, apps hechas por nosotros con negocios
// inventados. Contenido en src/content/apps.ts.

const RUTA = "/desarrollo-de-apps";
const MENSAJE = "Hola, quiero presupuesto para una app. Mi negocio es: ";

export const metadata: Metadata = metadatosDePagina({
  titulo: "Desarrollo de apps a medida en Lorca y Murcia",
  descripcion:
    "Apps para el móvil, apps web y programas a medida para tu negocio, con IA si la necesitas. Desde Lorca (Murcia) para toda España. Pide presupuesto.",
  ruta: RUTA,
  imagen: "/og/desarrollo-de-apps.jpg",
});

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL_SITIO}${RUTA}#servicio`,
      name: "Desarrollo de apps a medida",
      serviceType: "Desarrollo de aplicaciones móviles, web y a medida",
      provider: PROVEEDOR_SCHEMA,
      areaServed: { "@type": "Country", name: "España" },
      url: `${URL_SITIO}${RUTA}`,
    },
    migas({ nombre: "Desarrollo de apps", ruta: RUTA }),
    faqSchema(`${RUTA}#preguntas`, FAQ_APP),
  ],
};

export default function DesarrolloDeApps() {
  return (
    <>
      <JsonLd datos={SCHEMA} />
      <CabeceraPagina
        rotulo="Desarrollo de apps desde Lorca (Murcia)"
        titulo="Tu negocio, en su propia app."
        entrada="Apps para el móvil, apps web que se instalan sin pasar por la tienda y programas a medida para el día a día de tu empresa. Con inteligencia artificial dentro si te sirve. Escribe tu negocio y toca tu app aquí al lado."
        acciones={
          <>
            <a href={enlaceWhatsApp(MENSAJE)} target="_blank" rel="noopener" className="boton boton-principal">
              <Icono nombre="whatsapp" />
              Pide tu presupuesto
            </a>
            <a href="#apps" className="boton boton-secundario">Ver apps para tocar</a>
          </>
        }
        datos={["iPhone, Android y ordenador", "Con IA si la necesitas", "Hecha a tu medida"]}
        escena={<MaquetaApp />}
      />

      <Seccion>
        <Encabezado
          titulo="La app que necesita tu negocio."
          entrada="Para tus clientes, para tu equipo o para las dos cosas. Te decimos cuál te conviene cuando vemos tu idea."
        />
        <Rejilla elementos={TIPOS_APP} columnas={4} />
      </Seccion>

      <Seccion id="tienda-o-web" tono="gris">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Encabezado
            titulo="¿App de tienda o app web?"
            entrada="Las dos se instalan en el móvil con su icono y mandan avisos. Cambia dónde se consigue y lo rápido que llega cada mejora."
          />
          <table className="w-full border-collapse text-left text-[0.95rem]">
            <caption className="sr-only">Diferencias entre una app de tienda y una app web instalable</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="w-[28%] py-3 pr-3"><span className="sr-only">Qué</span></th>
                {COMPARA_APP.columnas.map((c) => (
                  <th key={c} scope="col" className="py-3 pr-3 font-semibold">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARA_APP.filas.map((f) => (
                <tr key={f.t} className="border-b border-line align-top">
                  <th scope="row" className="py-3.5 pr-3 text-sm font-medium text-muted">{f.t}</th>
                  <td className="py-3.5 pr-3">{f.a}</td>
                  <td className="py-3.5 pr-3">{f.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Seccion>

      <Seccion id="apps">
        <Encabezado
          titulo="Apps hechas por nosotros. Tócalas."
          entrada="Seis apps con negocios inventados que funcionan en tu navegador. Pulsa, cambia cosas y mira cómo trabajarían en el tuyo."
        />
        {/* Las demos, de tres en tres en el ordenador. En el móvil, en fila para deslizar: apiladas alargaban mucho la página */}
        <div className="sin-barra -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-12 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {DEMOS.map((d) => (
            <article key={d.slug} className="group flex w-[78%] shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] border border-line bg-raised sm:w-auto">
              <Link href={`/${d.slug}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
                <Image src={d.captura} alt="" width={840} height={525} className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="flex flex-wrap gap-1.5">
                  {(DEMOS_COMO_APP[d.slug] ?? []).map((t) => (
                    <span key={t} className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-ink dark:text-brand-strong">{t}</span>
                  ))}
                </p>
                <h3 className="mt-3 text-[1.15rem] font-semibold leading-snug">
                  <Link href={`/${d.slug}`} className="hover:underline">{d.nombre}</Link>
                </h3>
                <p className="mt-1.5 text-[0.95rem] text-muted">{d.resumen}</p>
                <a href={`/${d.slug}/demo`} className="enlace mt-auto inline-flex min-h-11 items-center gap-1.5 pt-4 font-semibold">
                  Abrir la app
                  <Icono nombre="flecha" className="h-4 w-4" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="ejemplo mt-5">Capturas y apps con datos de ejemplo: nada de lo que pulses se envía a nadie. <span className="sm:hidden">Desliza para verlas todas.</span></p>
        {/* Franja aparte, fuera de la rejilla: así no la descuadra aunque cambie el número de demos */}
        <div className="mt-8 flex flex-col gap-5 rounded-[1.25rem] border border-dashed border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="flex gap-4">
            <Icono nombre="app" className="mt-0.5 h-8 w-8 shrink-0 text-brand-ink dark:text-brand-strong" />
            <div>
              <h3 className="text-[1.3rem] font-semibold leading-snug">¿Tu sector no está?</h3>
              <p className="mt-1 text-muted">Cuéntanos cómo trabajáis y te decimos qué app os ahorraría más trabajo.</p>
            </div>
          </div>
          <a href={enlaceWhatsApp(MENSAJE)} target="_blank" rel="noopener" className="boton boton-principal shrink-0 self-start sm:self-auto">
            <Icono nombre="whatsapp" />
            Cuéntanos tu idea
          </a>
        </div>
      </Seccion>

      <Seccion id="incluye" tono="gris">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-[1.5rem] border border-line bg-raised p-8">
            <h2 className="h3">Tu app</h2>
            <ul className="mt-6 grid gap-3.5">
              {INCLUYE_APP.map((i) => (
                <li key={i} className="flex gap-3"><Icono nombre="check" className="mt-1 h-5 w-5 shrink-0 text-ok" />{i}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5">
            <div className="rounded-[1.5rem] bg-night p-8 text-night-ink">
              <p className="text-sm text-night-muted">Precio</p>
              <p className="mt-1 text-[2rem] font-semibold leading-tight [font-stretch:85%]">A tu medida</p>
              <p className="mt-2 text-night-muted">Cada app es distinta: depende de las pantallas, de si va a las tiendas, de la IA y de lo que conectamos. Te pasamos presupuesto con el plazo.</p>
            </div>
            <div className="rounded-[1.5rem] border border-line bg-raised p-8">
              <p className="font-semibold">¿Tienes la idea en un papel?</p>
              <p className="mt-2 text-muted">Nos vale. Mándanos una foto por WhatsApp y te decimos cómo la haríamos.</p>
            </div>
          </div>
        </div>
      </Seccion>

      <Seccion>
        <Encabezado titulo="De la idea a tu app." entrada="Somos una agencia de Lorca (Murcia) y trabajamos a distancia con negocios de toda España." />
        <Pasos pasos={PASOS_APP} />
        <div className="mt-20">
          <h2 className="h3">Súmale lo que necesites</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { href: "/agente-whatsapp-ia", k: "Agente de WhatsApp", t: "Hermes", x: "Contesta a tus clientes a cualquier hora, con tu mismo número, y da citas." },
              { href: "/optimizacion-de-procesos-con-ia", k: "Agentes a medida", t: "Tareas que se hacen solas", x: "Presupuestos, facturas, albaranes y lo que hoy se pasa a mano." },
              { href: "/paginas-web-3d", k: "Páginas web 3D", t: "Una web que se recuerda", x: "Con movimiento, adaptada al móvil y conectada a tu WhatsApp." },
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

      <Preguntas preguntas={FAQ_APP} />

      <section className="bg-night py-20 text-night-ink md:py-28">
        <div className="contenedor grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="h2">¿Hacemos la tuya?</h2>
            <p className="mt-5 max-w-xl text-[1.15rem] text-night-muted">
              Cuéntanos tu negocio y para qué quieres la app. Te decimos cuál te conviene y te pasamos presupuesto.
            </p>
            <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-night-muted">
              <a href={ENLACE_TELEFONO} className="hover:text-white"><span className="num">{EMPRESA.telefono}</span></a>
              <a href={`${ENLACE_CORREO}?subject=Presupuesto%20app`} className="hover:text-white">{EMPRESA.email}</a>
            </p>
          </div>
          <FormularioWhatsApp
            tono="noche"
            boton="Pedir presupuesto"
            plantilla="Hola, quiero presupuesto para una app. Mi negocio: {negocio}. La app serviría para: {idea}."
            campos={[
              { nombre: "negocio", etiqueta: "Qué hace tu negocio", placeholder: "Gimnasio en Lorca" },
              { nombre: "idea", etiqueta: "Para qué quieres la app", placeholder: "Que mis clientes reserven las clases", opcional: true },
            ]}
          />
        </div>
      </section>
    </>
  );
}
