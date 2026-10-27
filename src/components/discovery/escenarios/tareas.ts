import type { Ejemplo, Momento, Paso } from "./tipos";

// Tareas administrativas: la tarea viaja de nodo en nodo y cambia de estado.
// Si el visitante escribió su propia tarea, el título es su texto y los
// pasos, genéricos.

const comun: readonly Paso[] = [
  {
    nodo: "a",
    dur: 3.6,
    acciones: [
      [0.1, { hacer: "hechas", id: "hechas", titulo: "Hechas hoy", items: ["Revisar los pedidos de la semana", "Conciliar los pagos del lunes"] }],
      [0.1, { hacer: "tarea", id: "t", nodo: "a", icono: "tarea", titulo: "Enviar los recordatorios de pago", detalle: "Recibida por correo", estado: "Pendiente", libre: true }],
      [1.1, { hacer: "vincular", id: "h", con: "t", fijo: true }],
    ],
  },
  {
    nodo: "b",
    dur: 3.6,
    acciones: [
      [0.1, { hacer: "seguir", en: "t", nodo: "b" }],
      [1.5, {
        hacer: "pasosTarea",
        en: "t",
        pasos: ["Buscar las facturas sin cobrar", "Preparar cada recordatorio", "Enviarlos y anotarlo"],
        libres: ["Reunir la información necesaria", "Hacer los pasos en tus programas", "Guardar el resultado"],
      }],
    ],
  },
  {
    nodo: "c",
    dur: 5.0,
    acciones: [
      [0.1, { hacer: "seguir", en: "t", nodo: "c" }],
      [1.4, { hacer: "estadoTarea", en: "t", estado: "proc", texto: "Procesando" }],
      [1.4, { hacer: "progreso", en: "t", dur: 3.3 }],
      ...[0, 1, 2].flatMap((paso): Momento[] => [
        [2.0 + paso, { hacer: "marcarPaso", en: "t", paso }],
        [2.0 + paso, { hacer: "vincular", id: "h" }],
      ]),
    ],
  },
];

// La tarea termina y se une a las hechas hoy
const termina = (antes: Momento[]): Paso => ({
  nodo: "e",
  dur: 4.6,
  acciones: [
    ...antes,
    [1.4, { hacer: "estadoTarea", en: "t", estado: "hecha", texto: "Hecha" }],
    [2.2, { hacer: "apagar", vinculos: ["h"] }],
    [2.2, { hacer: "aHechas", en: "t", hechas: "hechas" }],
    [3.8, { hacer: "pasado", ids: ["t"] }],
    [3.8, { hacer: "iluminar" }],
  ],
});

// Todo correcto: la comprueba y la marca como hecha
const todoCorrecto: Ejemplo = {
  chat: 30,
  pasos: [
    ...comun,
    {
      nodo: "d",
      dur: 3.2,
      acciones: [
        [0.1, { hacer: "seguir", en: "t", nodo: "d" }],
        [0.1, { hacer: "plegar", en: "t" }],
        [1.5, { hacer: "nota", en: "t", icono: "visto", texto: "Comprobado: todo cuadra" }],
      ],
    },
    termina([[0.1, { hacer: "seguir", en: "t", nodo: "e" }]]),
  ],
};

// Algo no cuadra: para, te avisa y retoma la tarea cuando lo resuelves
const noCuadra: Ejemplo = {
  chat: 30,
  pasos: [
    ...comun,
    {
      nodo: "d",
      dur: 3.0,
      acciones: [
        [0.1, { hacer: "seguir", en: "t", nodo: "d" }],
        [0.1, { hacer: "plegar", en: "t" }],
        [1.5, { hacer: "nota", en: "t", icono: "info", texto: "Algo no cuadra: falta un dato", aviso: true }],
      ],
    },
    {
      nodo: "v",
      dur: 5.4,
      acciones: [
        [0.3, { hacer: "revision", id: "av", nodo: "v", icono: "campana", titulo: "Te avisa", texto: ["A ", { negrita: "Talleres Ruiz" }, " le falta el email para enviarle el recordatorio."], botones: ["Añadir email"], ancho: 250, junto: "t", lugar: "tarea" }],
        [2.6, { hacer: "elegir", en: "av" }],
        [3.2, { hacer: "fila", en: "av", icono: "check", texto: "Email añadido" }],
        [3.2, { hacer: "nota", en: "t", icono: "visto", texto: "Resuelto: la tarea continúa" }],
      ],
    },
    termina([
      [0.1, { hacer: "pasado", ids: ["av"] }],
      [0.1, { hacer: "desvanecer", id: "av" }],
      [0.1, { hacer: "seguir", en: "t", nodo: "e" }],
    ]),
  ],
};

export const TAREAS = [todoCorrecto, noCuadra] as const;
