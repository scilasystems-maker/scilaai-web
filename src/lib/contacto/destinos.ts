import nodemailer from "nodemailer";
import { esCorreo } from "./esquema";
import { asuntoDe, componerMensaje, type Lead } from "./mensaje";

// Cada destino recibe el lead y el texto ya compuesto. Si uno falla, el
// envío falla y el visitante ve un error: ningún lead se pierde en silencio.
type Destino = (lead: Lead, texto: string) => Promise<void>;

export function smtpConfigurado() {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, CONTACTO_DESTINO } = process.env;
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS && CONTACTO_DESTINO);
}

// Correo a info@scilaai.com, con Reply-To al visitante si dejó un correo
// (si dejó un teléfono, está en el mensaje). Sin SMTP configurado (en desarrollo), el mensaje se escribe
// en la consola del servidor para poder probar el formulario.
const porCorreo: Destino = async (lead, texto) => {
  if (!smtpConfigurado()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Falta la configuración SMTP (SMTP_* y CONTACTO_DESTINO)");
    }
    console.info(
      `\n[contacto] SMTP sin configurar: el mensaje no se envía, se muestra aquí.\n` +
        `Asunto: ${asuntoDe(lead)}\nContacto: ${lead.contacto}\n\n${texto}\n`,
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
    ...(esCorreo(lead.contacto) && { replyTo: { name: lead.nombre, address: lead.contacto } }),
    subject: asuntoDe(lead),
    text: texto,
  });
};

// Si algún día el lead tiene que llegar a otro sitio (un CRM), es un destino
// más en esta lista y recibe el mismo Lead.
const DESTINOS: Destino[] = [porCorreo];

export async function entregarLead(lead: Lead) {
  const texto = componerMensaje(lead);
  for (const destino of DESTINOS) await destino(lead, texto);
  return texto;
}
