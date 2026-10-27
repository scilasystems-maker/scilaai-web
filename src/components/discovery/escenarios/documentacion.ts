import type { Campo, Ejemplo, Momento, Paso } from "./tipos";

// Documentación: el documento entra, se lee y sus datos viajan al registro

const CAMPOS: readonly Campo[] = ["tipo", "nombre", "fecha", "ref"];

type Valores = Record<Campo, string>;

const ETIQUETAS: Valores = { tipo: "Tipo", nombre: "Emisor", fecha: "Fecha", ref: "Referencia" };

const llega = (documento: Momento[1]): Paso => ({
  nodo: "a",
  dur: 3.6,
  acciones: [
    [0.1, documento],
    [1.9, { hacer: "vincular", id: "h1", nodo: "a", con: "hoja" }],
  ],
});

const lee = (tipo: string, detalle: string): Paso => ({
  nodo: "b",
  dur: 3.4,
  acciones: [
    [0.1, { hacer: "escanear", en: "hoja" }],
    [0.3, { hacer: "etiqueta", id: "eb", nodo: "b", icono: "chispa", titulo: "Leyendo el documento", pensando: true }],
    [2.5, { hacer: "concluir", id: "eb", titulo: "Tipo detectado", fila: [{ negrita: tipo }, detalle] }],
  ],
});

// Cada dato se resalta y el nodo destella con el documento
const extrae = (dudoso?: Campo): Paso => ({
  nodo: "c",
  dur: 3.4,
  acciones: CAMPOS.flatMap((campo, i): Momento[] => [
    [0.2 + i * 0.6, { hacer: "resaltarDato", en: "hoja", campo, dudoso: campo === dudoso || undefined }],
    [0.2 + i * 0.6, { hacer: "vincular", id: "hc", nodo: "c", con: "hoja" }],
  ]),
});

const comprueba = (aviso: Momento[], duda?: Campo): Paso => ({
  nodo: "d",
  dur: 3.0,
  acciones: [
    ...CAMPOS.map((campo, i): Momento => [0.2 + i * 0.35, { hacer: "validarDato", en: "hoja", campo, duda: campo === duda || undefined }]),
    ...aviso,
  ],
});

// Los datos vuelan al registro y el documento se archiva
const registra = (inicio: number, valores: Valores, ruta: string, antes: Momento[]): Paso => ({
  nodo: "e",
  dur: 5.0,
  acciones: [
    ...antes,
    ...CAMPOS.map((campo, i): Momento => [
      inicio + i * 0.55,
      { hacer: "extraer", en: "hoja", campo, etiqueta: ETIQUETAS[campo], valor: valores[campo], indice: i, nodo: "e", vinculo: "he" },
    ]),
    [inicio + 2.7, { hacer: "archivar", en: "hoja" }],
    [inicio + 3.2, { hacer: "registro", en: "hoja", titulo: "Registrado y archivado", ruta }],
    [inicio + 3.2, { hacer: "iluminar" }],
  ],
});

// Todo claro: los datos se leen bien y se registran solos
const todoClaro: Ejemplo = {
  chat: 30,
  pasos: [
    llega({ hacer: "documento", id: "hoja", tipo: "FACTURA", emisor: "Distribuciones Alba", fecha: "14/10/2026", referencia: { etiqueta: "Nº de factura", valor: "FA-2048" } }),
    lee("Factura", " de proveedor"),
    extrae(),
    comprueba([[1.8, { hacer: "etiqueta", id: "ed", nodo: "d", icono: "check", tono: "ok", titulo: "Datos completos" }]]),
    registra(
      0.2,
      { tipo: "Factura", nombre: "Distribuciones Alba", fecha: "14/10/2026", ref: "FA-2048" },
      "Facturas › Octubre 2026 › FA-2048.pdf",
      [[0.2, { hacer: "pasado", ids: ["ed"] }]],
    ),
  ],
};

// Falta algo: la fecha no se lee bien y pasa a una revisión rápida
const faltaAlgo: Ejemplo = {
  chat: 30,
  pasos: [
    llega({ hacer: "documento", id: "hoja", tipo: "ALBARÁN", emisor: "Suministros Vega", fecha: "14/10/2026", referencia: { etiqueta: "Nº de albarán", valor: "AL-0937" }, borroso: true }),
    lee("Albarán", " · foto del móvil"),
    extrae("fecha"),
    comprueba(
      [[1.8, { hacer: "etiqueta", id: "ed", nodo: "d", icono: "info", tono: "falta", titulo: "Falta algo", lineas: [{ texto: "La fecha no se lee bien" }] }]],
      "fecha",
    ),
    {
      nodo: "r",
      dur: 5.2,
      acciones: [
        [0.3, { hacer: "revision", id: "rev", nodo: "r", icono: "persona", titulo: "Revisión rápida", texto: ["¿La fecha es ", { negrita: "14/10/2026" }, "?"], botones: ["Sí, es correcta", "Corregir"], ancho: 230, junto: "hoja", lugar: "documento" }],
        [2.6, { hacer: "elegir", en: "rev" }],
        [3.2, { hacer: "fila", en: "rev", icono: "check", texto: "Confirmado por Lucía" }],
        [3.2, { hacer: "confirmarDato", en: "hoja", campo: "fecha" }],
      ],
    },
    registra(
      0.4,
      { tipo: "Albarán", nombre: "Suministros Vega", fecha: "14/10/2026", ref: "AL-0937" },
      "Albaranes › Octubre 2026 › AL-0937.pdf",
      [
        [0.1, { hacer: "pasado", ids: ["rev"] }],
        [0.1, { hacer: "desvanecer", id: "rev" }],
      ],
    ),
  ],
};

export const DOCUMENTACION = [todoClaro, faltaAlgo] as const;
