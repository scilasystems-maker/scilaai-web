// Límites de «Pruébalo tú» (/api/partes), en la memoria del servidor, como
// los del chat (un solo proceso de Node en EasyPanel). Protegen el gasto.

export const LIMITES_PARTES = {
  caracteresPorMensaje: 1200, // un audio transcrito largo cabe
  mensajesALaIA: 14, // los últimos que se mandan a la IA
  porIpVentana: 20, // mensajes por IP…
  ventanaMs: 10 * 60 * 1000, // …cada 10 minutos
  porIpDia: 80, // y como mucho al día por IP
  esperaMs: 25_000, // si la IA tarda más, se corta
  maxTokens: 1100, // tope de la respuesta de la IA
};

const ventana = new Map<string, number[]>();
const diario = new Map<string, number>();
let diaIp = "";

const hoy = () => new Date().toISOString().slice(0, 10);

export function partesSuperaElLimite(ip: string, ahora = Date.now()) {
  if (hoy() !== diaIp) {
    diaIp = hoy();
    diario.clear();
  }
  const recientes = (ventana.get(ip) ?? []).filter((m) => ahora - m < LIMITES_PARTES.ventanaMs);
  const enElDia = diario.get(ip) ?? 0;
  const supera = recientes.length >= LIMITES_PARTES.porIpVentana || enElDia >= LIMITES_PARTES.porIpDia;
  if (!supera) {
    recientes.push(ahora);
    diario.set(ip, enElDia + 1);
  }
  ventana.set(ip, recientes);
  if (ventana.size > 5000) {
    for (const [clave, momentos] of ventana) {
      if (momentos.every((m) => ahora - m >= LIMITES_PARTES.ventanaMs)) ventana.delete(clave);
    }
  }
  return supera;
}

// Tope de gasto diario: respuestas con IA al día para toda la web
// (PARTES_TOPE_DIARIO, 300 por defecto). Cada respuesta tiene un máximo de
// tokens (maxTokens), así que el gasto del día tiene techo. Al llegar al tope,
// «Pruébalo tú» se apaga hasta mañana y quedan los casos de ejemplo.
let dia = "";
let usadas = 0;

const tope = () => Number(process.env.PARTES_TOPE_DIARIO ?? 300);

function alDia() {
  if (hoy() !== dia) {
    dia = hoy();
    usadas = 0;
  }
}

export function quedaCupoDePartes() {
  alDia();
  return usadas < tope();
}

export function gastarCupoDePartes() {
  alDia();
  if (usadas >= tope()) return false;
  usadas++;
  return true;
}
