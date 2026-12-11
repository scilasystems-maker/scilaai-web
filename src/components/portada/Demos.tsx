import Image, { type StaticImageData } from "next/image";
import { FlechasDemos } from "./FlechasDemos";
import edificio from "./demos/edificio-de-agentes.webp";
import fichaje from "./demos/fichaje-y-nominas.webp";
import restaurante from "./demos/ia-para-restaurantes.webp";
import cocinas from "./demos/cocinas.webp";

// «Demos para tocar»: el escaparate de las demos que viven en su propia página.
// Para añadir una demo nueva basta con una entrada más aquí y su captura en
// ./demos (840 × 525, .webp, del propio negocio de ejemplo). La fila crece a lo
// ancho, no a lo largo: en ordenador se ven tres y salen flechas; en el móvil
// se desliza con el dedo.
type Demo = { href: string; titulo: string; texto: string; img: StaticImageData; alt: string };

const DEMOS: Demo[] = [
  {
    href: "/edificio-de-agentes",
    titulo: "Edificio de agentes",
    texto: "Cada planta es un agente que contesta, da citas o reclama cobros. Tú solo das el OK.",
    img: edificio,
    alt: "Ejemplo: edificio con un agente de IA trabajando en cada planta",
  },
  {
    href: "/fichaje-y-nominas",
    titulo: "Fichajes, cuadrantes y nóminas",
    texto: "La IA controla los fichajes, monta los cuadrantes de turnos y prepara la pre-nómina para tu asesoría.",
    img: fichaje,
    alt: "Ejemplo: la jornada de hoy de una plantilla, con lo que ha fichado cada persona",
  },
  {
    href: "/ia-para-restaurantes",
    titulo: "Restaurante inteligente",
    texto: "Del QR de la mesa a la cocina: carta con fotos, pedidos, pago desde la mesa y avisos del proveedor.",
    img: restaurante,
    alt: "Ejemplo: el móvil del cliente con la carta y los pedidos llegando a cocina",
  },
  {
    href: "/cocinas",
    titulo: "Estudio de cocinas",
    texto: "El agente atiende por WhatsApp, diseña tres cocinas con plano, 3D y presupuesto, y el cliente firma desde el móvil.",
    img: cocinas,
    alt: "Ejemplo: una cocina en L con isla en 3D dentro del programa del estudio",
  },
];

export function Demos() {
  return (
    <div className="demos" role="group" aria-labelledby="t-demos">
      <div className="demos-head">
        <div>
          <h3 className="demos-t" id="t-demos">Demos para tocar</h3>
          <p>Negocios de ejemplo con Scila trabajando. Entra y pruébalas tú.</p>
        </div>
        <FlechasDemos fila="demos-fila" />
      </div>
      <ul className="demos-fila" id="demos-fila">
        {DEMOS.map((d) => (
          <li key={d.href}>
            <a className="demo" href={d.href}>
              <span className="demo-pic">
                <Image src={d.img} alt={d.alt} sizes="(max-width: 860px) 80vw, 420px" />
                <span className="demo-tag">Datos de ejemplo</span>
              </span>
              <span className="demo-tx">
                <b>{d.titulo}</b>
                <span>{d.texto}</span>
                <span className="demo-go">Ver la demo</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
