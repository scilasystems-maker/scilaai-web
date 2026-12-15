// Límites de la IA de la demo de fichajes, cuadrantes y nóminas (/api/rrhh),
// en la memoria del servidor, como los del chat y los de partes (un solo
// proceso de Node en EasyPanel). Protegen el gasto: si se pasa cualquiera,
// la demo sigue con sus respuestas sin IA y el visitante no ve ningún error.

export const LIMITES_RRHH = {
  caracteresPorMensaje: 500, // lo que escribe el visitante en cada mensaje
  mensajesALaIA: 10, // los últimos de la conversación que se mandan a la IA
  caracteresDatos: 24_000, // resumen de la empresa de ejemplo que manda la página
  porIpVentana: 30, // peticiones por IP…
  ventanaMs: 10 * 60 * 1000, // …cada 10 minutos
  porIpDia: 120, // y como mucho al día por IP
  esperaMs: 15_000, // si la IA tarda más, se corta y la página contesta sin IA
  maxTokens: { jefe: 700, empleada: 500, regla: 700 },
};

const ventana = new Map<string, number[]>();
const diario = new Map<string, number>();
let diaIp = "";

const hoy = () => new Date().toISOString().slice(0, 10);

export function rrhhSuperaElLimite(ip: string, ahora = Date.now()) {
  if (hoy() !== diaIp) {
    diaIp = hoy();
    diario.clear();
  }
  const recientes = (ventana.get(ip) ?? []).filter((m) => ahora - m < LIMITES_RRHH.ventanaMs);
  const enElDia = diario.get(ip) ?? 0;
  const supera = recientes.length >= LIMITES_RRHH.porIpVentana || enElDia >= LIMITES_RRHH.porIpDia;
  if (!supera) {
    recientes.push(ahora);
    diario.set(ip, enElDia + 1);
  }
  ventana.set(ip, recientes);
  if (ventana.size > 5000) {
    for (const [clave, momentos] of ventana) {
      if (momentos.every((m) => ahora - m >= LIMITES_RRHH.ventanaMs)) ventana.delete(clave);
    }
  }
  return supera;
}

// Tope de gasto diario: respuestas con IA al día para toda la web
// (RRHH_TOPE_DIARIO, 300 por defecto). Cada respuesta tiene un máximo de
// tokens, así que el gasto del día tiene techo. Al llegar, la demo sigue
// contestando sin IA hasta el día siguiente.
let dia = "";
let usadas = 0;

const tope = () => Number(process.env.RRHH_TOPE_DIARIO ?? 300);

function alDia() {
  if (hoy() !== dia) {
    dia = hoy();
    usadas = 0;
  }
}

export function quedaCupoDeRrhh() {
  alDia();
  return usadas < tope();
}

export function gastarCupoDeRrhh() {
  alDia();
  if (usadas >= tope()) return false;
  usadas++;
  return true;
}
