"use client";

import { useEffect, useRef } from "react";
import { montarCabecera3D } from "./cabecera3d";

// Estilos para quien navega sin JavaScript (del archivo entregado)
const NOSCRIPT = "<style>.h3d{height:auto}.h3d-stage{position:relative;height:auto;display:grid;gap:56px;padding:120px max(5vw,16px) 64px}.h3d-copy{position:static;width:auto;transform:none;opacity:1!important;visibility:visible!important;color:#17142e}.h3d-canvas,.h3d-beams,.h3d-cards,.h3d-rail,.h3d-report,.h3d-hint{display:none}</style>";

// Cabecera 3D de la portada (#portada). El HTML es el del archivo entregado
// (cabecera-3d-scilaai.html) pasado a JSX; los estilos .h3d-* están en
// globals.css. Al montarse carga three.js y arranca scilaHero3D; al
// desmontarse, la limpieza que devuelve.
export function Cabecera3D() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return montarCabecera3D(ref.current);
  }, []);
  return (
    <section className="h3d" id="portada" aria-label="Portada" ref={ref}>
    {/* Sin JavaScript: las cuatro escenas como texto normal */}
    <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT }} />
    <div className="h3d-stage">
    <canvas className="h3d-canvas" aria-hidden="true"></canvas>
    <svg className="h3d-beams" aria-hidden="true"><line /><line /><line /><line /><line /></svg>

    <div className="h3d-cards">
    <article className="h3d-card"><p className="h3d-meta"><span className="h3d-k">Presupuesto pedido</span> · 21:12</p><p className="h3d-msg">Comunión para 30 personas</p><p className="h3d-st"><i></i><span className="h3d-s">Pendiente</span></p></article>
    <article className="h3d-card"><p className="h3d-meta"><span className="h3d-k">Llamada perdida</span> · 21:40</p><p className="h3d-msg">Andrés Molina</p><p className="h3d-st"><i></i><span className="h3d-s">Nadie la cogió</span></p></article>
    <article className="h3d-card"><p className="h3d-meta"><span className="h3d-k">Reseña nueva</span> · 22:15</p><p className="h3d-msg">«Esperé 40 minutos a que me atendieran»</p><p className="h3d-st"><i></i><span className="h3d-s">Sin responder</span></p></article>
    <article className="h3d-card"><p className="h3d-meta"><span className="h3d-k">WhatsApp</span> · 23:48</p><p className="h3d-msg">¿Tenéis hueco mañana por la tarde?</p><p className="h3d-st"><i></i><span className="h3d-s">Sin contestar</span></p></article>
    <article className="h3d-card"><p className="h3d-meta"><span className="h3d-k">Factura recibida</span> · 02:14</p><p className="h3d-msg">Gasóleos del Sur · <span className="h3d-nw">612,40 €</span></p><p className="h3d-st"><i></i><span className="h3d-s">Sin revisar</span></p></article>
    </div>

    <aside className="h3d-report" aria-label="Resumen de la noche">
    <p className="h3d-meta">Resumen de la noche · 08:00</p>
    <h3>Mientras dormías</h3>
    <ul>
    <li>Presupuesto de la comunión enviado</li>
    <li>Llamada de Andrés Molina atendida</li>
    <li>Reseña respondida</li>
    <li>Cita reservada mañana a las 17:30</li>
    <li>Factura de Gasóleos del Sur registrada</li>
    </ul>
    <p className="h3d-foot">Pendiente para ti: nada</p>
    </aside>

    <div className="h3d-copy h3d-c1" data-w="-1,-1,.12,.165">
    <p className="h3d-kicker">Agentes de IA desde Lorca (Murcia) para negocios de cualquier país</p>
    <h1 id="t-cover"><span>Tú cierras.</span><span className="h3d-l2">Scila sigue.</span></h1>
    <p className="h3d-lead">Agentes de inteligencia artificial que contestan tus WhatsApp, cogen tus llamadas y se encargan de lo que se repite en tu negocio. De día y de noche.</p>
    <div className="h3d-cta"><a className="h3d-btn h3d-b1" href="#scila">Habla con Scila</a><a className="h3d-btn h3d-b2" href="#metodo">Cómo trabajamos</a></div>
    <p className="h3d-hint"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v11m0 0-4-4m4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>Baja despacio: así es una noche cualquiera</p>
    </div>
    <div className="h3d-copy h3d-c2 h3d-light" data-w=".245,.275,.41,.44">
    <h2>Bajas la persiana.</h2>
    <p className="h3d-lead">A las nueve tu negocio cierra, pero los mensajes siguen llegando. Y mañana te esperan todos sin contestar.</p>
    <p className="h3d-count"><b className="h3d-pend">0</b><span>sin contestar</span></p>
    <p className="h3d-small">Mensajes de ejemplo.</p>
    </div>
    <div className="h3d-copy h3d-c3 h3d-light" data-w=".45,.48,.77,.8">
    <h2>Scila sigue.</h2>
    <p className="h3d-lead">La misma noche, con Scila. Cada mensaje se contesta en cuanto llega, mientras tú duermes.</p>
    <p className="h3d-count"><b className="h3d-done-n">0</b><span>de 5 resueltos</span></p>
    </div>
    <div className="h3d-copy h3d-c4" data-w=".875,.91,2,2">
    <h2>Buenos días.</h2>
    <p className="h3d-lead">Subes la persiana con todo contestado y el resumen de la noche en el móvil.</p>
    <div className="h3d-cta"><a className="h3d-btn h3d-b1" href="#scila">Habla con Scila</a><a className="h3d-btn h3d-b2" href="#metodo">Cómo trabajamos</a></div>
    </div>

    <nav className="h3d-rail" aria-label="Escenas de la cabecera">
    <span className="h3d-clock" aria-hidden="true">19:30</span>
    <button type="button" data-go="0" aria-label="Abierto"><span>Abierto</span></button>
    <button type="button" data-go=".33" aria-label="Cierras"><span>Cierras</span></button>
    <button type="button" data-go=".62" aria-label="Scila sigue"><span>Scila sigue</span></button>
    <button type="button" data-go=".95" aria-label="Buenos días"><span>Buenos días</span></button>
    </nav>
    </div>
    </section>
  );
}
