import nodemailer from "nodemailer";
import { asuntoDe, componerMensaje, type Lead } from "./mensaje";

// Cada destino recibe el lead y el texto ya compuesto. Si uno falla, el
// envío falla y el visitante ve un error: ningún lead se pierde en silencio.
type Destino = (lead: Lead, texto: string) => Promise<void>;

export function smtpConfigurado() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACTO_DESTINO } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS && CONTACTO_DESTINO);
}

// Correo a clientes@scilaai.com, con Reply-To al visitante para contestarle
// directamente. Sin SMTP configurado (en desarrollo), el mensaje se escribe
// en la consola del servidor para poder probar el formulario.
const porCorreo: Destino = async (lead, texto) => {
  if (!smtpConfigurado()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Falta la configuración SMTP (SMTP_* y CONTACTO_DESTINO)");
    }
    console.info(
      `\n[contacto] SMTP sin configurar: el mensaje no se envía, se muestra aquí.\n` +
        `Asunto: ${asuntoDe(lead)}\nResponder a: ${lead.email}\n\n${texto}\n`,
    );
    return;
  }

  const puerto = Number(process.env.SMTP_PORT ?? 465);
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: puerto,
    secure: puerto === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporte.sendMail({
    from: { name: "Web de Scila AI", address: process.env.SMTP_USER ?? "" },
    to: process.env.CONTACTO_DESTINO,
    replyTo: { name: lead.nombre, address: lead.email },
    subject: asuntoDe(lead),
    text: texto,
  });
};

// Pendiente: enviar también el lead al CRM del panel (clientes.scilaai.com)
// con un destino más en esta lista. Recibirá el mismo Lead, que ya incluye
// el mapa y el identificador de sesión de Discovery.
const DESTINOS: Destino[] = [porCorreo];

export async function entregarLead(lead: Lead) {
  const texto = componerMensaje(lead);
  for (const destino of DESTINOS) await destino(lead, texto);
  return texto;
}
