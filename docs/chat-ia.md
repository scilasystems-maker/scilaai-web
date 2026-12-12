# Chat de la web (Scila) y botón de WhatsApp

En todas las páginas hay dos botones flotantes (`src/components/chat/Flotantes.tsx`):

- **WhatsApp (verde):** abre un chat con Hermes al 641 42 97 38 con un mensaje ya escrito. No necesita nada en el servidor.
- **«Pregúntale a Scila»:** el chat de la web. Habla solo con nuestra ruta `/api/chat`; el navegador nunca ve claves ni instrucciones.

Cualquier botón de la web puede abrir el chat, con o sin pregunta: `abrirChat("¿Cuánto cuesta Hermes?")` o el componente `<BotonPreguntar>` (`src/components/secciones/BotonPreguntar.tsx`).

## Cómo contesta `/api/chat`

En este orden, según las variables que haya en EasyPanel:

1. **Tu agente** (`CHAT_AGENT_URL`, y `CHAT_AGENT_TOKEN` si lo pide). Es donde se conecta el agente de Scila / Hermes cuando tenga canal web.
2. **Claude directamente** (`ANTHROPIC_API_KEY`), con la ficha de la empresa que sale de `src/content` (precios, planes, condiciones, demos). Modelo en `CHAT_MODELO` (por defecto `claude-haiku-5-5`).
3. **Sin IA**: respuestas preparadas por palabras clave (`src/lib/chat/local.ts`), con los mismos datos. También se usa si la IA falla, tarda más de 30 s o se gasta el tope diario (`CHAT_TOPE_DIARIO`, 400 por defecto).

Sin ninguna variable, el chat ya funciona (modo 3). La cabecera `X-Chat-Modo` de la respuesta dice qué modo ha contestado: `agente`, `claude` o `local`.

### Contrato con tu agente (modo 1)

La web hace:

```http
POST {CHAT_AGENT_URL}
Content-Type: application/json
Authorization: Bearer {CHAT_AGENT_TOKEN}

{
  "canal": "web",
  "conversacion": "8f1c…",          // id aleatorio por visita (no identifica a la persona)
  "pagina": "/agente-whatsapp-ia",  // dónde está el visitante
  "mensajes": [                      // los últimos 12, el último es el del visitante
    { "rol": "usuario", "texto": "¿Cuánto cuesta Hermes?" },
    { "rol": "asistente", "texto": "…" },
    { "rol": "usuario", "texto": "¿Y si ya uso WhatsApp Business?" }
  ]
}
```

Y acepta cualquiera de estas respuestas (código 200):

- `text/plain` (también por partes, en streaming): se enseña según llega.
- `application/json` con `{ "respuesta": "…" }` (también vale `reply` o `text`).

En el texto se pueden usar `**negrita**`, viñetas con `- ` y enlaces `[texto](/ruta)` a páginas de la web, `https://wa.me/…`, `tel:` y `mailto:`. Cualquier otra cosa se enseña como texto: la web nunca pinta HTML que venga del agente.

Si el agente responde con error, tarda más de 30 s o no está, el chat sigue con el modo 2 o el 3: el visitante siempre recibe respuesta.

## Límites y seguridad

- Mensajes de hasta 800 caracteres; a la IA solo van los 12 últimos.
- 25 mensajes por IP cada 10 minutos (`src/lib/chat/limites.ts`).
- Tope diario de respuestas con IA de pago (`CHAT_TOPE_DIARIO`).
- La conversación vive en la memoria de la página: no se guarda en el navegador ni en el servidor, y se pierde al recargar.
- La CSP no cambia: el navegador solo habla con nuestro dominio.

## Antes de encender la IA (modos 1 y 2)

- **Política de privacidad:** ya nombra a Anthropic como proveedor de IA (por Hermes), pero no menciona el chat de la web como canal. Hay que añadirlo (qué se trata, para qué y cuánto se guarda) en `docs/legal/privacidad.md` y en `privacy-en.md`, y actualizar `fechaPrivacidad` / `fechaPrivacidadEn` en `src/lib/empresa.ts`. Está en `PENDIENTE.md`.
- Usar una clave de Anthropic propia de la web (separada de la del panel y la de Hermes) con límite de gasto mensual.
- Probar en el dominio de pruebas antes de publicar.
