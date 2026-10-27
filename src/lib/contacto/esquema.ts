import { z } from "zod";
import { EsquemaExploracion } from "@/components/discovery/esquema";
import { LIMITES_CONTACTO } from "./limites";

// Lo que envía el formulario de contacto. El servidor lo valida siempre,
// aunque el navegador ya lo haya comprobado.
export const EsquemaContacto = z.strictObject({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre.")
    .max(LIMITES_CONTACTO.nombre, "El nombre es demasiado largo."),
  empresa: z
    .string()
    .trim()
    .max(LIMITES_CONTACTO.empresa, "El nombre de la empresa es demasiado largo."),
  email: z
    .email("Escribe un correo electrónico válido.")
    .max(LIMITES_CONTACTO.email, "El correo electrónico es demasiado largo."),
  proceso: z
    .string()
    .trim()
    .min(
      LIMITES_CONTACTO.procesoMinimo,
      "Cuéntanos un poco más sobre el proceso que quieres automatizar.",
    )
    .max(LIMITES_CONTACTO.proceso, "El texto es demasiado largo."),
  privacidad: z.literal(true, {
    error: "Necesitamos que aceptes la política de privacidad.",
  }),
  // Lo explorado en Scila Intelligent, si el visitante no lo ha quitado
  exploracion: EsquemaExploracion.nullable(),
  // Anti-spam: campo trampa (las personas no lo ven) y tiempo rellenando
  sitioWeb: z.string().max(200),
  segundos: z.number().nonnegative(),
});

export type DatosContacto = z.infer<typeof EsquemaContacto>;

export type CampoContacto = "nombre" | "empresa" | "email" | "proceso" | "privacidad";

// Respuesta de la ruta /api/contacto
export type RespuestaContacto =
  | { ok: true; vistaPrevia?: string; descartado?: boolean }
  | { ok: false; error: string; campos?: Partial<Record<CampoContacto, string[]>> };
