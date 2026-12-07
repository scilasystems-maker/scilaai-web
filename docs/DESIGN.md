# ScilaAI · sistema visual

Web de Scila AI y su pieza central, la demostración de Scila. El marcado está en `src/app/page.tsx`, los estilos en `src/app/globals.css` y el comportamiento en `src/components/scila/motor.js`. Este documento describe lo que está construido; si cambia el código, se actualiza aquí.

## Idea
Scila es una línea violeta continua dibujada en un canvas fijo. En la portada se dibuja de izquierda a derecha a través de cinco avisos pendientes y los resuelve. En "Así trabajamos", una sección fijada sobre fondo de noche, rodea la escena activa (la semana contada: días que se leen y cuatro filas con su ejemplo, barra y cifra; la ficha con etiquetas y «Así contestará»; la red de herramientas con trabajos que viajan y estados que cambian; la prueba del dueño y el chat de ajustes), en la sección de Scila es su voz y en la noche de la demostración recorre cada pantalla. En "la mesa" rodea cada herramienta y en el contacto vuelve a ser voz. La demostración cae a noche y amanece; al cerrarse, la web vuelve al tema que haya elegido el visitante.

## Color
| Rol | Valor |
|---|---|
| Papel de día (fondo) | #F4F2FA |
| Tinta | #17142E |
| Texto secundario | #625D7A |
| Tarjeta | #FFFFFF |
| Hilo (bordes finos) | #E3DFEF |
| Violeta (Scila, la línea) | #7865FF |
| Relleno violeta (botones, campo "Sí/No", texto blanco encima) | #6A55F5 |
| Acento de texto (día / noche) | #4F3BD6 / #B3A6FF |
| Lavanda (notas, selección) | #CDBDFF · notas #ECE6FF |
| Noche (demo y contacto) | #0B0C1F · tarjeta #15163A |
| Dispositivos | #111232 |
| Aviso / correcto | #F2B66B / #5BD6A0 |

Hay dos temas. El claro es el papel de día. El oscuro usa la paleta de noche y se activa así:
- con el botón de la cabecera (se recuerda en el navegador, clave "scila-tema");
- o con la preferencia del sistema si el visitante no ha elegido.

Las variables propias de cada tema son --desk, --paper, --ph (texto de ejemplo en los campos), --bad, --edge (borde de los dispositivos en oscuro) y --con-bg, --con-card y --con-in (contacto: #0B0C1F en claro, #1A1D4A en oscuro). La demostración pasa por los temas con toTheme(); el campo violeta es igual en los dos.

## Tipografía
- Familjen Grotesk (titulares, 500; marca 600; sellos 700).
- Onest (texto, 400/500).
- Azeret Mono solo para horas, precios, cifras y rótulos de datos.
- Titulares: clamp(38px, 4.8vw, 72px), interletrado −0,03em, interlineado 1. Texto: 17–20px.

## Materiales
- **Dispositivos:** móviles oscuros con radio 38px y sombra con desplazamiento (0 30px 50px −28px).
- **Paneles:** papel blanco con radio 20px.
- **Notas:** lavanda #ECE6FF, radio 4px, ligeramente giradas.
- **Sellos:** borde de 3px, mayúsculas, giro −9°. Marcan lo hecho: RESERVADO, FICHA HECHA, ENVIADO…
- **Filas:** radio 10px; "nueva" en violeta, "aviso" en ámbar, "total" con filete.
- **Precios de versión:** lista con filetes, no tarjetas. NOMBRE / XX€ hasta que se decidan.

## Movimiento
- Curva base cubic-bezier(.23,1,.32,1). Nunca ease-in. Botones: scale(.97) al pulsar.
- La línea cambia de forma con un relevo escalonado desde el centro, de 1,15 a 1,4 s.
- La cámara de la demostración solo activa will-change mientras se mueve.
- Las escenas de ejemplo solo se animan cuando se ven. Con movimiento reducido se muestra el estado final, sin bucle.

## Orden de la página
**Desde el 7-12-2026 la portada es la cabecera 3D entregada por la empresa** (`src/components/portada/`, estilos `h3d-…` al final de `globals.css`): una tienda en 3D a lo largo de una noche, con las mismas cinco tarjetas de avisos. La línea violeta ya no se dibuja en la portada (el modo «cover» queda sin uso porque no hay `#frags`); el menú fijo sigue las clases `h3d-in` y `h3d-night` que pone la cabecera. Lo que sigue sobre la portada describe la anterior.

Portada ("Tú cierras. Scila sigue.") · Así trabajamos (recorrido fijado de 440vh: Detectamos, Diseñamos, Automatizamos y Acompañamos, cada uno con su escena; en móvil, apilado) · Scila Intelligence (demostración) · La mesa (agentes de WhatsApp, de llamadas y a medida) · Sí/No · Preguntas · Contacto.

## Modos de la línea
cover (atraviesa los avisos de la portada; la primera vez se dibuja) · mesa (rodea el elemento que se ve: la escena activa de "Así trabajamos", la mesa y cada figura de los agentes; con data-from="left" entra por la izquierda) · idle (sección de Scila) · scene (noche) · core (escala) · morning (mañana) · cidle (contacto). Fuera de esos sitios, la línea se desvanece.

## Pendiente
Logo, nombres, precios y contenido de las versiones, teléfono y WhatsApp, datos legales, servidor para el formulario y la IA (n8n o PHP en Hostinger) y fuentes alojadas en la propia web en la versión final.
