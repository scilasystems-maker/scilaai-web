import { z } from "zod";
import {
  LONGITUD_MAXIMA_TEXTO_LIBRE,
  LONGITUD_MINIMA_TEXTO_LIBRE,
} from "./limites";

// Esquemas de Scila Discovery. El mismo esquema de mapa sirve para los
// ejemplos fijos de la fase A y para validar lo que devuelva Claude en la
// fase B: los dos se dibujan con el mismo componente. Los límites de
// longitud garantizan que ningún texto desborde el diseño.

const textoCorto = (maximo: number) => z.string().trim().min(1).max(maximo);

export const EsquemaMapa = z.strictObject({
  entrada: z.strictObject({
    titulo: textoCorto(34),
    canales: z.array(textoCorto(22)).min(1).max(4),
  }),
  // El nombre de la etapa («Sistema inteligente») es fijo: solo cambian los
  // tres verbos
  sistema: z.strictObject({
    verbos: z.tuple([textoCorto(16), textoCorto(16), textoCorto(16)]),
  }),
  accion: z.strictObject({ titulo: textoCorto(34) }),
  resultado: z.strictObject({ titulo: textoCorto(34) }),
});

export type Mapa = z.infer<typeof EsquemaMapa>;

// En el orden en que se muestran: los tres primeros a la vista y el resto
// tras «···»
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

// Cada tema tiene un único mapa de ejemplo
export const EsquemaTema = z.strictObject({
  id: EsquemaIdTema,
  nombre: textoCorto(40),
  mapa: EsquemaMapa,
});

export type Tema = z.infer<typeof EsquemaTema>;

export const EsquemaTemas = z.array(EsquemaTema).length(ID_TEMAS.length);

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

// Lo que el visitante ha explorado: se adjunta al formulario de contacto y
// el servidor lo vuelve a validar con este esquema
export const EsquemaExploracion = z.strictObject({
  sesionId: textoCorto(64),
  eleccion: EsquemaEleccion,
  mapa: EsquemaMapa,
  fecha: z.iso.datetime(),
});

export type Exploracion = z.infer<typeof EsquemaExploracion>;
