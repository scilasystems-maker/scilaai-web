import { ipDe } from "@/lib/contacto/antispam";
import { HERRAMIENTA, PeticionEsquema, instruccionesPartes, limpiarParte, limpiarSalida, prepararTurnos, type Peticion } from "@/lib/partes/ia";
import { gastarCupoDePartes, LIMITES_PARTES, partesSuperaElLimite, quedaCupoDePartes } from "@/lib/partes/limites";

// «Pruébalo tú» de la demo de partes de trabajo (/partes-de-trabajo/demo).
// La página manda la conversación con el técnico y el parte; aquí se añaden
// las instrucciones, el catálogo y la ficha de clientes, se pregunta a Claude
// con una herramienta obligatoria (JSON estructurado) y se devuelve el parte
// limpio. Claves e instrucciones, solo en el servidor. Ver docs/partes-ia.md.

export const dynamic = "force-dynamic";

const NO_DISPONIBLE = "La IA en vivo no está disponible ahora mismo, prueba los casos de ejemplo.";
const CABECERAS = { "Cache-Control": "no-store" };

const error = (status: number, codigo: string, mensaje: string) =>
  Response.json({ error: codigo, mensaje }, { status, headers: CABECERAS });

const disponible = () => Boolean(process.env.ANTHROPIC_API_KEY) && quedaCupoDePartes();

// La página pregunta al cargar si enseña el botón «Pruébalo tú»
export function GET() {
  return Response.json({ disponible: disponible() }, { headers: CABECERAS });
}

async function preguntarAClaude(datos: Peticion, corte: AbortSignal) {
  const turnos = prepararTurnos(datos.mensajes);
  if (turnos.length === 0) throw new Error("Sin mensaje del técnico");
  const base = process.env.PARTES_API_URL || "https://api.anthropic.com"; // otra solo para pruebas
  const respuesta = await fetch(`${base}/v1/messages`, {
    method: "POST",
    signal: corte,
    headers: {
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.PARTES_MODELO || process.env.CHAT_MODELO || "claude-haiku-5-5",
      max_tokens: LIMITES_PARTES.maxTokens,
      temperature: 0.2,
      system: instruccionesPartes(datos.empresa, limpiarParte(datos.parte, datos.parte.fotos)),
      messages: turnos,
      tools: [HERRAMIENTA],
      tool_choice: { type: "tool", name: HERRAMIENTA.name },
    }),
  });
  if (!respuesta.ok) throw new Error(`Claude: ${respuesta.status}`);
  const json = (await respuesta.json()) as { content?: { type: string; name?: string; input?: unknown }[] };
  const uso = json.content?.find((b) => b.type === "tool_use" && b.name === HERRAMIENTA.name);
  if (!uso) throw new Error("Claude: sin parte");
  return uso.input;
}

export async function POST(peticion: Request) {
  if (Number(peticion.headers.get("content-length") ?? 0) > 30_000) {
    return error(413, "largo", "El mensaje es demasiado largo.");
  }
  if (!disponible()) return error(503, "no_disponible", NO_DISPONIBLE);
  if (partesSuperaElLimite(ipDe(peticion))) {
    return error(429, "limite", "Has mandado muchos mensajes seguidos. Espera unos minutos o prueba los casos de ejemplo.");
  }

  let datos: Peticion;
  try {
    datos = PeticionEsquema.parse(await peticion.json());
  } catch {
    return error(400, "peticion", "No he podido leer el mensaje. Prueba otra vez.");
  }
  const ultimo = datos.mensajes.at(-1);
  if (!ultimo || ultimo.rol !== "tecnico") return error(400, "peticion", "Falta el mensaje del técnico.");
  if (ultimo.texto.length > LIMITES_PARTES.caracteresPorMensaje) {
    return error(413, "largo", `El mensaje es demasiado largo: como mucho ${LIMITES_PARTES.caracteresPorMensaje} caracteres.`);
  }
  if (!gastarCupoDePartes()) return error(503, "no_disponible", NO_DISPONIBLE);

  const corte = AbortSignal.any([peticion.signal, AbortSignal.timeout(LIMITES_PARTES.esperaMs)]);
  try {
    const salida = await preguntarAClaude(datos, corte);
    return Response.json(limpiarSalida(salida, datos.parte), { headers: CABECERAS });
  } catch (e) {
    console.error("[partes] La IA no ha contestado", e);
    return error(502, "no_disponible", NO_DISPONIBLE);
  }
}
