import { z } from "zod";
import { LIMITES_CONTACTO } from "./limites";

// Teléfono o correo: lo que el visitante prefiera para que le contestemos
const pareceCorreo = (valor: string) => z.email().safeParse(valor).success;
const pareceTelefono = (valor: string) => /^[+\d][\d\s().-]{7,}$/.test(valor) && valor.replace(/\D/g, "").length >= 9;

// Lo que vio en la demostración de Scila, si llegó a probarla
const EsquemaDemo = z.strictObject({
  negocio: z.string().trim().max(LIMITES_CONTACTO.demo),
  sector: z.string().trim().max(LIMITES_CONTACTO.demo),
  trabajo: z.string().trim().max(LIMITES_CONTACTO.demo),
  caso: z.string().trim().max(LIMITES_CONTACTO.demo),
});

// Lo que envía el formulario de contacto. El servidor lo valida siempre,
// aunque el navegador ya lo haya comprobado.
export const EsquemaContacto = z.strictObject({
  nombre: z
    .string()
    .trim()
    .min(2, "Escribe tu nombre.")
    .max(LIMITES_CONTACTO.nombre, "El nombre es demasiado largo."),
  negocio: z
    .string()
    .trim()
    .min(2, "Escribe el nombre de tu negocio.")
    .max(LIMITES_CONTACTO.negocio, "El nombre del negocio es demasiado largo."),
  contacto: z
    .string()
    .trim()
    .max(LIMITES_CONTACTO.contacto, "El teléfono o el correo es demasiado largo.")
    .refine((valor) => pareceCorreo(valor) || pareceTelefono(valor), {
      error: "Escribe un teléfono o un correo con el que podamos contestarte.",
    }),
  mensaje: z.string().trim().max(LIMITES_CONTACTO.mensaje, "El mensaje es demasiado largo."),
  privacidad: z.literal(true, {
    error: "Necesitamos que aceptes la política de privacidad.",
  }),
  demo: EsquemaDemo.nullable(),
  // Anti-spam: campo trampa (las personas no lo ven) y tiempo rellenando
  sitioWeb: z.string().max(200),
  segundos: z.number().nonnegative(),
});

export type DatosContacto = z.infer<typeof EsquemaContacto>;

export type CampoContacto = "nombre" | "negocio" | "contacto" | "mensaje" | "privacidad";

export function esCorreo(valor: string) {
  return pareceCorreo(valor);
}

// Respuesta de la ruta /api/contacto
export type RespuestaContacto =
  | { ok: true; vistaPrevia?: string; descartado?: boolean }
  | { ok: false; error: string; campos?: Partial<Record<CampoContacto, string[]>> };
