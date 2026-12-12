import { Carrusel3D, type DemoTarjeta } from "./Carrusel3D";
import edificio from "./demos/edificio-de-agentes.webp";
import fichaje from "./demos/fichaje-y-nominas.webp";
import restaurante from "./demos/ia-para-restaurantes.webp";
import cocinas from "./demos/cocinas.webp";

// «Demos para tocar»: el escaparate de las demos que viven en su propia página,
// en un carrusel 3D sobre un escenario de noche (Carrusel3D.tsx). Para añadir
// una demo nueva basta con una entrada más aquí y su captura en ./demos
// (840 × 525, .webp, del propio negocio de ejemplo). Con más demos el
// escenario no crece: al frente va una y las demás esperan a los lados.
const DEMOS: DemoTarjeta[] = [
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
    <div className="demos" id="demos" role="group" aria-labelledby="t-demos">
      <div className="demos-head">
        <div>
          <h3 className="demos-t" id="t-demos">Demos para tocar</h3>
          <p>Negocios de ejemplo con Scila trabajando. Entra y pruébalas tú.</p>
        </div>
      </div>
      <Carrusel3D demos={DEMOS} />
    </div>
  );
}
