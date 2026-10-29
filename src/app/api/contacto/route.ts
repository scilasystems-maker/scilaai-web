import { NextResponse } from "next/server";
import { z } from "zod";
import { ipDe, superaElLimite } from "@/lib/contacto/antispam";
import { entregarLead, smtpConfigurado } from "@/lib/contacto/destinos";
import { EsquemaContacto, type RespuestaContacto } from "@/lib/contacto/esquema";
import { SEGUNDOS_MINIMOS } from "@/lib/contacto/limites";
import { crearLead } from "@/lib/contacto/mensaje";
import { EMPRESA } from "@/lib/empresa";

const TAMANO_MAXIMO = 20_000; // bytes
const enDesarrollo = process.env.NODE_ENV !== "production";

function responder(cuerpo: RespuestaContacto, status = 200) {
  return NextResponse.json(cuerpo, { status });
}

// Formulario de contacto: valida, filtra el spam y entrega el lead
export async function POST(peticion: Request) {
  if (Number(peticion.headers.get("content-length") ?? 0) > TAMANO_MAXIMO) {
    return responder({ ok: false, error: "El mensaje es demasiado largo." }, 413);
  }

  if (superaElLimite(ipDe(peticion))) {
    return responder(
      {
        ok: false,
        error:
          "Has enviado varios mensajes seguidos. Vuelve a intentarlo dentro de unos minutos.",
      },
      429,
    );
  }

  let cuerpo: unknown;
  try {
    cuerpo = await peticion.json();
  } catch {
    return responder({ ok: false, error: "No hemos podido leer el formulario." }, 400);
  }

  const resultado = EsquemaContacto.safeParse(cuerpo);
  if (!resultado.success) {
    return responder(
      {
        ok: false,
        error: "Revisa los campos marcados.",
        campos: z.flattenError(resultado.error).fieldErrors,
      },
      400,
    );
  }
  const datos = resultado.data;

  // Campo trampa relleno: es un robot. Respondemos como si nada para no
  // darle pistas, pero no enviamos el mensaje.
  if (datos.sitioWeb) {
    return responder({ ok: true, ...(enDesarrollo && { descartado: true }) });
  }

  if (datos.segundos < SEGUNDOS_MINIMOS) {
    return responder(
      {
        ok: false,
        error:
          "Has enviado el formulario muy rápido. Revisa los datos y vuelve a intentarlo.",
      },
      400,
    );
  }

  try {
    const texto = await entregarLead(crearLead(datos));
    // En desarrollo y sin SMTP, devuelve también el texto para comprobarlo
    return responder({
      ok: true,
      ...(enDesarrollo && !smtpConfigurado() && { vistaPrevia: texto }),
    });
  } catch (error) {
    console.error("[contacto] No se pudo entregar el mensaje", error);
    return responder(
      {
        ok: false,
        error: `No hemos podido enviar tu mensaje. Inténtalo de nuevo o escríbenos a ${EMPRESA.email}.`,
      },
      502,
    );
  }
}
