"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { enlaceWhatsApp } from "@/lib/sitio";
import { montarEscenaTienda } from "./escena-tienda";

// Cabecera de la portada: «Una noche en tu negocio», la tienda en 3D de la
// web anterior a pantalla completa (bajo el menú) que avanza con el scroll.
// Cuatro escenas: abierto (con el titular de la web, que llega en «portada»),
// cierras, Scila sigue y buenos días. three.js se carga al montar la página
// sin frenar el titular; sin WebGL, las escenas se ven como texto.
// Estilos .h3d-* en globals.css; la escena en escena-tienda.js.
// data-w: cuándo aparece y desaparece cada texto (a, b, c, d sobre 0–1).

export function UnaNoche({ portada }: { portada: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return montarEscenaTienda(ref.current);
  }, []);

  return (
    <section ref={ref} className="h3d" id="una-noche" aria-label="Portada: una noche cualquiera en tu negocio">
      <div className="h3d-stage">
        <canvas className="h3d-canvas" aria-hidden="true" />
        <svg className="h3d-beams" aria-hidden="true">
          <line />
          <line />
          <line />
          <line />
          <line />
        </svg>

        <div className="h3d-cards" aria-hidden="true">
          <Tarjeta k="Presupuesto pedido" hora="21:12" msg="Comunión para 30 personas" estado="Pendiente" />
          <Tarjeta k="Llamada perdida" hora="21:40" msg="Andrés Molina" estado="Nadie la cogió" />
          <Tarjeta k="Reseña nueva" hora="22:15" msg="«Esperé 40 minutos a que me atendieran»" estado="Sin responder" />
          <Tarjeta k="WhatsApp" hora="23:48" msg="¿Tenéis hueco mañana por la tarde?" estado="Sin contestar" />
          <Tarjeta k="Factura recibida" hora="02:14" msg={<>Gasóleos del Sur, <span className="whitespace-nowrap">612,40 €</span></>} estado="Sin revisar" />
        </div>

        <div className="h3d-copy h3d-c1" data-w="-1,-1,.12,.165">
          {portada}
          <p className="h3d-hint">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 2v11m0 0-4-4m4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Baja despacio y mira una noche cualquiera en tu negocio
          </p>
        </div>
        <div className="h3d-copy h3d-c2 h3d-light" data-w=".245,.275,.41,.44">
          <h2>Bajas la persiana.</h2>
          <p className="h3d-lead">A las nueve tu negocio cierra, pero los mensajes siguen llegando. Y mañana te esperan todos sin contestar.</p>
          <p className="h3d-count"><b className="h3d-pend">0</b><span>sin contestar</span></p>
          <p className="h3d-small">Mensajes de ejemplo.</p>
        </div>
        <div className="h3d-copy h3d-c3 h3d-light" data-w=".45,.48,.77,.8">
          <h2>Scila sigue.</h2>
          <p className="h3d-lead">La misma noche, con Scila. Cada mensaje se contesta en cuanto llega, con la información de tu negocio, mientras tú duermes.</p>
          <p className="h3d-count"><b className="h3d-done-n">0</b><span>de 5 resueltos</span></p>
        </div>
        <div className="h3d-copy h3d-c4" data-w=".875,.91,2,2">
          <h2>Buenos días.</h2>
          <p className="h3d-lead">Subes la persiana con todo contestado y el resumen de la noche en el móvil.</p>
          <div className="h3d-cta">
            <a className="boton boton-principal" href="#scila-intelligence">Míralo con tu negocio</a>
            <a className="boton boton-secundario" href={enlaceWhatsApp("Hola, Hermes. Vengo de la web y quiero probarte.")} target="_blank" rel="noopener">
              Escribe a Hermes
            </a>
          </div>
        </div>

        <aside className="h3d-report" aria-label="Resumen de la noche">
          <p className="h3d-meta">Resumen de la noche, 08:00</p>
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

        <nav className="h3d-rail" aria-label="Escenas de la noche">
          <span className="h3d-clock" aria-hidden="true">19:30</span>
          <button type="button" data-go="0"><span>Abierto</span></button>
          <button type="button" data-go=".33"><span>Cierras</span></button>
          <button type="button" data-go=".62"><span>Scila sigue</span></button>
          <button type="button" data-go=".95"><span>Buenos días</span></button>
          <a className="h3d-saltar" href="#agentes">Saltar</a>
        </nav>
      </div>
    </section>
  );
}

function Tarjeta({ k, hora, msg, estado }: { k: string; hora: string; msg: ReactNode; estado: string }) {
  return (
    <article className="h3d-card">
      <p className="h3d-meta">
        <span className="h3d-k">{k}</span>, {hora}
      </p>
      <p className="h3d-msg">{msg}</p>
      <p className="h3d-st">
        <i />
        <span className="h3d-s">{estado}</span>
      </p>
    </article>
  );
}
