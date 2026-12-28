// Menú principal y pie. Cada página de la web sale de aquí: si se añade una,
// se añade también en el menú (o en ZONAS, si es una página local), en el pie
// y en src/app/sitemap.ts.

export type EnlaceMenu = {
  href: string;
  titulo: string;
  texto: string;
  icono: NombreIcono;
};

export type GrupoMenu = {
  titulo: string;
  enlaces: EnlaceMenu[];
};

export type NombreIcono =
  | "whatsapp"
  | "telefono"
  | "engranaje"
  | "edificio"
  | "plato"
  | "cocina"
  | "coche"
  | "reloj"
  | "lupa"
  | "corazon"
  | "cubo"
  | "app"
  | "camion"
  | "documento"
  | "grafico";

export const MENU: GrupoMenu[] = [
  {
    titulo: "Agentes de IA",
    enlaces: [
      {
        href: "/agente-whatsapp-ia",
        titulo: "Hermes, agente de WhatsApp",
        texto: "Contesta, da citas y vende con tu número",
        icono: "whatsapp",
      },
      {
        href: "/agente-de-llamadas",
        titulo: "Agente de llamadas",
        texto: "Coge el teléfono cuando tú no puedes",
        icono: "telefono",
      },
      {
        href: "/optimizacion-de-procesos-con-ia",
        titulo: "Agentes a medida",
        texto: "Presupuestos, facturas, albaranes, palés…",
        icono: "engranaje",
      },
      {
        href: "/analista-de-negocio",
        titulo: "Analista de negocio",
        texto: "Dónde ganas y dónde pierdes, cada mes",
        icono: "grafico",
      },
      {
        href: "/edificio-de-agentes",
        titulo: "Edificio de agentes",
        texto: "Todo un equipo de agentes, planta a planta",
        icono: "edificio",
      },
    ],
  },
  {
    titulo: "Por sector",
    enlaces: [
      {
        href: "/ia-para-restaurantes",
        titulo: "Restaurantes",
        texto: "Carta QR, pedidos a cocina y pago en la mesa",
        icono: "plato",
      },
      {
        href: "/cocinas",
        titulo: "Estudios de cocinas",
        texto: "Plano, 3D y presupuesto en minutos",
        icono: "cocina",
      },
      {
        href: "/ia-para-concesionarios",
        titulo: "Concesionarios y talleres",
        texto: "Leads, pruebas de conducción y citas de taller",
        icono: "coche",
      },
      {
        href: "/fichaje-y-nominas",
        titulo: "Fichajes, turnos y nóminas",
        texto: "Control horario y cuadrantes con IA",
        icono: "reloj",
      },
      {
        href: "/control-de-palets",
        titulo: "Transporte y palés",
        texto: "Albaranes por WhatsApp y saldo de palés",
        icono: "camion",
      },
      {
        href: "/partes-de-trabajo",
        titulo: "Empresas de servicios",
        texto: "Partes de trabajo por WhatsApp, firmados",
        icono: "documento",
      },
    ],
  },
  {
    titulo: "Más servicios",
    enlaces: [
      {
        href: "/posicionamiento-seo",
        titulo: "Posicionamiento SEO",
        texto: "Google, Google Maps y ChatGPT. Desde 79 €/mes",
        icono: "lupa",
      },
      {
        href: "/gestion-de-redes-sociales",
        titulo: "Redes sociales",
        texto: "Tú apruebas el calendario. Desde 79 €/mes",
        icono: "corazon",
      },
      {
        href: "/paginas-web-3d",
        titulo: "Páginas web 3D",
        texto: "Con movimiento y lista en una semana",
        icono: "cubo",
      },
      {
        href: "/desarrollo-de-apps",
        titulo: "Desarrollo de apps",
        texto: "Para el móvil, web o a medida, con IA",
        icono: "app",
      },
    ],
  },
];

// Páginas locales (agencia en cada zona). Van en el pie y en el sitemap, no en
// el menú de arriba.
export const ZONAS = [
  { href: "/agencia-ia-lorca", titulo: "Agencia de IA en Lorca" },
  { href: "/agencia-ia-murcia", titulo: "Agencia de IA en Murcia" },
];

export const MENU_SIMPLE = [
  { href: "/demos", titulo: "Demos" },
  { href: "/blog", titulo: "Blog" },
  { href: "/contacto", titulo: "Contacto" },
];
