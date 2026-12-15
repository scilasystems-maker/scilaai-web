import { z } from "zod";
import { HERRAMIENTAS, instruccionesEmpleada, instruccionesJefe, instruccionesRegla, type Modo } from "@/lib/rrhh/instrucciones";
import { LIMITES_RRHH } from "@/lib/rrhh/limites";

// Lo que entra en /api/rrhh, lo que se le pide a la IA y la limpieza de lo
// que devuelve. El navegador nunca ve instrucciones ni claves.

const texto = (max: number) => z.string().trim().max(max * 4).transform((s) => s.slice(0, max)).catch("");
const fecha = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).catch("");
const hora = z
  .string()
  .trim()
  .transform((v) => {
    const m = v.match(/^(\d{1,2})[:.h](\d{2})$/);
    if (!m) return "";
    const h = Number(m[1]);
    const min = Number(m[2]);
    return h < 24 && min < 60 ? `${String(h).padStart(2, "0")}:${m[2]}` : "";
  })
  .catch("");

// Resumen de la empresa de ejemplo que manda la página: JSON libre, con tope
const Datos = z
  .record(z.string(), z.unknown())
  .refine((d) => JSON.stringify(d).length <= LIMITES_RRHH.caracteresDatos, "Datos demasiado largos");

const Mensaje = z.strictObject({
  rol: z.enum(["usuario", "asistente"]),
  texto: z.string().trim().min(1).max(LIMITES_RRHH.caracteresPorMensaje * 4),
});

const Persona = z.strictObject({ id: z.string().max(20), nombre: z.string().max(80), puesto: z.string().max(60).catch("") });
const Turno = z.strictObject({ id: z.string().max(10), nombre: z.string().max(40), de: z.string().max(5), a: z.string().max(5), franja: z.string().max(40) });
const Puesto = z.strictObject({ id: z.string().max(10), nombre: z.string().max(60), etiqueta: z.string().max(20).catch(""), dias: z.string().max(60).catch("") });

export const PeticionEsquema = z.discriminatedUnion("modo", [
  z.strictObject({
    modo: z.literal("jefe"),
    empresa: texto(80),
    rol: z.enum(["dir", "enc", "emp"]).catch("dir"),
    hoy: texto(60),
    mensajes: z.array(Mensaje).min(1).max(30),
    datos: Datos,
  }),
  z.strictObject({
    modo: z.literal("empleada"),
    empresa: texto(80),
    persona: texto(120),
    hoy: texto(60),
    ayer: texto(60),
    hora: texto(5),
    pendiente: texto(300),
    mensajes: z.array(Mensaje).min(1).max(30),
    datos: Datos,
  }),
  z.strictObject({
    modo: z.literal("regla"),
    empresa: texto(80),
    texto: z.string().trim().min(2).max(LIMITES_RRHH.caracteresPorMensaje * 4),
    contexto: z.strictObject({
      hoy: fecha,
      desde: fecha,
      hasta: fecha,
      personas: z.array(Persona).max(80),
      turnos: z.array(Turno).max(30),
      puestos: z.array(Puesto).max(30),
    }),
  }),
]);

export type Peticion = z.infer<typeof PeticionEsquema>;

// ── Lo que se le pide a la IA ──────────────────────────────────────────────

type Turnos = { role: "user" | "assistant"; content: string }[];

function prepararTurnos(mensajes: { rol: "usuario" | "asistente"; texto: string }[]): Turnos {
  const turnos: Turnos = [];
  for (const m of mensajes.slice(-LIMITES_RRHH.mensajesALaIA)) {
    const role = m.rol === "usuario" ? "user" : "assistant";
    const content = m.texto.slice(0, LIMITES_RRHH.caracteresPorMensaje * 2);
    const ultimo = turnos.at(-1);
    if (ultimo && ultimo.role === role) ultimo.content += `\n\n${content}`;
    else turnos.push({ role, content });
  }
  while (turnos[0]?.role === "assistant") turnos.shift();
  while (turnos.at(-1)?.role === "assistant") turnos.pop();
  return turnos;
}

export function ultimoTexto(datos: Peticion) {
  if (datos.modo === "regla") return datos.texto;
  return datos.mensajes.findLast((m) => m.rol === "usuario")?.texto ?? "";
}

