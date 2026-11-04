// Palabras del tambor del titular. La última es con la que se lee la frase al
// llegar: «La tecnología debe adaptarse a ti».
export const PALABRAS = ["tu empresa", "tus procesos", "tu equipo", "ti"];

// Recorrido de la escena fija, en pantallas de scroll, como en la referencia
// (docs/referencias/forma-de-trabajar-fija.html). Llega al CSS en el HTML
// (QueHacemos.tsx): el alto de .pasos sale de este valor.
export const RECORRIDO = 3.6;

// Avance del recorrido (de 0 a 1) en que llega cada paso. Antes del primero no
// hay tarjeta: la cabecera se encoge y sube entre 0 y ENCOGIDO, y la luz se
// enciende a la vez.
export const CORTES = [0.12, 0.42, 0.71];
export const ENCOGIDO = 0.16;

// Descanso en los dos extremos, en pantallas: arriba es el tramo sin tarjeta,
// donde la cabecera vuelve a crecer antes de soltar la escena; abajo queda
// dentro del de «Automatizamos». El freno retiene la página dentro de él, y ahí
// ya se ha pedido el estado del extremo.
export const DESCANSO = CORTES[0] * RECORRIDO;

// Pasos de la escena: una tarjeta por paso, en el orden de CORTES
export const PASOS = [
  {
    etiqueta: "Primero",
    titulo: "Detectamos",
    texto:
      "Identificamos tareas repetitivas y procesos que consumen recursos.",
  },
  {
    etiqueta: "Después",
    titulo: "Diseñamos",
    texto:
      "Creamos una solución de inteligencia artificial adaptada a las necesidades reales del negocio.",
  },
  {
    etiqueta: "Por último",
    titulo: "Automatizamos",
    texto:
      "Conectamos la solución con el proceso de trabajo para que pueda funcionar de forma automatizada.",
  },
];

// Contenido de las pantallas de las tarjetas: un ejemplo con datos ficticios,
// nunca resultados reales. Cada pantalla lo dice en su cabecera («Ejemplo») y
// los textos son genéricos: sin nombres de personas ni de empresas, aunque la
// referencia los tenga (ver CLAUDE.md).
export const TAREAS = [
  { tarea: "Copiar pedidos al Excel", horas: "6 h", repetitiva: true },
  { tarea: "Reunión con proveedores", horas: "2 h", repetitiva: false },
  { tarea: "Responder emails de seguimiento", horas: "4 h", repetitiva: true },
  { tarea: "Revisar y enviar facturas", horas: "3 h", repetitiva: true },
  { tarea: "Preparar la campaña de verano", horas: "3 h", repetitiva: false },
  { tarea: "Agendar citas de clientes", horas: "2 h", repetitiva: true },
];

export const NODOS = [
  { icono: "correo", texto: "Llega un pedido por email" },
  { icono: "ia", texto: "La IA lee el pedido", marca: "Agente IA" },
  { icono: "tabla", texto: "Lo apunta en tu Excel" },
  { icono: "envio", texto: "Envía la factura al cliente" },
] as const;

export const AVISOS = [
  { texto: "Pedido #1042 registrado", hace: "ahora" },
  { texto: "Factura F-2041 enviada", hace: "12 s" },
  { texto: "Cita confirmada", hace: "40 s" },
  { texto: "Email de seguimiento respondido", hace: "1 min" },
  { texto: "Informe semanal generado", hace: "2 min" },
  { texto: "Stock actualizado en el Excel", hace: "3 min" },
];

export const TAREAS_HOY = 128;
