import type { Metadata } from "next";
import { Cabecera3D } from "@/components/portada/Cabecera3D";
import { AgentesPestanas } from "@/components/portada/AgentesPestanas";
import { Demos } from "@/components/portada/Demos";
import { Servicios } from "@/components/portada/Servicios";
import { Motor } from "@/components/scila/Motor";
import { anioActual } from "@/lib/anio";
import { EMPRESA } from "@/lib/empresa";
import {
  DESCRIPCION_INICIO,
  NOMBRE_SITIO,
  URL_SITIO,
  metadatosDePagina,
} from "@/lib/sitio";

export const metadata: Metadata = metadatosDePagina({
  descripcion: DESCRIPCION_INICIO,
  ruta: "/",
});

// Datos estructurados para buscadores: solo datos reales y confirmados. La
// dirección va sin calle: en Google Maps somos empresa de servicios en zona
// (no se atiende al público en el domicilio). sameAs enlaza la web con la ficha
// de Google y las redes, para que Google sepa que son la misma empresa.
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
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lorca",
    postalCode: "30815",
    addressRegion: "Región de Murcia",
    addressCountry: "ES",
  },
  areaServed: [
    { "@type": "City", name: "Lorca" },
    { "@type": "AdministrativeArea", name: "Región de Murcia" },
    { "@type": "Country", name: "España" },
  ],
  hasMap: "https://www.google.com/maps?cid=10371347366928195483",
  sameAs: [
    "https://www.google.com/maps?cid=10371347366928195483",
    "https://www.facebook.com/scilaai",
    "https://www.instagram.com/scilaai/",
    "https://www.youtube.com/@ScilaAI",
  ],
};

