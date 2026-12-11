import Image, { type StaticImageData } from "next/image";
import { FlechasDemos } from "./FlechasDemos";
import seo from "./servicios/posicionamiento-seo.webp";
import redes from "./servicios/gestion-de-redes-sociales.webp";
import webs from "./servicios/paginas-web-3d.webp";

// «Más servicios»: lo que hacemos además de los agentes, cada uno con su página.
// Tarjetas bajas (imagen al lado del texto) para que el bloque ocupe poco. Para
// añadir un servicio: una entrada aquí y su captura en ./servicios (600 × 500,
// .webp, de la ilustración de su página). En ordenador se ven dos y, si hay más,
// salen flechas; en el móvil se desliza. Precios y condiciones, los de su página:
// si cambian allí, cambiarlos aquí.
// `cta`: texto del enlace (por defecto «Ver planes»; las webs 3D no tienen planes).
type Servicio = { href: string; titulo: string; texto: string; precio: string; img: StaticImageData; alt: string; cta?: string };

const SERVICIOS: Servicio[] = [
  {
    href: "/posicionamiento-seo",
    titulo: "Posicionamiento SEO",
    texto: "Que tu negocio salga cuando te buscan: en Google, en Google Maps y en ChatGPT. Cada mes, un informe con lo que ha cambiado.",
    precio: "Desde 79 € al mes + IVA · sin permanencia",
    img: seo,
    alt: "Ilustración: una búsqueda en Google con el negocio en el mapa y en el resumen hecho con IA",
  },
  {
    href: "/gestion-de-redes-sociales",
    titulo: "Redes sociales",
    texto: "Planificamos, creamos, publicamos y respondemos en tus redes. Tú solo apruebas el calendario del mes.",
    precio: "Desde 79 € al mes + IVA",
    img: redes,
    alt: "Ilustración: el calendario del mes de un negocio, aprobado, con avisos e informe",
  },
  {
    href: "/paginas-web-3d",
    titulo: "Páginas web 3D",
    texto: "Webs de última generación, con movimiento y 3D, adaptadas al móvil y conectadas a tu WhatsApp.",
    precio: "Presupuesto a medida · lista en una semana",
    img: webs,
    alt: "Ilustración: la web de un negocio en 3D, en un ordenador y en un móvil",
    cta: "Verla en 3D",
  },
];

export function Servicios() {
  return (
    <div className="servicios" role="group" aria-labelledby="t-servicios">
      <div className="demos-head">
        <div>
          <h3 className="demos-t" id="t-servicios">Más servicios</h3>
          <p>Tu web en 3D, que te encuentren en Google y que te sigan en redes. Lo llevamos nosotros.</p>
        </div>
        <FlechasDemos fila="servicios-fila" antes="Servicios anteriores" despues="Más servicios" />
      </div>
      <ul className="servicios-fila" id="servicios-fila">
        {SERVICIOS.map((s) => (
          <li key={s.href}>
            <a className="servicio" href={s.href}>
              <span className="servicio-pic">
                <Image src={s.img} alt={s.alt} sizes="(max-width: 860px) 80vw, 260px" />
                <span className="demo-tag">Ilustración de ejemplo</span>
              </span>
              <span className="servicio-tx">
                <b>{s.titulo}</b>
                <span>{s.texto}</span>
                <span className="servicio-pr">{s.precio}</span>
                <span className="demo-go">{s.cta ?? "Ver planes"}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
