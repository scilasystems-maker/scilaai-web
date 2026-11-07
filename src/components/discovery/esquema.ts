import { z } from "zod";
import { NOMBRES_ICONOS } from "./iconos";
import {
  LONGITUD_MAXIMA_TEXTO_LIBRE,
  LONGITUD_MINIMA_TEXTO_LIBRE,
} from "./limites";

// Esquemas de Scila Intelligent. El mismo esquema de mapa sirve para los
// procesos fijos de la fase A y para validar lo que devuelva Claude en la
// fase B. Los límites de longitud garantizan que ningún texto desborde el
// diseño.

const textoCorto = (maximo: number) => z.string().trim().min(1).max(maximo);

// Un paso del proceso. Los alternativos forman el otro camino (en
// escritorio, a la izquierda del tronco).
export const EsquemaNodo = z.strictObject({
  id: z.string().regex(/^[a-z]$/),
  icono: z.enum(NOMBRES_ICONOS),
  titulo: textoCorto(28),
  subtitulo: textoCorto(36),
  detalle: textoCorto(200),
  alternativo: z.literal(true).optional(),
});

// Conexión entre dos pasos. Las que salen de una decisión llevan el nombre
// de su rama («Consulta habitual», «Caso delicado»…).
export const EsquemaEnlace = z.strictObject({
  desde: z.string(),
  hasta: z.string(),
  rama: textoCorto(24).optional(),
});

export const EsquemaMapa = z
  .strictObject({
    nodos: z.array(EsquemaNodo).min(3).max(8),
    enlaces: z.array(EsquemaEnlace).min(2).max(12),
  })
  .refine(({ nodos }) => new Set(nodos.map((n) => n.id)).size === nodos.length, {
    error: "Hay pasos con el mismo identificador.",
  })
  .refine(
    ({ nodos, enlaces }) => {
      const ids = new Set(nodos.map((n) => n.id));
      return enlaces.every((e) => ids.has(e.desde) && ids.has(e.hasta) && e.desde !== e.hasta);
    },
    { error: "Una conexión une pasos que no existen." },
  )
  .refine(
    ({ nodos, enlaces }) => nodos.filter((n) => !enlaces.some((e) => e.hasta === n.id)).length === 1,
    { error: "El mapa debe tener un único paso inicial." },
  );

export type Nodo = z.infer<typeof EsquemaNodo>;
export type Enlace = z.infer<typeof EsquemaEnlace>;
export type Mapa = z.infer<typeof EsquemaMapa>;

// En el orden en que se muestran sus pastillas
export const ID_TEMAS = [
  "atencion-cliente",
  "gestion-citas",
  "tareas-administrativas",
  "documentacion",
  "ventas",
  "procesos-internos",
] as const;

export const EsquemaIdTema = z.enum(ID_TEMAS);
export type IdTema = z.infer<typeof EsquemaIdTema>;

// Cada proceso tiene dos ejemplos: el camino principal y el alternativo.
// descripcion: lo que haría la IA, en una frase (bajo las pastillas, al
// señalar una); beneficio: el del resumen final.
export const EsquemaProceso = z.strictObject({
  id: EsquemaIdTema,
  nombre: textoCorto(40),
  descripcion: textoCorto(110),
  beneficio: textoCorto(220),
  ejemplos: z.tuple([textoCorto(24), textoCorto(24)]),
  mapa: EsquemaMapa,
});

export type Proceso = z.infer<typeof EsquemaProceso>;

export const EsquemaProcesos = z.array(EsquemaProceso).length(ID_TEMAS.length);

// Lo que el visitante eligió: un tema o su proceso contado con sus palabras
export const EsquemaEleccion = z.discriminatedUnion("tipo", [
  z.strictObject({
    tipo: z.literal("tema"),
    id: EsquemaIdTema,
    nombre: textoCorto(40),
  }),
  z.strictObject({
    tipo: z.literal("texto-libre"),
    texto: z
      .string()
      .trim()
      .min(LONGITUD_MINIMA_TEXTO_LIBRE)
      .max(LONGITUD_MAXIMA_TEXTO_LIBRE),
  }),
]);

export type Eleccion = z.infer<typeof EsquemaEleccion>;

// Lo que el visitante ha explorado: el proceso que vio y su mapa. Se
// adjunta al formulario de contacto y el servidor lo vuelve a validar con
// este esquema.
export const EsquemaExploracion = z.strictObject({
  sesionId: textoCorto(64),
  eleccion: EsquemaEleccion,
  proceso: EsquemaIdTema,
  mapa: EsquemaMapa,
  fecha: z.iso.datetime(),
});

export type Exploracion = z.infer<typeof EsquemaExploracion>;
