import type { Ejemplo, Paso, Responsable } from "./tipos";

// Procesos internos: la solicitud recorre la empresa hasta su responsable

const RESPONSABLES: readonly Responsable[] = [
  { icono: "carpeta", area: "Administración", nombre: "Lucía" },
  { icono: "portatil", area: "IT y equipos", nombre: "Marta" },
  { icono: "persona", area: "Dirección", nombre: "Andrés" },
];

const llega = (titulo: string, detalle: string): Paso => ({
  nodo: "a",
  dur: 3.6,
  acciones: [
    [0.1, { hacer: "tarea", id: "t", nodo: "a", icono: "documento", titulo, detalle, revisiones: true }],
    [1.1, { hacer: "vincular", id: "h", con: "t", fijo: true }],
  ],
});

// Material de trabajo: va directa a IT
const material: Ejemplo = {
  chat: 30,
  pasos: [
    llega("#0142 · Portátil para una nueva incorporación", "Pedido por: equipo de diseño"),
    {
      nodo: "b",
      dur: 5.0,
      acciones: [
        [0.1, { hacer: "seguir", en: "t", nodo: "b", arriba: true }],
        [1.4, { hacer: "revisada", en: "t", texto: "Datos completos" }],
        [1.9, { hacer: "revisada", en: "t", texto: "Cumple la política de compras" }],
        [2.4, { hacer: "responsables", id: "r", lista: RESPONSABLES }],
        [3.3, { hacer: "vincular", id: "hr0", nodo: "b", con: "r0" }],
        [3.3, { hacer: "vincular", id: "hr1", nodo: "b", con: "r1" }],
        [3.3, { hacer: "vincular", id: "hr2", nodo: "b", con: "r2" }],
        [4.2, { hacer: "destino", en: "r", indice: 1 }],
        [4.2, { hacer: "apagar", vinculos: ["hr0", "hr2"] }],
        [4.2, { hacer: "revisada", en: "t", texto: "Material de trabajo → IT", chip: true }],
      ],
    },
    {
      nodo: "d",
      dur: 3.8,
      acciones: [
        [0.2, { hacer: "apagar", vinculos: ["hr1"] }],
        [0.2, { hacer: "seguir", en: "t", nodo: "d", hacia: "r1", dur: 1.6 }],
        [2.0, { hacer: "vincular", id: "hd", nodo: "d", con: "r1" }],
      ],
    },
    {
      nodo: "e",
      dur: 4.0,
      acciones: [
        [0.3, { hacer: "aviso", id: "av1", nodo: "e", icono: "campana", texto: [{ negrita: "Marta (IT)" }, " · tienes una solicitud nueva"], cerca: { de: "r1", dx: -10 } }],
        [1.6, { hacer: "aviso", id: "av2", nodo: "e", icono: "campana", texto: [{ negrita: "Equipo de diseño" }, " · tu solicitud ya está en IT"] }],
      ],
    },
    {
      nodo: "f",
      dur: 3.6,
      acciones: [
        [0.3, { hacer: "apagar", vinculos: ["av1", "av2", "hd", "h"] }],
        [0.3, { hacer: "pasado", ids: ["av1", "av2"] }],
        [0.3, { hacer: "revisada", en: "t", texto: "Resuelta" }],
        [1.0, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Solicitud resuelta", lineas: [{ texto: "Registrada de principio a fin" }] }],
        [1.0, { hacer: "iluminar" }],
      ],
    },
  ],
};

// Gasto especial: antes de asignarse, pasa por la aprobación de Dirección
const gastoEspecial: Ejemplo = {
  chat: 30,
  pasos: [
    llega("#0143 · Viaje a la feria de Valencia", "Pedido por: equipo comercial · 1.200 €"),
    {
      nodo: "b",
      dur: 5.0,
      acciones: [
        [0.1, { hacer: "seguir", en: "t", nodo: "b", arriba: true }],
        [1.4, { hacer: "revisada", en: "t", texto: "Datos completos" }],
        [1.9, { hacer: "revisada", en: "t", texto: "Supera el límite de gasto", icono: "info", aviso: true }],
        [2.4, { hacer: "responsables", id: "r", lista: RESPONSABLES }],
        [3.4, { hacer: "destino", en: "r", indice: 2 }],
        [3.4, { hacer: "vincular", nodo: "b", con: "r2" }],
        [3.4, { hacer: "revisada", en: "t", texto: "Gasto especial → aprobación", chip: true }],
      ],
    },
    {
      nodo: "p",
      dur: 4.6,
      acciones: [
        [0.3, { hacer: "aviso", id: "ap", nodo: "p", icono: "campana", texto: [{ negrita: "Andrés (Dirección)" }, " · ¿Apruebas el viaje?"], cerca: { de: "r2", dx: -60 } }],
        [2.6, { hacer: "cambiarTexto", en: "ap", texto: [{ negrita: "Andrés (Dirección)" }, " · Aprobado ✓"] }],
        [2.6, { hacer: "revisada", en: "t", texto: "Aprobada" }],
      ],
    },
    {
      nodo: "d",
      dur: 3.8,
      acciones: [
        [0.2, { hacer: "desvanecer", id: "ap", dur: 0.8 }],
        [0.2, { hacer: "destino", en: "r", indice: 0 }],
        [0.2, { hacer: "seguir", en: "t", nodo: "d", hacia: "r0", dur: 1.6 }],
        [2.0, { hacer: "vincular", nodo: "d", con: "r0" }],
      ],
    },
    {
      nodo: "e",
      dur: 4.0,
      acciones: [
        [0.3, { hacer: "aviso", id: "av1", nodo: "e", icono: "campana", texto: [{ negrita: "Lucía (Administración)" }, " · reserva el viaje"], cerca: { de: "r0", dx: -10 } }],
        [1.6, { hacer: "aviso", id: "av2", nodo: "e", icono: "campana", texto: [{ negrita: "Equipo comercial" }, " · tu viaje está aprobado"] }],
      ],
    },
    {
      nodo: "f",
      dur: 3.6,
      acciones: [
        [0.3, { hacer: "pasado", ids: ["av1", "av2"] }],
        [0.3, { hacer: "revisada", en: "t", texto: "Resuelta" }],
        [1.0, { hacer: "etiqueta", id: "ef", nodo: "f", icono: "check", tono: "ok", titulo: "Solicitud resuelta", lineas: [{ texto: "Aprobada y registrada" }] }],
        [1.0, { hacer: "iluminar" }],
      ],
    },
  ],
};

export const INTERNOS = [material, gastoEspecial] as const;
