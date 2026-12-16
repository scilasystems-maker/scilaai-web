import { ipDe } from "@/lib/contacto/antispam";
import { limpiarSalida, pedidoParaClaude, PeticionEsquema, ultimoTexto, type Peticion } from "@/lib/rrhh/ia";
import { gastarCupoDeRrhh, LIMITES_RRHH, quedaCupoDeRrhh, rrhhSuperaElLimite } from "@/lib/rrhh/limites";

// IA de la demo de fichajes, cuadrantes y nóminas (/fichaje-y-nominas/demo).
// Tres modos: «jefe» (el asistente de RRHH), «empleada» (el WhatsApp de la
// empleada, que además crea solicitudes) y «regla» (traduce una regla del
// cuadrante a JSON; el cuadrante lo sigue montando el programa de la página).
// La página manda la pregunta y un resumen de los datos de ejemplo; aquí se
// añaden las instrucciones y se pregunta a Claude con una herramienta
// obligatoria (JSON estructurado). Si algo falla, la página contesta con sus
// respuestas sin IA y el visitante no ve ningún error. Ver docs/rrhh-ia.md.

export const dynamic = "force-dynamic";

const CABECERAS = { "Cache-Control": "no-store" };

const error = (status: number, codigo: string) => Response.json({ error: codigo }, { status, headers: CABECERAS });
// Sin IA ahora mismo (sin clave, sin cupo, límite del visitante o la IA no ha contestado): la página
// sigue con sus respuestas sin IA. Va con 200 para que el navegador no lo apunte como error.
const sinIA = (motivo: string) => Response.json({ sinIA: true, motivo }, { headers: CABECERAS });

// Apagada por defecto: la demo es una demo y contesta con su propia lógica. Aunque la web tenga
// ANTHROPIC_API_KEY (por el chat), esta ruta no usa Claude hasta que se pone RRHH_ACTIVA=1.
const disponible = () => process.env.RRHH_ACTIVA === "1" && Boolean(process.env.ANTHROPIC_API_KEY) && quedaCupoDeRrhh();

// La página pregunta al cargar si hay IA; si no, ni lo intenta
export function GET() {
  return Response.json({ disponible: disponible() }, { headers: CABECERAS });
}

async function preguntarAClaude(datos: Peticion, corte: AbortSignal) {
  const { system, messages, herramienta, maxTokens } = pedidoParaClaude(datos);
  if (messages.length === 0) throw new Error("Sin mensaje");
  const base = process.env.RRHH_API_URL || "https://api.anthropic.com"; // otra solo para pruebas
  const respuesta = await fetch(`${base}/v1/messages`, {
    method: "POST",
    signal: corte,
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.RRHH_MODELO || process.env.CHAT_MODELO || "claude-haiku-5-5",
      max_tokens: maxTokens,
      temperature: 0.2,
      system,
      messages,
      tools: [herramienta],
      tool_choice: { type: "tool", name: herramienta.name },
    }),
  });
  if (!respuesta.ok) throw new Error(`Claude: ${respuesta.status}`);
  const json = (await respuesta.json()) as { content?: { type: string; name?: string; input?: unknown }[] };
  const uso = json.content?.find((b) => b.type === "tool_use" && b.name === herramienta.name);
  if (!uso) throw new Error("Claude: sin respuesta estructurada");
  return uso.input;
}

export async function POST(peticion: Request) {
  if (Number(peticion.headers.get("content-length") ?? 0) > LIMITES_RRHH.caracteresDatos * 2 + 20_000) return error(413, "largo");
  if (!disponible()) return sinIA("no_disponible");
  if (rrhhSuperaElLimite(ipDe(peticion))) return sinIA("limite");

  let datos: Peticion;
  try {
    datos = PeticionEsquema.parse(await peticion.json());
  } catch {
    return error(400, "peticion");
  }
  if (ultimoTexto(datos).length > LIMITES_RRHH.caracteresPorMensaje) return error(413, "largo");
  if (!gastarCupoDeRrhh()) return sinIA("no_disponible");

  const corte = AbortSignal.any([peticion.signal, AbortSignal.timeout(LIMITES_RRHH.esperaMs)]);
  try {
    const salida = await preguntarAClaude(datos, corte);
    return Response.json(limpiarSalida(datos.modo, salida), { headers: CABECERAS });
  } catch (e) {
    console.error("[rrhh] La IA no ha contestado; la página sigue sin IA", e);
    return sinIA("ia");
  }
}
