# «Pruébalo tú» de la demo de partes de trabajo

En `/partes-de-trabajo/demo`, el botón **«Pruébalo tú: escribe o dicta»** deja al visitante hacer de técnico: escribe o dicta un trabajo y el parte se rellena en directo con la IA. Los casos grabados (caldera, aire, electricidad, limpieza, placas solares y, en «Otros idiomas», árabe, inglés y rumano) no usan la IA y funcionan siempre.

## Cómo funciona

1. Al cargar, la página pregunta `GET /api/partes`. Si contesta `{ "disponible": true }` (hay `ANTHROPIC_API_KEY` y queda cupo del día), enseña el botón. Si no, no sale y quedan los casos de ejemplo.
2. Cada mensaje del técnico va a `POST /api/partes` con la conversación (los últimos 14 mensajes), el parte como está y el nombre de la empresa del enlace.
3. El servidor añade las instrucciones, el catálogo con precios y la ficha de clientes de ejemplo (`src/lib/partes/datos.ts`) y pregunta a Claude con una **herramienta obligatoria** (`rellenar_parte`): la respuesta llega siempre en JSON estructurado.
4. El servidor limpia lo que devuelve la IA antes de mandarlo a la página: precios del catálogo puestos por el servidor (la IA no los decide), material fuera de catálogo con el precio del técnico (`origen: "tecnico"`, para revisar) o pendiente (`precio: null`), horas en HH:MM, registro del gas con el certificado del técnico, y nada cambia si la IA dice que el mensaje no va de partes.
5. La página pinta el parte, marca lo que ha cambiado y enseña lo que falta. Cuando el técnico confirma «¿Lo mando a firmar?», se activa la firma con el dedo.

El navegador nunca ve la clave ni las instrucciones: solo habla con nuestra ruta.

### Respuesta de `POST /api/partes`

```json
{
  "respuesta": "Apuntado…  ¿Qué equipo es?",
  "respuesta_es": "",
  "estado": "preguntando | resumen | enviar_a_firma | fuera_de_tema",
  "faltan": ["equipo", "firmante"],
  "parte": {
    "cliente": "Paco Martínez", "direccion": "Av. Juan Carlos 22, Lorca", "servicio": "…", "equipo": "",
    "entrada": "16:30", "salida": "17:45", "personas": 1, "trabajos": "…",
    "materiales": [{ "ref": "R32", "nombre": "Gas refrigerante R32", "cantidad": 0.6, "unidad": "kg", "precio": 48, "origen": "catalogo" }],
    "gas": { "tipo": "R32", "cargado_kg": 0.6, "recuperado_kg": null, "certificado": "A1 · n.º EJEMPLO-0427" },
    "fotos": 0, "observaciones": "", "proxima": "", "firmante": ""
  }
}
```

Errores: `429` (límite por visitante, con el texto que se enseña), `503` (sin clave o sin cupo del día), `502` (la IA no ha contestado a tiempo o ha fallado) y `400`/`413` (petición mal formada o mensaje largo). En `502` y `503` la página dice: «La IA en vivo no está disponible ahora mismo, prueba los casos de ejemplo».

## Límites y gasto (`src/lib/partes/limites.ts`)

- Mensajes de hasta 1.200 caracteres (cabe un audio transcrito largo); a la IA van los 14 últimos.
- 20 mensajes por IP cada 10 minutos y 80 al día por IP.
- La IA tiene 25 s para contestar; si no, se corta.
- Cada respuesta tiene un máximo de 1.100 tokens y hay un **tope de respuestas al día** para toda la web (`PARTES_TOPE_DIARIO`, 300 por defecto): el gasto del día tiene techo. Al llegar, el botón se apaga hasta el día siguiente. Además conviene poner un límite de gasto a la clave en la consola de Anthropic.
- Los límites viven en la memoria del servidor (un solo contenedor en EasyPanel), como los del chat.

## Variables (EasyPanel)

- `ANTHROPIC_API_KEY`: la misma del chat. Sin ella, no hay «Pruébalo tú».
- `PARTES_MODELO` (opcional): por defecto, el de `CHAT_MODELO` o `claude-haiku-5-5`.
- `PARTES_TOPE_DIARIO` (opcional): 300 por defecto.
- `PARTES_API_URL`: solo para pruebas (un servidor que imite la API). En producción no se pone.

## Dictado

El micrófono usa el reconocimiento de voz del navegador (Web Speech, en español). Si el navegador no lo tiene (Firefox, por ejemplo), el botón no sale. Solo `/partes-de-trabajo/demo` tiene permiso de micrófono (`next.config.ts`); el resto de la web sigue sin él. En Chrome, el audio lo procesa el servicio de voz de Google.

## Antes de encenderlo

- **Política de privacidad**: igual que el chat (ver `docs/chat-ia.md`), hay que añadir este canal: lo que escribe el visitante va a nuestro servidor y a Anthropic para rellenar el parte, no se guarda y se pierde al recargar; y el dictado lo procesa el navegador.
- La demo ya avisa debajo del móvil: «Lo que escribas lo procesa nuestra IA… No pongas datos reales de clientes».

## Probarlo

`scripts/probar-partes.mjs` manda los 7 casos de prueba a una web en marcha con la clave puesta y dice qué ha salido en cada uno:

```bash
npm run build && npm start            # con ANTHROPIC_API_KEY en .env.local
node scripts/probar-partes.mjs http://localhost:3000
```