export function pedidoParaClaude(datos: Peticion) {
  const modo: Modo = datos.modo;
  const herramienta = HERRAMIENTAS[modo];
  let system: string;
  let messages: Turnos;
  if (datos.modo === "jefe") {
    system = instruccionesJefe(datos.empresa, datos.rol, datos.hoy, datos.datos);
    messages = prepararTurnos(datos.mensajes);
  } else if (datos.modo === "empleada") {
    system = instruccionesEmpleada(datos.empresa, datos.persona, datos.hoy, datos.ayer, datos.hora, datos.pendiente, datos.datos);
    messages = prepararTurnos(datos.mensajes);
  } else {
    system = instruccionesRegla(datos.empresa, datos.contexto);
    messages = [{ role: "user", content: datos.texto }];
  }
  return { system, messages, herramienta, maxTokens: LIMITES_RRHH.maxTokens[modo] };
}

// ── Limpieza de lo que devuelve la IA ──────────────────────────────────────

const Tema = z.enum(["rrhh", "fuera_de_tema"]).catch("rrhh");

const SalidaJefe = z.object({ respuesta: texto(2000), tema: Tema });

const SalidaEmpleada = z.object({
  respuesta: texto(700),
  tema: Tema,
  accion: z
    .object({
      tipo: z
        .enum(["ninguna", "correccion_fichaje", "permiso", "vacaciones", "incidencia", "fichar_entrada", "fichar_salida", "empezar_pausa", "terminar_pausa"])
        .catch("ninguna"),
      fecha: fecha.optional().catch(""),
      hasta: fecha.optional().catch(""),
      entrada: hora.optional().catch(""),
      salida: hora.optional().catch(""),
      hora: hora.optional().catch(""),
      mes: z.string().trim().regex(/^\d{4}-\d{2}$/).optional().catch(""),
      motivo: texto(160).optional().catch(""),
      detalle: texto(400).optional().catch(""),
    })
    .catch({ tipo: "ninguna" }),
});

const TIPOS_REGLA = [
  "no_coincidir", "minimo_personas", "solo_turnos", "no_turnos", "prefiere_turno", "max_dias_seguidos", "no_disponible",
  "horas_maximas", "no_dias", "solo_dias", "sale_antes_de", "max_noches_seguidas", "descanso_minimo", "max_horas_turno", "cerrado",
] as const;

const Regla = z.object({
  tipo: z.enum(TIPOS_REGLA),
  personas: z.array(z.string().max(20)).max(80).catch([]),
  turnos: z.array(z.string().max(10)).max(30).catch([]),
  puesto: texto(20),
  dias_semana: z.array(z.number().int().min(0).max(6)).max(7).catch([]),
  desde: fecha,
  hasta: fecha,
  n: z.number().int().min(0).max(100).nullable().catch(null),
  horas: z.number().min(0).max(400).nullable().catch(null),
  periodo: z.enum(["semana", "mes"]).catch("semana"),
  hora,
  motivo: texto(80),
});

const SalidaRegla = z.object({
  entendida: z.boolean().catch(false),
  aclaracion: texto(300),
  reglas: z
    .array(z.unknown())
    .max(10)
    .catch([])
    .transform((lista) => lista.flatMap((r) => {
      const v = Regla.safeParse({ personas: [], turnos: [], puesto: "", dias_semana: [], desde: "", hasta: "", n: null, horas: null, periodo: "semana", hora: "", motivo: "", ...(r as object) });
      return v.success ? [v.data] : [];
    })),
});

export function limpiarSalida(modo: Modo, entrada: unknown) {
  if (modo === "jefe") {
    const s = SalidaJefe.parse(entrada ?? {});
    if (!s.respuesta) throw new Error("Claude: respuesta vacía");
    return s;
  }
  if (modo === "empleada") {
    const s = SalidaEmpleada.parse(entrada ?? {});
    if (!s.respuesta) throw new Error("Claude: respuesta vacía");
    return s;
  }
  const s = SalidaRegla.parse(entrada ?? {});
  return { ...s, entendida: s.entendida && s.reglas.length > 0 };
}
