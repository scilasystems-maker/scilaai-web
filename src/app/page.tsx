import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Cabecera3D } from "@/components/portada/Cabecera3D";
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
      <a className="skiplink" href="#metodo">Saltar al contenido</a>
      <canvas id="cv" aria-hidden="true"></canvas>
      <div id="veil" aria-hidden="true"></div>

      <header className="top">
        <a className="brand" href="#portada" aria-label="Scila AI, ir al inicio"><span className="brand-mark" aria-hidden="true"></span>Scila AI</a>
        <div className="mid">
          <nav className="nav" aria-label="Secciones">
            <a href="#metodo">Cómo trabajamos</a><a href="#scila">Prueba a Scila</a><a href="#agentes">Agentes</a><a href="#preguntas">Preguntas</a><a href="#contacto">Contacto</a>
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

      <section className="metodo" id="metodo" aria-labelledby="t-met">
        <div className="met-pin">
          <div className="met-side">
            <h2 className="h" id="t-met">Así trabajamos.</h2>
            <ol className="met-steps" id="metSteps">
              <li className="on"><span className="n">1</span><div><button className="vb" type="button" data-i="0">Detectamos</button><p>Miramos tu semana real y contamos lo que se repite: lo que te preguntan, quién llama y qué papeles vuelven cada semana.</p></div></li>
              <li><span className="n">2</span><div><button className="vb" type="button" data-i="1">Diseñamos</button><p>Con eso diseñamos a tu Scila: qué contesta, qué apunta, qué te pasa a ti y cómo habla con tus clientes.</p></div></li>
              <li><span className="n">3</span><div><button className="vb" type="button" data-i="2">Automatizamos</button><p>La conectamos con lo que ya usas para que cada mensaje, cada llamada y cada factura acaben solos en su sitio.</p></div></li>
              <li><span className="n">4</span><div><button className="vb" type="button" data-i="3">Acompañamos</button><p>La pruebas tú antes que nadie y, cada vez que algo cambia en tu negocio, se lo enseñamos.</p></div></li>
            </ol>
          </div>
          <div className="met-stages">
            <div className="mst ms-week on" id="ms0" data-rad="24" aria-label="Ejemplo: lo que se repite en una semana del negocio, contado">
              <div className="mst-hd"><b>Tu semana</b><span>Ejemplo</span></div>
              <div className="wk-days" id="wkDays" aria-hidden="true"><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span></div>
              <p className="wk-st" id="wkSt">Semana leída · 74 tareas que se repiten</p>
              <ul className="wk-rows">
                <li data-n="38" style={{"--w": "100%"} as CSSProperties}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18.5V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8.5z" /><path d="M10.4 8.4a1.7 1.7 0 1 1 2.3 1.6c-.4.2-.7.5-.7 1v.4" /><path d="M12 13.4v.1" /></svg></i><div className="wk-tx"><span>Preguntas de precios y horarios</span><small>«¿Cuánto cuesta una limpieza?»</small></div><div className="wk-bar"><em></em></div><b>38</b></li>
                <li data-n="21" style={{"--w": "55.3%"} as CSSProperties}><i><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9.5 14.6l1.8 1.8 3.4-3.6" /></svg></i><div className="wk-tx"><span>Pedir o cambiar una cita</span><small>«¿Me la pasáis al viernes?»</small></div><div className="wk-bar"><em></em></div><b>21</b></li>
                <li data-n="9" style={{"--w": "23.7%"} as CSSProperties}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4-2 1.3a10.5 10.5 0 0 0 5.2 5.2l1.3-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" /><path d="M15.5 3.8l4 4M19.5 3.8l-4 4" /></svg></i><div className="wk-tx"><span>Llamadas que nadie coge</span><small>Llamada perdida · 13:05</small></div><div className="wk-bar"><em></em></div><b>9</b></li>
                <li data-n="6" style={{"--w": "15.8%"} as CSSProperties}><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3.5H7a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7.5z" /><path d="M14 3.5v4h4M9 12h6M9 15.5h4" /></svg></i><div className="wk-tx"><span>Presupuestos y papeles</span><small>Factura de Depósito Dental Sur</small></div><div className="wk-bar"><em></em></div><b>6</b></li>
              </ul>
              <p className="wk-sum on" id="wkSum"><b>≈ 11 h</b><span>a la semana se van en esto</span></p>
            </div>
            <div className="mst ms-ficha" id="ms1" data-rad="24" aria-label="Ejemplo: la ficha con la que se diseña Scila y cómo contestará">
              <div className="fi-hd"><div className="av"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></div><div><b data-biz>Clínica Sonrisa</b><span>Ficha de tu Scila</span></div></div>
              <div className="fi-rows">
                <div className="fi-r"><span>Contesta</span><div className="fi-cs"><b className="fi-c">Precios</b><b className="fi-c">Horarios</b><b className="fi-c">Cómo llegar</b><b className="fi-c">Dónde aparcar</b></div></div>
                <div className="fi-r"><span>Apunta</span><div className="fi-cs"><b className="fi-c">Citas de lunes a sábado</b><b className="fi-c">Recordatorio el día antes</b></div></div>
                <div className="fi-r"><span>Te pasa a ti</span><div className="fi-cs"><b className="fi-c">Urgencias</b><b className="fi-c">Quejas</b><b className="fi-c" id="fiDto">Descuentos</b></div></div>
                <div className="fi-r"><span>Habla</span><div className="fi-cs"><b className="fi-c">Cercana</b><b className="fi-c">De tú</b><b className="fi-c">Sin tecnicismos</b></div></div>
                <div className="fi-r"><span>Dice siempre</span><div className="fi-cs"><b className="fi-c fi-q">«Soy el asistente de <span data-biz>Clínica Sonrisa</span>»</b></div></div>
              </div>
              <div className="fi-pv" id="fiPv">
                <span className="fi-pl">Así contestará</span>
                <p className="b me">¿Me hacéis descuento si venimos dos?</p>
                <p className="b ag">Los descuentos los decide la clínica. Se lo paso ahora y mañana te dicen algo.</p>
              </div>
              <div className="stamp"></div>
            </div>
            <div className="mst ms-net" id="ms2" data-rad="24" aria-label="Ejemplo: lo que llega por WhatsApp, teléfono y correo, Scila lo apunta en la agenda, en los clientes y en las facturas">
              <svg className="net" id="netSvg" aria-hidden="true"></svg>
              <div className="mst-hd nt-hd"><b>Esta noche en <span data-biz>Clínica Sonrisa</span></b><span>Ejemplo</span></div>
              <div className="nt-col nt-in">
                <span className="nt-k">Llega</span>
                <div className="nt-src" data-q="¿Hueco el jueves?"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18.5V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8.5z" /><path d="M8.5 9.5h7M8.5 12.5h4" /></svg></span><div><b>WhatsApp</b><small data-s="23:48 · Pide cita" data-d="23:48 · Contestado">23:48 · Contestado</small></div></div>
                <div className="nt-src" data-q="Andrés Molina"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.4 4-2 1.3a10.5 10.5 0 0 0 5.2 5.2l1.3-2 4 1.4v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z" /></svg></span><div><b>Llamada</b><small data-s="21:15 · Andrés Molina" data-d="21:15 · Atendida">21:15 · Atendida</small></div></div>
                <div className="nt-src" data-q="Factura recibida"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5" /><path d="M4.5 7l7.5 6 7.5-6" /></svg></span><div><b>Correo</b><small data-s="02:14 · Factura nueva" data-d="02:14 · Apuntada">02:14 · Apuntada</small></div></div>
              </div>
              <div className="nt-core" id="ntCore"><div className="av av-lg"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></div><span>Scila</span></div>
              <div className="nt-col nt-out">
                <span className="nt-k">Se apunta en</span>
                <div className="nt-dst" data-r="Cita · jueves 17:00"><div className="nt-top"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></svg></span><b>Agenda · jueves</b></div><ul><li><time>16:00</time><span>Laura Gil</span></li><li className="new"><time>17:00</time><span>Lucía Ramos · nueva</span></li><li><time>18:30</time><span>Pablo Martín</span></li></ul></div>
                <div className="nt-dst" data-r="Ficha · Andrés Molina"><div className="nt-top"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5c1.2-3.4 3.9-5 7-5s5.8 1.6 7 5" /></svg></span><b>Clientes</b></div><ul><li><span>Marta López</span><em>revisión</em></li><li><span>Pablo Martín</span><em>empaste</em></li><li className="new"><span>Andrés Molina</span><em>llamarle mañana</em></li></ul></div>
                <div className="nt-dst" data-r="Factura · 612,40 €"><div className="nt-top"><span className="nd-i"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5" /><path d="M4 9.5h16M4 14.5h16M10 4v16" /></svg></span><b>Facturas.xlsx</b></div><ul><li><span>Papelería Centro</span><em>42,10 €</em></li><li><span>Telefonía Uno</span><em>86,90 €</em></li><li className="new"><span>Laboratorio Ortiz</span><em>612,40 €</em></li></ul></div>
              </div>
              <div className="nt-fly" id="ntFly" aria-hidden="true"><span className="nd-i"></span><span className="nt-fly-t"></span></div>
            </div>
            <div className="mst ms-chat" id="ms3" data-rad="24" aria-label="Ejemplo: el dueño prueba a Scila, pide un cambio y el equipo la ajusta">
              <div className="ch-hd"><b>Tú y el equipo de Scila AI</b><span>Ejemplo</span></div>
              <div className="ch-test" id="chTest">
                <div className="ch-tt"><span>Tu prueba, antes de nadie</span><b id="chOn">Activada</b></div>
                <ul><li>Contesta precios y horarios</li><li>Da citas con recordatorio</li><li>Te pasa las urgencias</li></ul>
              </div>
              <span className="ch-sep">Un mes después</span>
              <div className="ch-msgs" id="chMsgs"></div>
              <div className="ch-change" id="chChange"><span>Horario de citas</span><div className="ch-v"><s id="chOld">Lunes a viernes</s><b id="chNew">Lunes a sábado</b></div><div className="stamp"></div></div>
            </div>
            <p className="met-ex">Ejemplo con datos inventados</p>
          </div>
        </div>
      </section>

      <section className="act on" id="a1" aria-label="Habla con Scila">
        <h2 className="greet" id="scila">Scila Intelligence</h2>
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
        <div className="chap chap-intro">
          <div className="txt">
            <h2 className="h" id="t-mesa">Scila trabaja con lo que ya usas.</h2>
            <p className="lead">Tu WhatsApp, tu teléfono, tu agenda y tus hojas de siempre. No cambias de herramientas: Scila se pone a trabajar dentro de ellas y te deja una nota de todo lo que hace.</p>
          </div>
          <figure className="fig fig-desk" aria-label="Ejemplo: la mesa de un negocio con Scila trabajando">
            <div className="desk" id="desk" data-rad="28">
              <div className="desk-in" id="deskIn">
                <div className="d-phone d-chat">
                  <div className="d-head"><i></i><div><span className="d-name">Clínica Sonrisa</span><small className="d-st">Responde al momento</small></div></div>
                  <span className="d-pill"><i></i>Scila contesta por ti</span>
                  <div className="d-msgs">
                    <span className="d-day">Hoy · 23:41</span>
                    <p className="b me">Hola, buenas noches. ¿Hacéis limpiezas dentales?</p>
                    <p className="b ag">Sí, cuesta 45 € y dura unos 30 minutos.</p>
                    <p className="b me">¿Tenéis hueco el jueves?</p>
                    <p className="b ag">Sí, a las 17:00. ¿Te lo reservo?</p>
                    <p className="b me">Perfecto</p>
                    <p className="b ag">Hecho. Te lo recuerdo el miércoles.</p>
                  </div>
                  <div className="d-input">Escribe un mensaje</div>
                </div>
                <div className="d-phone d-call">
                  <div className="av"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7c2 0 2-5 4-5s2 10 4 10 2-8 4-8 2 6 4 6 2-3 4-3" /></svg></div>
                  <span className="d-name">En llamada · 01:12</span>
                  <small className="d-st">Marta López</small>
                  <div className="d-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
                  <div className="d-tr">
                    <p className="t-them">«¿Puedo cambiar mi cita del viernes?»</p>
                    <p className="t-sc">Claro. Te la paso al lunes a las 10:00.</p>
                  </div>
                  <div className="d-mini"><span>Antes</span><s>viernes 12:00</s><span>Ahora</span><b>lunes 10:00</b></div>
                  <span className="d-ok"><i></i>Cita cambiada · ficha hecha</span>
                  <span className="d-end" aria-hidden="true"><svg viewBox="0 0 22 14"><path d="M2 8.5c4.5-4 13.5-4 18 0l-1.6 2.6-3.4-1.1V8c-2.4-.8-5.6-.8-8 0v2l-3.4 1.1z" /></svg></span>
                </div>
                <div className="d-panel d-agenda">
                  <div className="d-top"><span className="d-t">Agenda · jueves</span><span className="d-m">4 citas</span></div>
                  <ul className="d-ag">
                    <li><time>09:30</time><b>Laura Gil</b><span>Revisión</span></li>
                    <li><time>11:00</time><b>Pablo Martín</b><span>Empaste</span></li>
                    <li className="free"><time>13:00</time><b>Libre</b></li>
                    <li className="new"><time>17:00</time><b>Lucía Ramos</b><span>Nueva</span></li>
                    <li><time>18:30</time><b>Andrés Molina</b><span>Revisión</span></li>
                  </ul>
                  <span className="d-foot">+2 citas nuevas el viernes</span>
                </div>
                <div className="d-panel d-sheet">
                  <div className="d-top"><span className="d-t">Facturas.xlsx</span><span className="d-m">noviembre</span></div>
                  <div className="d-tab">
                    <div className="th"><span>Proveedor</span><span>Fecha</span><span>Total</span></div>
                    <div><span>Papelería Centro</span><span>01/11</span><span>42,10 €</span></div>
                    <div><span>Depósito Dental Sur</span><span>03/11</span><span>1.248,60 €</span></div>
                    <div className="warn"><span>Laboratorio Ortiz</span><span>04/11</span><span>612,40 €</span></div>
                    <div><span>Telefonía Uno</span><span>05/11</span><span>86,90 €</span></div>
                    <div className="tot"><span>Total</span><span></span><span>1.990,00 €</span></div>
                  </div>
                  <span className="d-stamp">REVISAR</span>
                </div>
                <div className="d-panel d-card d-mail">
                  <span className="d-k">Correo · 02:14</span>
                  <p>Javier Ruiz pide presupuesto de ortodoncia</p>
                  <span className="d-ok"><i></i>Enviado · 3 opciones</span>
                </div>
                <div className="d-panel d-card d-review">
                  <span className="d-k">Reseña nueva · 22:15</span>
                  <svg className="d-stars" viewBox="0 0 77 13" aria-label="4 de 5 estrellas" role="img"><path d="M6.5 0l1.9 4.1 4.6.5-3.4 3.1.9 4.5-4-2.3-4 2.3.9-4.5L0 4.6l4.6-.5z" /><path transform="translate(16 0)" d="M6.5 0l1.9 4.1 4.6.5-3.4 3.1.9 4.5-4-2.3-4 2.3.9-4.5L0 4.6l4.6-.5z" /><path transform="translate(32 0)" d="M6.5 0l1.9 4.1 4.6.5-3.4 3.1.9 4.5-4-2.3-4 2.3.9-4.5L0 4.6l4.6-.5z" /><path transform="translate(48 0)" d="M6.5 0l1.9 4.1 4.6.5-3.4 3.1.9 4.5-4-2.3-4 2.3.9-4.5L0 4.6l4.6-.5z" /><path className="off" transform="translate(64 0)" d="M6.5 0l1.9 4.1 4.6.5-3.4 3.1.9 4.5-4-2.3-4 2.3.9-4.5L0 4.6l4.6-.5z" /></svg>
                  <p>«Muy amables, aunque esperé un poco.»</p>
                  <span className="d-ok"><i></i>Respondida con tacto</span>
                </div>
                <div className="note d-note"><small>Para ti · Scila</small><p>Esta noche: 3 citas nuevas, 1 cambiada y una factura que no cuadra.</p></div>
              </div>
            </div>
            <figcaption>Ejemplo con datos inventados</figcaption>
          </figure>
        </div>

        <article className="chap" id="whatsapp" aria-labelledby="t-wa">
          <div className="txt">
            <h3 className="h3" id="t-wa">Agente de WhatsApp</h3>
            <p className="lead">Contesta a tus clientes al momento, de día y de noche, con tu información y tu forma de hablar.</p>
            <ul className="does">
              <li>Responde precios, horarios y dudas sin hacerles esperar.</li>
              <li>Da citas y las apunta en tu agenda, con recordatorio.</li>
              <li>Te pasa lo que necesita a una persona, con todo el contexto.</li>
            </ul>
            <div className="vers" aria-label="Planes de Hermes, el agente de WhatsApp">
              <div className="ver-row"><b>Hermes Go</b><span className="pr">59€<small>/mes</small></span><span className="inc">Tu agenda en WhatsApp: contesta dudas a cualquier hora, entiende audios, da, cambia y anula citas, reservas o encargos y recuerda la cita el día antes. 1.000 mensajes al mes.</span></div>
              <div className="ver-row"><b>Hermes Pro</b><span className="pr">99€<small>/mes</small></span><span className="inc">Agenda llena, sin plantones: todo lo de Go, y además confirma la asistencia, ofrece los huecos libres a tu lista de espera y pide reseñas en Google. 2.000 mensajes al mes.</span></div>
              <div className="ver-row"><b>Hermes Max</b><span className="pr">169€<small>/mes</small></span><span className="inc">Vende mientras trabajas: todo lo de Pro, y además promociones, seguimiento de presupuestos y recupera clientes. 4.000 mensajes al mes.</span></div>
              <p className="ver-note">Precios sin IVA.</p>
            </div>
            <div className="ver-acts">
              <a className="cta" href={`https://wa.me/34${EMPRESA.telefono.replaceAll(" ", "")}?text=${encodeURIComponent("Hola, Hermes. Vengo de la web y quiero probarte.")}`} target="_blank" rel="noopener" aria-label={`Pruébalo en WhatsApp: escribe a Hermes al ${EMPRESA.telefono} (se abre en otra pestaña)`}>Pruébalo en WhatsApp</a>
              <a className="ghost" href="/agente-whatsapp-ia" aria-label="Más información sobre Hermes, el agente de WhatsApp">Más información</a>
            </div>
            <button className="ghost try" type="button" data-job="atencion">Verlo con mi negocio</button>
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
        </article>

        <article className="chap" id="llamadas" aria-labelledby="t-call">
          <div className="txt">
            <h3 className="h3" id="t-call">Agente de llamadas</h3>
            <p className="lead">Coge el teléfono cuando tú no puedes: en plena faena, a la hora de comer o con la persiana bajada.</p>
            <ul className="does">
              <li>Atiende con el nombre de tu negocio y entiende para qué llaman.</li>
              <li>Te deja la ficha hecha: quién es, qué quiere y para cuándo.</li>
              <li>Da cita o avisa para que llames tú, según lo que haga falta.</li>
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
        </article>

        <article className="chap" id="medida" aria-labelledby="t-med">
          <div className="txt">
            <h3 className="h3" id="t-med">Agentes a medida</h3>
            <p className="lead">Para lo que no es ni un mensaje ni una llamada. Si en tu negocio hay una tarea que se repite, estudiamos cómo la haces y preparamos un agente solo para ella.</p>
            <ul className="does">
              <li>Presupuestos que salen solos y no se quedan sin respuesta.</li>
              <li>Facturas leídas, apuntadas y revisadas antes de pagar.</li>
              <li>Reseñas contestadas, albaranes firmados, europalets controlados…</li>
            </ul>
            <p className="quote-line">Se presupuesta según la tarea.</p>
            <button className="cta try" type="button" data-job="">Cuéntale tu caso a Scila</button>
          </div>
          <figure className="fig" aria-label="Ejemplos de agentes a medida trabajando en una hoja">
            <div className="panel f-sheet" id="fSheet" data-rad="20"><div className="pn-head"><span className="pn-title" id="fSheetT">Presupuesto #0231</span><span className="pn-meta" id="fSheetM">Clínica Sonrisa</span></div><div className="rows" id="fSheetRows"></div><div className="stamp"></div></div>
            <figcaption>Ejemplo con datos inventados</figcaption>
          </figure>
        </article>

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
        <div id="cslot" aria-hidden="true"></div>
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
