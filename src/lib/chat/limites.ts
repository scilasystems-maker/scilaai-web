// Límites del chat, en la memoria del servidor (basta con un solo proceso
// de Node, el contenedor de EasyPanel). Protegen el gasto de la IA.

export const LIMITES_CHAT = {
  mensajesPorConversacion: 12, // los que se envían a la IA (los últimos)
  caracteresPorMensaje: 800,
  porIpVentana: 25, // mensajes por IP…
  ventanaMs: 10 * 60 * 1000, // …cada 10 minutos
};

const intentos = new Map<string, number[]>();

export function chatSuperaElLimite(ip: string, ahora = Date.now()) {
  const recientes = (intentos.get(ip) ?? []).filter((m) => ahora - m < LIMITES_CHAT.ventanaMs);
  const supera = recientes.length >= LIMITES_CHAT.porIpVentana;
  if (!supera) recientes.push(ahora);
  intentos.set(ip, recientes);
  if (intentos.size > 5000) {
    for (const [clave, momentos] of intentos) {
      if (momentos.every((m) => ahora - m >= LIMITES_CHAT.ventanaMs)) intentos.delete(clave);
    }
  }
  return supera;
}

// Tope diario de respuestas con IA de pago (CHAT_TOPE_DIARIO, 400 por
// defecto). Al llegar, el chat sigue contestando sin IA hasta el día siguiente.
let dia = "";
let usadas = 0;

export function quedaCupoDeIA() {
  const hoy = new Date().toISOString().slice(0, 10);
  if (hoy !== dia) {
    dia = hoy;
    usadas = 0;
  }
  const tope = Number(process.env.CHAT_TOPE_DIARIO ?? 400);
  if (usadas >= tope) return false;
  usadas++;
  return true;
}
