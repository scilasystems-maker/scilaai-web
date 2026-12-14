# Scila AI · sistema visual (web 2026)

Tokens en `src/app/globals.css`; componentes en `src/components`. Si cambia el código, se actualiza aquí.

## Idea

**Tú cierras. Scila sigue.** El negocio cierra y el agente trabaja de noche: la web es clara y limpia (de día), y la **noche** (índigo profundo) aparece solo donde Scila trabaja: la escena de la portada, Scila Intelligence, «Así trabajamos» y el cierre de cada página. La silueta del logo, enorme y casi transparente, vive en las bandas de noche.

Las páginas locales (`/agencia-ia-lorca`, `/agencia-ia-murcia`) abren con una cabecera de noche: la ciudad dibujada (Lorca con el cerro del castillo; Murcia con la torre de la catedral, el río y el puente; ventanas encendidas; `src/components/zonas/`), quieta, y la cabecera de la web se pone de noche mientras se ve (`CabeceraNoche`). Los anillos de «dónde trabajamos» están en `RadarZonas.tsx`.

Un solo momento de movimiento sin que el visitante lo pida: la conversación de WhatsApp de la portada (se reproduce una vez y se queda quieta). Todo lo demás se mueve solo cuando el visitante actúa (pestañas, acordeones, demos, calculadoras).

## Color

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo (`bg`) | #FFFFFF | #0C0A24 |
| Banda alterna (`surface`) | #F6F5FB | #131033 |
| Panel (`raised`) | #FFFFFF | #1A1640 |
| Tinta (`ink`) | #120F2A | #F1EFFC |
| Texto secundario (`muted`) | #5B5775 | #AAA5C9 |
| Filete (`line`) | #E7E4F0 | #2A2652 |
| Marca (`brand`) | #5A16E8 | #8F73FF |
| Marca suave (`brand-soft`) | #EFEAFE | #241D58 |
| Noche (`night`, `night-2`) | #0C0A24 · #17143A | #07061A · #141133 |
| Correcto / aviso | #0B7A55 · #9A4D07 | #4FD1A1 · #F2B66B |
| WhatsApp (solo sus botones) | #25D366 | igual |

El degradado del logo (#8A2BF0 → #5A16E8 → #1A10D6) solo está en el propio logo y en su silueta de fondo. Nunca como relleno decorativo.

Los componentes usan los nombres (`bg-bg`, `text-ink`, `bg-brand-soft`…), no hex: así el tema oscuro funciona sin variantes `dark:`. El tema se elige con el botón de la cabecera (se recuerda en `localStorage`, clave `scila-tema`, lo único que la web guarda) o sigue al sistema.

## Tipografía

**Instrument Sans** (OFL, Fontsource), variable en peso (400–700) y en anchura (75–100 %), servida desde nuestro dominio. Una sola familia: el contraste lo da el eje de anchura.

- Titulares: estrechos (`font-stretch` 78–86 %), peso 600–640, interletrado −0,035 em, interlineado ~1. Clases `.display` (portada), `.h2`, `.h3`, `.titular`.
- Texto: anchura normal, 17 px, interlineado 1,6. `.entrada` para el párrafo bajo un titular.
- Cifras (precios, horas, contadores): `tabular-nums` (clase `.num`). Números con punto de miles siempre (`src/lib/formato.ts`).
- Nada en mayúsculas espaciadas como rótulo. El `.rotulo` encima de un titular solo cuando dice algo (la categoría del producto).

## Formas

- Móviles: radio 36 px, colores del modo oscuro de WhatsApp dentro.
- Paneles y tarjetas: 20–24 px, borde fino `line`, sin sombra de plantilla (solo los móviles y los desplegables llevan sombra).
- Botones: 12 px, alto mínimo 48 px. `.boton-principal` (violeta), `.boton-secundario` (contorno), `.boton-whatsapp` (verde, solo para WhatsApp), `.boton-claro` y `.boton-contorno-noche` sobre noche.
- Notas para el dueño: lavanda #ECE6FF, ligeramente giradas («Para ti · Scila, 08:00»).
- Sellos: borde de 2,5 px, giro −9° (RESERVADO, FICHA HECHA, ENVIADO, REVISAR).
- Listas de funciones como filas con filete (`Rejilla`), no como cajas iguales.

## Reglas de contenido

- **Nunca inventar** testimonios, clientes, logos, cifras de resultados ni plazos. Todo lo inventado lleva su marca: «Ejemplo con datos inventados», «Captura con datos de ejemplo», «Ilustración de ejemplo».
- Precios y condiciones salen **solo** de `src/content/*.ts`. Las páginas, el chat y los datos estructurados leen de ahí.
- Español de España, tuteando. Sin jerga técnica.

## Comprobar antes de dar algo por terminado

1440 px y 390 px, claro y oscuro, `prefers-reduced-motion`, teclado (foco visible) y sin scroll horizontal.
