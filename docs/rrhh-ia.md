# IA de la demo de fichajes, cuadrantes y nóminas

> **Apagada (16-12-2026).** La demo es solo una demo: contesta con su propia lógica (`y_local.js` del artefacto), sin Claude. La empresa quiere la IA de verdad en la versión real, no en la demo. La ruta se queda preparada y solo se enciende con `RRHH_ACTIVA=1` en EasyPanel (además de `ANTHROPIC_API_KEY`). Aunque la web tenga la clave por el chat, la demo no la usa.

En `/fichaje-y-nominas/demo`, tres partes hablan con nuestro servidor (`/api/rrhh`) y, si no hay IA, contestan con la lógica de la página, sin que el visitante vea ningún error:

1. **Asistente del jefe** (pantalla «Asistente»): preguntas libres sobre la plantilla de ejemplo.
2. **WhatsApp de la empleada** (el móvil de la derecha): además de contestar, crea la acción que toca (corrección de fichaje, permiso, vacaciones o incidencia para RRHH) y aparece en «Solicitudes» del panel.
3. **Reglas del cuadrante** («Dile a la IA una regla nueva»): la IA solo traduce la frase a reglas en JSON. El cuadrante lo sigue montando el programa de la página. Antes de guardar, la página enseña lo que ha entendido con **[Sí, guárdala] [Corregir]**.

Los botones (fichar, elegir una opción…) no usan la IA: son exactos y gratis.

## Cómo funciona

1. Al cargar, la página pregunta `GET /api/rrhh`. Si contesta `{ "disponible": true }` (hay `ANTHROPIC_API_KEY` y queda cupo del día), usa la IA. Si no, todo va sin IA.
2. Cada pregunta va a `POST /api/rrhh` con un `modo` (`jefe`, `empleada` o `regla`), la conversación y un **resumen de los datos de ejemplo** que calcula la página (plantilla, contratos, turnos de los próximos 14 días, fichajes, vacaciones, horas extra, pre-nómina, solicitudes y normas de la empresa). Si la pregunta es de vacaciones con fechas, de horas extra con un «si…» o de horas de la semana, la página añade el cálculo (`analisis`) y la IA lo redacta.
3. El servidor añade las instrucciones (`src/lib/rrhh/instrucciones.ts`) y pregunta a Claude con una **herramienta obligatoria**: la respuesta llega siempre en JSON.
4. El servidor limpia lo que devuelve (`src/lib/rrhh/ia.ts`) y la página lo vuelve a comprobar: fechas y horas válidas, personas y turnos que existen. Si algo no cuadra, contesta la lógica sin IA. En «solo de mañanas», la página quita los turnos partidos o de tarde aunque la IA los meta.

El navegador nunca ve la clave ni las instrucciones.

### Respuestas de `POST /api/rrhh`

- `jefe`: `{ "respuesta": "…", "tema": "rrhh | fuera_de_tema" }`
- `empleada`: `{ "respuesta": "…", "tema": "…", "accion": { "tipo": "ninguna | correccion_fichaje | permiso | vacaciones | incidencia | fichar_entrada | fichar_salida | empezar_pausa | terminar_pausa", "fecha": "AAAA-MM-DD", "hasta": "…", "entrada": "HH:MM", "salida": "HH:MM", "hora": "HH:MM", "mes": "AAAA-MM", "motivo": "…", "detalle": "…" } }`
- `regla`: `{ "entendida": true, "aclaracion": "", "reglas": [{ "tipo": "no_coincidir | minimo_personas | solo_turnos | no_turnos | prefiere_turno | max_dias_seguidos | no_disponible | horas_maximas | no_dias | solo_dias | sale_antes_de | max_noches_seguidas | descanso_minimo | max_horas_turno | cerrado", "personas": [], "turnos": [], "puesto": "", "dias_semana": [], "desde": "", "hasta": "", "n": 2, "horas": null, "periodo": "semana", "hora": "", "motivo": "" }] }`

Sin IA (sin clave, sin cupo, límite del visitante o la IA no contesta a tiempo), la ruta responde `200` con `{ "sinIA": true, "motivo": "no_disponible | limite | ia" }` y la página sigue sin IA. Va con 200 a propósito, para que el navegador no lo apunte como error. Solo una petición mal formada da `400`/`413`.

## Límites y gasto (`src/lib/rrhh/limites.ts`)

- Mensajes de hasta 500 caracteres; a la IA van los 10 últimos de la conversación.
- Resumen de datos de hasta 24.000 caracteres (la página quita detalles si se pasa).
- 30 peticiones por IP cada 10 minutos y 120 al día por IP.
- La IA tiene 15 s para contestar (la página espera 17 s); si no, contesta sin IA.
- Tope de respuestas al día para toda la web (`RRHH_TOPE_DIARIO`, 300 por defecto), con un máximo de tokens por respuesta (700 el jefe, 500 la empleada y 700 las reglas): el gasto del día tiene techo. Conviene además poner un límite de gasto a la clave en la consola de Anthropic.
- Solo recursos humanos de la empresa de ejemplo: si le preguntan otra cosa, contesta que aquí solo ayuda con eso.
- Los límites viven en la memoria del servidor (un solo contenedor en EasyPanel), como los del chat y los de partes.

## Variables (EasyPanel)

- `RRHH_ACTIVA`: `1` para que la demo use Claude. Vacía (lo normal): sin IA.
- `ANTHROPIC_API_KEY`: la misma del chat. Sin ella, la demo funciona igual, sin IA.
- `RRHH_MODELO` (opcional): por defecto, el de `CHAT_MODELO` o `claude-haiku-5-5`.
- `RRHH_TOPE_DIARIO` (opcional): 300 por defecto.
- `RRHH_API_URL`: solo para pruebas (un servidor que imite la API). En producción no se pone.

## La ley (comprobado el 15-12-2026)

Las instrucciones y los textos fijos de la demo distinguen lo que está en vigor de lo que es proyecto y terminan con «confírmalo con tu asesoría»:

- En vigor: registro diario de jornada (art. 34.9 ET) en cualquier formato fiable, guardado 4 años; no tenerlo es infracción grave (art. 7.5 LISOS, 751 a 7.500 €).
- Proyecto: el real decreto del registro horario digital (digital, pausas, modificaciones autorizadas y acceso remoto de la Inspección) no está publicado en el BOE. La demo ya enseña pausas, modificaciones con quién, cuándo y por qué, y un acceso de solo lectura para la Inspección.

Si se publica el real decreto, cambiar el bloque `LEY` de `instrucciones.ts` y los textos de la demo (respuesta `aLegal2`, nota de «Fichajes», preguntas frecuentes de la demo y de `src/content/demos.ts`).

## Antes de encenderlo

- **Política de privacidad**: igual que el chat y «Pruébalo tú» de partes (ver `docs/chat-ia.md`), hay que añadir este canal: lo que escribe el visitante en la demo va a nuestro servidor y a Anthropic para contestar, no se guarda y se pierde al recargar. Está en `PENDIENTE.md`.
- La demo ya avisa, cuando hay IA, en el asistente y debajo del móvil: «Lo que escribas lo procesa nuestra IA; no pongas datos reales». También lo dice la presentación (`simulado` en `src/content/demos.ts`).

## Probarlo

Sin clave, `npm run build && npm start`: todo va sin IA. Para probar el camino con IA sin gastar, se puede levantar un servidor que imite la API y arrancar con `ANTHROPIC_API_KEY=prueba RRHH_API_URL=http://127.0.0.1:3999`.
