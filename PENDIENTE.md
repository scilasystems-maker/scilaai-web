# Pendiente de la asesoría

Archivo interno: no se publica en la web (solo se sirven `public/` y las rutas de `src/app`) y el repositorio es privado.

## Política de privacidad (7-12-2026)

Afecta a `/privacidad` y a `/en/privacy`. Mientras la asesoría no conteste, la web lleva textos provisionales prudentes. Si cambia alguno, hay que cambiarlo en los dos archivos (`docs/legal/privacidad.md` y `docs/legal/privacy-en.md`) y actualizar `fechaPrivacidad` y `fechaPrivacidadEn` en `src/lib/empresa.ts`.

1. **Decisiones automatizadas (artículo 22 del RGPD).** La primera versión decía solo que Hermes no toma decisiones con efectos jurídicos, pero el artículo 22 también cubre las decisiones que afectan de forma significativa. Texto provisional: «Hermes no toma decisiones basadas únicamente en un tratamiento automatizado que produzcan efectos jurídicos sobre ti o te afecten significativamente de forma similar. Las decisiones comerciales las toma siempre una persona del equipo.» **Pregunta:** ¿es correcta y suficiente esta redacción?

2. **Google Meet: ¿encargado del tratamiento o responsable independiente?** Hermes no le envía datos del cliente para crear la sala; cuando la persona entra en la reunión, Google trata sus datos según sus propias condiciones. Hoy Google está **fuera** de la lista de encargados, con un texto que no dice qué papel tiene: «Google (Google Meet) nos proporciona la sala de la videollamada. Hermes no le envía tus datos para crearla; al unirte a la reunión, Google trata tus datos de conexión según su propia política de privacidad.» **Pregunta:** ¿qué papel tiene Google y debe ir en la lista de encargados?

3. **Plazo de conservación de la ficha en el programa de gestión comercial.** No hay un plazo concreto. Texto provisional, con un criterio en vez de un plazo: «mientras haya interés comercial por ambas partes; puedes pedirnos que la borremos en cualquier momento». **Pregunta:** ¿basta este criterio o hace falta un plazo (por ejemplo, desde el último contacto)?

4. **Lista de «no escribir»** (quien pide que no le escribamos más o a quien bloqueamos: guardamos solo su número). Texto provisional: base legal, «nuestro interés legítimo en respetar tu decisión y no volver a escribirte (artículo 6.1.f del RGPD)»; conservación, «solo tu número de teléfono, y solo mientras sea necesario para respetar esa decisión». **Pregunta:** ¿son correctos la base legal y el criterio de conservación? ¿Hace falta un plazo? ¿Sirve igual cuando somos nosotros quienes bloqueamos?

5. **Versión en inglés: cláusula de prevalencia.** Al final de `/en/privacy` se ha añadido: «In case of any discrepancy, the Spanish version shall prevail.» **Pregunta:** ¿es correcta y suficiente para una política de privacidad?

---

# Pendiente de la web nueva (diciembre de 2026)

Interno, no se publica.

1. **Chat de la web y política de privacidad.** Antes de encender la IA del chat (`CHAT_AGENT_URL` o `ANTHROPIC_API_KEY`), añadir el chat como canal en `docs/legal/privacidad.md` y `privacy-en.md` (qué datos, para qué, cuánto se guardan: hoy nada en el servidor) y actualizar las fechas en `src/lib/empresa.ts`. **Pregunta a la asesoría:** ¿basta con añadirlo al apartado de Hermes o necesita apartado propio?
2. **Agente de llamadas:** nombres, versiones y precios. Cuando existan, añadirlos como los planes de Hermes (`src/content/`) y en la página `/agente-de-llamadas`.
3. **Caso real para SEO:** cuando haya un cliente con permiso y capturas de Search Console, añadirlo en `/posicionamiento-seo` (el de San Antón se quitó: ya no es cliente).
4. **Agente de IA de redes (149 €/mes) y extra de Instagram de Hermes (25 €/mes):** confirmar si son el mismo servicio. Si se unifica el precio, cambiarlo en `src/content/redes.ts` y `src/content/hermes.ts`.
5. **Instagram de Scila:** enlazarlo desde redes sociales cuando publique con regularidad.
6. **Imágenes para compartir** (`public/og/*.jpg`): son las de la web anterior. Rehacerlas con el estilo nuevo cuando se pueda.
7. **Lighthouse en móvil** en el dominio de pruebas antes de publicar, y corregir lo que baje de 90.
8. **IA de la demo de fichajes y nóminas (`/api/rrhh`) y política de privacidad.** Usa la misma `ANTHROPIC_API_KEY` que el chat: en cuanto la clave está puesta, lo que escribe el visitante en el asistente, en el móvil y en las reglas del cuadrante va a nuestro servidor y a Anthropic (no se guarda). Añadirlo como canal junto con el chat (punto 1). Ver `docs/rrhh-ia.md`.
