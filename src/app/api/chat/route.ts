import { z } from "zod";
import { ipDe } from "@/lib/contacto/antispam";
import { instruccionesDelChat } from "@/lib/chat/conocimiento";
import { chatSuperaElLimite, LIMITES_CHAT, quedaCupoDeIA } from "@/lib/chat/limites";
import { respuestaLocal } from "@/lib/chat/local";

// Chat de la web. Contesta en texto plano por partes (streaming) y, según lo
// que haya configurado en el servidor, usa (en este orden):
//   1. Tu agente (CHAT_AGENT_URL): la web le pasa la conversación y devuelve
//      su respuesta. Es donde se conectará el agente de Scila / Hermes.
//   2. Claude directamente (ANTHROPIC_API_KEY), con la ficha de la empresa.
//   3. Respuestas sin IA (palabras clave), si no hay nada o algo falla.
// Contrato completo en docs/chat-ia.md. El navegador nunca ve claves ni
// instrucciones: solo habla con esta ruta.

export const dynamic = "force-dynamic";

const Esquema = z.strictObject({
  conversacion: z.string().trim().min(8).max(64),
  pagina: z.string().trim().max(200).default("/"),
  mensajes: z
    .array(
      z.strictObject({
        rol: z.enum(["usuario", "asistente"]),
        texto: z.string().trim().min(1).max(LIMITES_CHAT.caracteresPorMensaje * 3),
      }),
    )
    .min(1)
    .max(40),
});

type Mensaje = { role: "user" | "assistant"; content: string };

// La IA necesita turnos alternos que empiecen por el visitante
function prepararTurnos(mensajes: z.infer<typeof Esquema>["mensajes"]): Mensaje[] {
  const turnos: Mensaje[] = [];
  for (const m of mensajes.slice(-LIMITES_CHAT.mensajesPorConversacion)) {
    const role = m.rol === "usuario" ? "user" : "assistant";
    const content = m.texto.slice(0, LIMITES_CHAT.caracteresPorMensaje);
    const ultimo = turnos.at(-1);
    if (ultimo && ultimo.role === role) ultimo.content += `\n\n${content}`;
    else turnos.push({ role, content });
  }
  while (turnos[0]?.role === "assistant") turnos.shift();
  return turnos;
}

const CABECERAS = (modo: string) => ({
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Chat-Modo": modo,
});

function textoFijo(texto: string, modo: string, status = 200) {
  return new Response(texto, { status, headers: CABECERAS(modo) });
}

// 1 · Tu agente: POST JSON con la conversación. Acepta respuesta en texto
// (también por partes) o JSON { respuesta }.
async function conTuAgente(datos: z.infer<typeof Esquema>, corte: AbortSignal) {
  const url = process.env.CHAT_AGENT_URL;
  if (!url) return null;
  const respuesta = await fetch(url, {
    method: "POST",
    signal: corte,
    headers: {
      "Content-Type": "application/json",
      ...(process.env.CHAT_AGENT_TOKEN && { Authorization: `Bearer ${process.env.CHAT_AGENT_TOKEN}` }),
    },
    body: JSON.stringify({
      canal: "web",
      conversacion: datos.conversacion,
      pagina: datos.pagina,
      mensajes: datos.mensajes.slice(-LIMITES_CHAT.mensajesPorConversacion),
    }),
  });
  if (!respuesta.ok || !respuesta.body) throw new Error(`Agente: ${respuesta.status}`);
  const tipo = respuesta.headers.get("content-type") ?? "";
  if (tipo.includes("application/json")) {
    const json = (await respuesta.json()) as { respuesta?: string; reply?: string; text?: string };
    const texto = json.respuesta ?? json.reply ?? json.text;
    if (!texto) throw new Error("Agente: respuesta vacía");
    return textoFijo(texto, "agente");
  }
  return new Response(respuesta.body, { headers: CABECERAS("agente") });
}

// 2 · Claude: Messages API con streaming (eventos SSE) → texto por partes
async function conClaude(datos: z.infer<typeof Esquema>, corte: AbortSignal) {
  const clave = process.env.ANTHROPIC_API_KEY;
  if (!clave) return null;
  const turnos = prepararTurnos(datos.mensajes);
  if (turnos.length === 0) return null;

  const respuesta = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: corte,
    headers: {
      "x-api-key": clave,
      "anthropic-version": "2023-06-01",
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.CHAT_MODELO || "claude-haiku-5-5",
      max_tokens: 500,
      temperature: 0.4,
      system: instruccionesDelChat(datos.pagina),
      messages: turnos,
      stream: true,
    }),
  });
  if (!respuesta.ok || !respuesta.body) throw new Error(`Claude: ${respuesta.status}`);

  const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();
  const codificador = new TextEncoder();
  let resto = "";
  const flujo = new ReadableStream<Uint8Array>({
    async pull(control) {
      const { value, done } = await lector.read();
      if (done) {
        control.close();
        return;
      }
      resto += value;
      const lineas = resto.split("\n");
      resto = lineas.pop() ?? "";
      for (const linea of lineas) {
        if (!linea.startsWith("data:")) continue;
        try {
          const evento = JSON.parse(linea.slice(5)) as {
            type: string;
            delta?: { type: string; text?: string };
          };
          if (evento.type === "content_block_delta" && evento.delta?.type === "text_delta" && evento.delta.text) {
            control.enqueue(codificador.encode(evento.delta.text));
          }
        } catch {
          // Línea incompleta o evento sin texto: se ignora
        }
      }
    },
    cancel() {
      lector.cancel().catch(() => {});
    },
  });
  return new Response(flujo, { headers: CABECERAS("claude") });
}

export async function POST(peticion: Request) {
  if (Number(peticion.headers.get("content-length") ?? 0) > 40_000) {
    return textoFijo("El mensaje es demasiado largo.", "error", 413);
  }
  if (chatSuperaElLimite(ipDe(peticion))) {
    return textoFijo(
      "Has escrito muchos mensajes seguidos. Espera unos minutos o escríbenos por WhatsApp y te contesta Hermes.",
      "limite",
      429,
    );
  }

  let datos: z.infer<typeof Esquema>;
  try {
    datos = Esquema.parse(await peticion.json());
  } catch {
    return textoFijo("No he podido leer tu mensaje. Prueba otra vez.", "error", 400);
  }

  const ultimo = datos.mensajes.findLast((m) => m.rol === "usuario")?.texto ?? "";
  const hayIA = Boolean(process.env.CHAT_AGENT_URL || process.env.ANTHROPIC_API_KEY);

  if (hayIA && quedaCupoDeIA()) {
    const corte = AbortSignal.any([peticion.signal, AbortSignal.timeout(30_000)]);
    try {
      const respuesta = (await conTuAgente(datos, corte)) ?? (await conClaude(datos, corte));
      if (respuesta) return respuesta;
    } catch (error) {
      console.error("[chat] La IA no ha contestado; sigue sin IA", error);
    }
  }

  return textoFijo(respuestaLocal(ultimo), "local");
}