// Toda la web es una página. El HTML sale del servidor (buscadores, lectores
// de pantalla y primera pintura) y el motor de Scila (Motor.tsx) le da vida:
// la línea, la demostración, las escenas de ejemplo y el formulario.
export default async function Inicio() {
  const anio = await anioActual();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZACION) }}
      />
      <a className="skiplink" href="#scila">Saltar al contenido</a>
      <canvas id="cv" aria-hidden="true"></canvas>
      <div id="veil" aria-hidden="true"></div>

      <header className="top">
        <a className="brand" href="#portada" aria-label="Scila AI, ir al inicio"><span className="brand-mark" aria-hidden="true"></span>Scila AI</a>
        <div className="mid">
          <nav className="nav" aria-label="Secciones">
            <a href="#scila">Prueba a Scila</a><a href="#agentes">Agentes</a><a href="#demos">Demos</a><a href="#preguntas">Preguntas</a><a href="#contacto">Contacto</a>
          </nav>
          <ol className="acts" id="acts" aria-label="Partes de la demostración">
            <li aria-current="step"><b>1</b>Habla</li><li><b>2</b>La noche</li><li><b>3</b>La escala</li><li><b>4</b>Tu mañana</li>
          </ol>
        </div>
        <div className="right">
          <button className="themeb" id="themeb" type="button" aria-label="Cambiar a modo oscuro"><svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg><svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg></button>
          <a className="hablemos" href="#contacto">Hablemos</a>
          <button className="exit" id="exit" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>Salir de la demo</button>
        </div>
      </header>
      <button className="skip" id="skip" type="button">Saltar al resumen</button>

      <main>
      <Cabecera3D />

      <section className="act on" id="a1" aria-label="Habla con Scila">
        <div className="a1-hd">
          <p className="a1-k"><span className="a1-av" aria-hidden="true"><svg viewBox="0 0 22 14"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></span>Pruébalo ahora, sin registrarte</p>
          <h2 className="greet" id="scila">Scila Intelligence</h2>
        </div>
        <div id="vslot" aria-hidden="true"></div>
        <div className="talk">
          <div className="log" id="log" aria-live="polite"></div>
          <form className="composer" id="form" noValidate>
            <div className="chips" id="chips"></div>
            <div className="field">
              <label htmlFor="inp" className="sr">Tu respuesta para Scila</label>
              <input id="inp" autoComplete="off" placeholder="Tengo un taller en Lorca y se me escapan llamadas" />
              <button className="send" type="submit" aria-label="Enviar a Scila"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" /></svg></button>
            </div>
            <p className="err" id="err" role="alert"></p>
            <a className="more" href="#agentes">O baja y mira qué hace cada agente <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13M6 13l6 6 6-6" /></svg></a>
          </form>
        </div>
      </section>

      <section className="mesa" id="agentes" aria-labelledby="t-mesa">
        <div className="ag-hd">
          <h2 className="h" id="t-mesa">Elige tu agente.</h2>
          <p className="lead">Trabajan dentro de tu WhatsApp, tu teléfono y tus hojas de siempre, y te dejan una nota de todo lo que hacen.</p>
        </div>
        <AgentesPestanas
          pestanas={[
            { id: "whatsapp", etiqueta: "WhatsApp", icono: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18.5V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8.5z" /><path d="M8.5 9.5h7M8.5 12.5h4" /></svg> },
            { id: "llamadas", etiqueta: "Llamadas", icono: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4-2 1.3a10.5 10.5 0 0 0 5.2 5.2l1.3-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" /></svg> },
            { id: "medida", etiqueta: "A medida", icono: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3.5H7a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7.5z" /><path d="M14 3.5v4h4M9 12h6M9 15.5h4" /></svg> },
          ]}
          paneles={[
            <article className="chap" id="whatsapp" aria-labelledby="t-wa" key="whatsapp">
              <div className="txt">
                <h3 className="h3" id="t-wa">Agente de WhatsApp</h3>
                <p className="lead">Contesta al momento, de día y de noche, con tus precios y tu forma de hablar.</p>
                <ul className="does">
                  <li>Responde precios, horarios y dudas.</li>
                  <li>Da, cambia y anula citas, con recordatorio.</li>
                  <li>Te pasa lo delicado con todo el contexto.</li>
                </ul>
                <div className="planes" aria-label="Planes de Hermes, el agente de WhatsApp">
                  <div className="plan"><b>Hermes Go</b><span className="pr">59€<small>/mes</small></span><span className="lm">Tu agenda en WhatsApp</span></div>
                  <div className="plan"><b>Hermes Pro</b><span className="pr">99€<small>/mes</small></span><span className="lm">Agenda llena, sin plantones</span></div>
                  <div className="plan"><b>Hermes Max</b><span className="pr">169€<small>/mes</small></span><span className="lm">Vende mientras trabajas</span></div>
                </div>
                <p className="ver-note">Precios sin IVA.</p>
                <div className="ver-acts">
                  <a className="cta" href={`https://wa.me/34${EMPRESA.telefono.replaceAll(" ", "")}?text=${encodeURIComponent("Hola, Hermes. Vengo de la web y quiero probarte.")}`} target="_blank" rel="noopener" aria-label={`Pruébalo en WhatsApp: escribe a Hermes al ${EMPRESA.telefono} (se abre en otra pestaña)`}>Pruébalo en WhatsApp</a>
                  <a className="ghost" href="/agente-whatsapp-ia" aria-label="Más información sobre Hermes, el agente de WhatsApp">Más información</a>
                  <button className="ghost try" type="button" data-job="atencion">Verlo con mi negocio</button>
                </div>
              </div>
              <figure className="fig" aria-label="Ejemplo: Scila contestando un WhatsApp">
                <div className="phone f-phone" id="fWa" data-rad="38">
                  <div className="ph-head"><div className="av"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></div><div><div className="ph-name" data-biz>Clínica Sonrisa</div><div className="ph-st">Asistente · responde al momento</div></div></div>
                  <div className="msgs" id="fWaMsgs"></div>
                  <div className="ph-input">Escribe un mensaje</div>
                </div>
                <div className="note f-note" id="fWaNote"><small>Para ti · Scila</small><p id="fWaNoteP"></p></div>
                <figcaption>Ejemplo con datos inventados</figcaption>
              </figure>
            </article>,
            <article className="chap" id="llamadas" aria-labelledby="t-call" key="llamadas">
              <div className="txt">
                <h3 className="h3" id="t-call">Agente de llamadas</h3>
                <p className="lead">Coge el teléfono cuando tú no puedes: en plena faena, a la hora de comer o con la persiana bajada.</p>
                <ul className="does">
                  <li>Atiende con el nombre de tu negocio.</li>
                  <li>Te deja la ficha hecha: quién, qué y para cuándo.</li>
                  <li>Da cita o te avisa para que llames tú.</li>
                </ul>
                <p className="quote-line">Se presupuesta según tu negocio y las llamadas que recibes.</p>
                <div className="ver-acts">
                  <button className="cta try" type="button" data-job="llamadas">Verlo con mi negocio</button>
                  <a className="ghost" href="#contacto">Pedir presupuesto</a>
                </div>
              </div>
              <figure className="fig" aria-label="Ejemplo: Scila cogiendo una llamada y rellenando la ficha">
                <div className="phone f-phone" id="fCall" data-rad="38">
                  <div className="call"><div className="av av-lg"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></div><div className="call-name" data-biz>Clínica Sonrisa</div><div className="call-st" id="fCallSt">Llamada entrante…</div><div className="wave" id="fCallWave"></div><div className="trans" id="fCallTrans"></div></div>
                </div>
                <div className="panel f-ficha" id="fFicha"><div className="pn-head"><span className="pn-title">Ficha de llamada</span><span className="pn-meta">hoy</span></div><div className="fields" id="fFields"></div><div className="stamp"></div></div>
                <figcaption>Ejemplo con datos inventados</figcaption>
              </figure>
            </article>,
            <article className="chap" id="medida" aria-labelledby="t-med" key="medida">
              <div className="txt">
                <h3 className="h3" id="t-med">Agentes a medida</h3>
                <p className="lead">Si en tu negocio hay una tarea que se repite, preparamos un agente solo para ella.</p>
                <ul className="does">
                  <li>Presupuestos que salen solos y no se quedan sin respuesta.</li>
                  <li>Facturas leídas, apuntadas y revisadas antes de pagar.</li>
                  <li>Reseñas, albaranes, europalets…</li>
                </ul>
                <p className="quote-line">Se presupuesta según la tarea.</p>
                <div className="ver-acts">
                  <button className="cta try" type="button" data-job="">Cuéntale tu caso a Scila</button>
                </div>
              </div>
              <figure className="fig" aria-label="Ejemplos de agentes a medida trabajando en una hoja">
                <div className="panel f-sheet" id="fSheet" data-rad="20"><div className="pn-head"><span className="pn-title" id="fSheetT">Presupuesto #0231</span><span className="pn-meta" id="fSheetM">Clínica Sonrisa</span></div><div className="rows" id="fSheetRows"></div><div className="stamp"></div></div>
                <figcaption>Ejemplo con datos inventados</figcaption>
              </figure>
            </article>,
          ]}
        />

        <Demos />
        <Servicios />
      </section>

      <section className="sec limits" id="limites" aria-labelledby="t-lim">
        <div className="lim-grid">
          <h2 className="h" id="t-lim">Una IA que sabe hasta dónde llega.</h2>
          <div className="lists">
            <div><p className="mark">Sí</p><ul>
              <li>Dice que es un asistente desde el primer mensaje.</li>
              <li>Contesta con tus precios, tus horarios y tus normas.</li>
              <li>Trabaja a cualquier hora, también los fines de semana.</li>
              <li>Te deja una nota de todo lo que ha hecho.</li>
            </ul></div>
            <div><p className="mark no">No</p><ul>
              <li>No se inventa precios ni promete lo que no puede cumplir.</li>
              <li>No decide por ti lo delicado: descuentos, quejas, excepciones.</li>
              <li>No se queda con lo que no sabe: te lo pasa con todo el contexto.</li>
            </ul></div>
          </div>
        </div>
      </section>

      <section className="sec faq" id="preguntas" aria-labelledby="t-faq">
        <h2 className="h" id="t-faq">Antes de que preguntes.</h2>
        <div className="qs">
          <details><summary>¿Mis clientes sabrán que hablan con una IA?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>Sí. Scila se presenta como el asistente de tu negocio desde el primer mensaje. Nadie tiene que creerse que habla con una persona.</p></details>
          <details><summary>¿Qué pasa si le preguntan algo que no sabe?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>No se lo inventa. Le dice al cliente que lo consulta y te lo pasa a ti con la conversación entera, para que contestes sin preguntar dos veces.</p></details>
          <details><summary>¿Tengo que saber de tecnología?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>No. La preparamos nosotros con la información de tu negocio. Tú nos cuentas cómo trabajas y nos dices qué cambiar.</p></details>
          <details><summary>¿Trabajáis con negocios de fuera de Murcia o de España?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>Sí. En Lorca y la Región de Murcia podemos ir en persona. Con el resto de España y con otros países lo hacemos todo en remoto: videollamada, WhatsApp y correo.</p></details>
          <details><summary>¿Cuánto cuesta?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>Hermes, el agente de WhatsApp, va desde <span className="num">59€</span> al mes, sin IVA y sin permanencia, y puedes probarlo 15 días gratis si ya usas WhatsApp Business. El agente de llamadas y los agentes a medida se presupuestan según lo que necesites.</p></details>
          <details><summary>¿Puedo verla funcionar antes?<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></summary><p>Ahora mismo: <a href="#scila" className="tolink">cuéntale a Scila a qué te dedicas</a>. Te enseña cómo lo haría en tu negocio.</p></details>
        </div>
      </section>

      <section className="contact" id="contacto" aria-labelledby="t-con">
        <div className="con-hd">
          <h2 className="h" id="t-con">Hablemos de tu negocio.</h2>
          <p className="lead">Cuéntanos qué te quita tiempo y te decimos qué podría hacer Scila por ti.</p>
        </div>
        <div className="con-grid">
          <div className="channels">
            <a className="chan" href={`tel:+34${EMPRESA.telefono.replaceAll(" ", "")}`}><span className="ck">Llámanos</span><span className="cv">{EMPRESA.telefono}</span></a>
            <a className="chan" href={`https://wa.me/34${EMPRESA.telefono.replaceAll(" ", "")}?text=${encodeURIComponent("Hola, quiero saber más sobre Scila AI.")}`} target="_blank" rel="noopener"><span className="ck">Escríbenos por WhatsApp</span><span className="cv">{EMPRESA.telefono}</span></a>
            <a className="chan" href={`mailto:${EMPRESA.email}`}><span className="ck">O mándanos un correo</span><span className="cv">{EMPRESA.email}</span></a>
            <p className="where">Scila AI · Lorca (Murcia)</p>
          </div>
          <form className="cform" id="cform" noValidate>
            <div className="fr"><label htmlFor="f-name">Tu nombre</label><input id="f-name" name="nombre" autoComplete="name" required /></div>
            <div className="fr"><label htmlFor="f-biz">Tu negocio</label><input id="f-biz" name="negocio" autoComplete="organization" required placeholder="Peluquería Alba, Lorca" /></div>
            <div className="fr"><label htmlFor="f-contact">Teléfono o correo</label><input id="f-contact" name="contacto" autoComplete="tel" required /></div>
            <div className="fr"><label htmlFor="f-msg">¿Qué te gustaría que hiciera Scila?</label><textarea id="f-msg" name="mensaje" rows={4} placeholder="Que conteste los WhatsApp cuando estoy con un cliente…"></textarea></div>
            <div className="trampa" aria-hidden="true"><label htmlFor="f-web">No rellenes este campo</label><input id="f-web" name="sitioWeb" tabIndex={-1} autoComplete="off" /></div>
            <label className="ok"><input type="checkbox" id="f-ok" required /><span>He leído la <a href="/privacidad">política de privacidad</a> y acepto que me contactéis.</span></label>
            <button className="cta" type="submit" id="f-send">Enviar</button>
            <p className="fstat" id="fstat" role="status"></p>
          </form>
        </div>
        <footer className="foot">
          <a className="brand" href="#portada"><span className="brand-mark" aria-hidden="true"></span>Scila AI</a>
          <p>Agentes de IA desde Lorca para negocios de cualquier país.</p>
          <nav aria-label="Legal"><a href="/aviso-legal">Aviso legal</a><a href="/privacidad">Privacidad</a><a href="/cookies">Cookies</a></nav>
          <p className="copy">© {anio} Scila AI</p>
          <nav className="foot-more" aria-label="Más de Scila"><a href="/agente-whatsapp-ia">Hermes, agente de WhatsApp</a><a href="/posicionamiento-seo">Posicionamiento SEO</a><a href="/gestion-de-redes-sociales">Redes sociales</a><a href="/paginas-web-3d">Webs 3D</a><a href="/optimizacion-de-procesos-con-ia">Procesos con IA</a><a href="/ia-para-concesionarios">IA para concesionarios</a><a href="/ia-para-restaurantes">IA para restaurantes</a><a href="/cocinas">IA para cocinas</a><a href="/edificio-de-agentes">Edificio de agentes</a><a href="https://www.google.com/maps?cid=10371347366928195483" target="_blank" rel="noopener">Google Maps</a></nav>
        </footer>
      </section>
      </main>

      <section className="act" id="a2" aria-live="polite" aria-label="La noche">
        <div id="vp"><div id="world"></div></div>
        <div className="clock" id="clock"></div>
        <div className="replies" id="replies"><p id="replabel"></p><div id="repbtns"></div></div>
        <div className="cap"><span className="k" id="capk"></span><span className="tx" id="captx"></span></div>
      </section>

      <section className="act" id="a3" aria-label="La escala">
        <h2 className="big" id="big"><span className="l1">No era solo Laura.</span><span className="l2">Era tu noche entera.</span></h2>
        <div className="pops" id="pops"></div>
        <div className="tl"><b id="tlc">23:49</b><span>Simulación de una noche</span></div>
        <div className="counters">
          <div><b id="k1">0</b><span id="kl1">conversaciones</span></div>
          <div><b id="k2">0</b><span id="kl2">citas nuevas</span></div>
          <div><b id="k3">0</b><span id="kl3">llamadas atendidas</span></div>
          <div><b id="k4">0</b><span id="kl4">casos para ti</span></div>
        </div>
      </section>

      <section className="act" id="a4" aria-label="Tu mañana">
        <div className="hd"><h2 className="morning" id="mhead">Buenos días.</h2><p className="morning-sub" id="msub"></p></div>
        <div id="mslot" aria-hidden="true"></div>
        <div className="left4"><ul className="sum" id="sum"></ul><div className="note" id="mnote"><small>Te lo dejé anoche · Scila</small><p id="mnotep"></p></div></div>
        <div className="calc">
          <h2>Con tus números</h2>
          <div className="rg"><label htmlFor="q">Mensajes y llamadas al día</label><output id="qo">30</output><input type="range" id="q" min="5" max="150" step="1" defaultValue="30" /></div>
          <div className="rg"><label htmlFor="m">Minutos que te lleva cada uno</label><output id="mo">4 min</output><input type="range" id="m" min="1" max="15" step="1" defaultValue="4" /></div>
          <div className="rg"><label htmlFor="p">Los que Scila resuelve sin ti</label><output id="po">70 %</output><input type="range" id="p" min="30" max="90" step="5" defaultValue="70" /></div>
          <div className="hours"><span>Horas que recuperas al mes</span><b id="hrs">0 h</b></div>
          <p className="ver">Versión recomendada: <b>NOMBRE · XX€/mes</b></p>
          <div className="ctas"><button className="cta" id="want" type="button">Quiero mi Scila</button><button className="ghost" id="otherjob" type="button">Ver otro trabajo de Scila</button><button className="ghost" id="again" type="button">Repetir</button><button className="ghost" id="other" type="button">Probar con otro negocio</button><button className="ghost" id="keep" type="button">Seguir viendo la web</button></div>
          <p className="fine">Ejemplo con datos simulados. Las cifras de la noche no son de clientes reales.</p>
        </div>
      </section>
      <Motor />
    </>
  );
}
