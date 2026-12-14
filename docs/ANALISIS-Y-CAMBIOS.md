# Análisis y cambios de la web (diciembre de 2026)

Documento interno: por qué la web es como es. No se publica.

## 1. Lo que se tomó de Blip (blip.ai/es)

Blip es una plataforma brasileña de IA conversacional para empresas grandes. De su web se tomó la **estructura**, no el aspecto:

| En Blip | En Scila |
|---|---|
| Portada con una sola idea clara y dos botones | «Tú cierras. Scila sigue.», dos botones (WhatsApp y Scila Intelligence) y tres datos (precio, sin permanencia, prueba) |
| Franja de logos de clientes | No hay clientes publicables: franja «Trabaja dentro de lo que ya usas» (WhatsApp, teléfono, agenda, correo…), que es verdad |
| Pestañas con demos animadas de producto | Pestañas WhatsApp / Llamadas / A medida, cada una con su escena |
| Industrias en pestañas con casos de éxito y cifras | Sectores en pestañas con **capturas de las demos** y enlace para tocarlas (sin cifras inventadas) |
| Bloque de seguridad y certificaciones | «Una IA que sabe hasta dónde llega» (Sí / No) y «Hermes contesta nuestro propio WhatsApp», que se puede comprobar |
| Preguntas frecuentes en acordeón | Igual, en todas las páginas, con datos estructurados FAQPage |
| Página de producto: «solo WhatsApp Business» frente a «con Blip», para quién sí y para quién no, 3 pasos, precio único con prueba de 15 días | Página de Hermes: qué hace, con tu mismo número, planes, calculadora, 3 pasos, sin letra pequeña |
| Menú con grupos (plataforma, soluciones, recursos) y pie con columnas | Menú con desplegables (Agentes de IA, Por sector, Más servicios) y pie con todas las páginas |

**Lo que se mejoró respecto a Blip:**

- Blip mezcla español y portugués en textos y direcciones, y tiene precios que no cuadran entre bloques (MXN 599 en las preguntas y R$ 299 en la tarjeta de Blip Go). Aquí cada precio sale de un único archivo (`src/content`), así que no puede pasar.
- Blip repite titulares y su página de contacto no enseña formulario. Aquí: formulario real, WhatsApp, teléfono, correo y chat.
- Blip está hecha con un constructor visual (Elementor) y GIF pesados; aquí, código propio, fuentes alojadas en el dominio y animaciones con CSS.
- Blip vende con cifras de clientes. Scila no tiene casos publicables, así que vende **enseñando al agente trabajando** (escenas, Scila Intelligence, demos) y con algo comprobable: escribir a Hermes.

## 2. Lo que fallaba en la web anterior

1. **Cada página era una web distinta.** La portada (React, de día, con su motor) y 10 páginas HTML independientes, cada una con su menú, su pie, sus estilos y su modo (casi todas de noche). No había un menú común para pasar de Hermes a SEO o a una demo.
2. **Mucha información amontonada.** SEO y redes medían unos 14.000 px de alto en ordenador, con diccionario, calculadora, comparativa, pack, GEO, condiciones y preguntas seguidos.
3. **La portada tardaba en decir qué vende.** La cabecera 3D ocupaba 560 vh de scroll y el método 440 vh antes de ver los agentes y precios.
4. **Mantenimiento difícil.** Un mismo precio vivía en varios archivos (página de Hermes, portada, preguntas, JSON-LD). El motor de la portada eran 109 KB de JavaScript sin tipos y 83 KB de CSS.
5. **Sin chat en la web** y el botón de WhatsApp solo en algunas páginas.
6. **Un caso real que ya no vale:** la página de SEO enseñaba a San Antón (Administración de Loterías nº 1 de Anna) como cliente del plan SEO Essential; dejó de ser cliente en diciembre de 2026. **Se ha quitado.**
7. Detalles: el agente de llamadas no tenía página propia; las páginas de servicio no compartían imagen para redes desde la portada; algunas cifras se escribían «1000» y otras «1.000».

## 3. Qué se ha hecho

- **Un solo sistema** (Next.js + Tailwind): mismo menú con desplegables, mismo pie, mismas piezas (cabecera de página, pasos, funciones, preguntas, cierre), claro y oscuro en todas.
- **Contenido en un solo sitio** (`src/content`): precios, planes, condiciones, preguntas. Lo usan las páginas, el JSON-LD y el chat.
- **Portada nueva**: la idea de siempre («Tú cierras. Scila sigue.») contada con la tienda en 3D de la web anterior como cabecera (ver abajo). Después: agentes, Scila Intelligence (reescrita en React: 7 negocios × 6 trabajos), sectores con las demos, método, precios, más servicios, límites, preguntas y contacto.
- **Una noche en tu negocio** (diciembre): el deslizable 3D de la web anterior vuelve como cabecera de la portada, a pantalla completa bajo el menú. La primera escena lleva el titular, la entrada, los dos botones y los datos de la portada (alineados con el borde de la web); al bajar: «Bajas la persiana» (mensajes sin contestar), «Scila sigue» (los resuelve) y «Buenos días» con el resumen. La cabecera de la web se pone de noche mientras la escena lo está; abajo, la hora, saltos a cada escena y «Saltar». Sustituye a la conversación de WhatsApp que había en la portada. En móvil la tienda se coloca sola en el hueco bajo el texto. La tienda es una maqueta cuidada: interior con estanterías, mostrador y luces que se apagan al cerrar, cristal con reflejos, persiana que baja, toldo que se recoge, rótulo con letras en relieve que se enciende de noche, acera de baldosas, calzada, farola con su cono de luz, jardineras con flores, pizarra de «Abierto» que entra al cerrar y sombras suaves. Detalles: el sol baja al atardecer, sale la luna, las estrellas titilan y cruza una estrella fugaz cuando Scila se enciende; con la persiana bajada se ve luz violeta por las rendijas que late con cada respuesta (Scila trabajando dentro); de noche pasa un coche con los faros encendidos y un gato llega andando desde detrás del edificio, se acurruca en el felpudo y al amanecer se va andando por el otro lado; por la mañana vuelve a salir el sol y hay un café humeando en la jardinera. Con «reducir movimiento» no hay coche, estrella fugaz ni vapor.
- **Demos** (diciembre): las cuatro aplicaciones de demo llevan la misma barra arriba (logo de la web sin fondo blanco, «Demo guiada», «Reiniciar» y el botón claro/oscuro), salen en claro como la web (el oscuro es su diseño original y se elige con el botón; la preferencia es la misma que en la web) y tienen los botones flotantes de WhatsApp y «Pregúntale a Scila» con el mismo chat. El edificio de agentes estrena demo guiada.
- **Carrusel en 3D** (diciembre): «Hecho para tu sector» pasa a un carrusel con la tarjeta activa de frente y las de los lados giradas; pasa solo y se para al tocarlo (flechas, nombres, arrastrar o teclado). Empieza por «Toda tu empresa» y ya no incluye concesionarios (su página sigue en el menú) ni transporte y almacén. La franja «Trabaja dentro de lo que ya usas» pasa a una cinta que se desplaza sola. La sección «Precios claros» se quita de la portada: los precios están en la página de cada servicio.
- **Scila Intelligence 2** (diciembre): ya no es un formulario con una línea de tiempo. El visitante habla con Scila (sector, nombre, trabajo) y se abre a pantalla completa: la noche (llega el mensaje, Scila piensa, contesta y lo apunta con sello), la escala (todos los avisos de la noche y contadores hasta las 07:30), y la mañana (resumen, nota de Scila, calculadora de horas con sus números y el plan que le encaja). Sin la línea central de la versión anterior.
- **Páginas más cortas sin perder datos**: los planes se ven en un explorador (uno cada vez) en lugar de cuatro o cinco columnas largas; la tabla comparativa y las condiciones se pliegan; el diccionario se sustituye por palabras subrayadas que se explican al tocarlas. SEO pasa de ~14.100 a ~9.500 px y redes de ~14.100 a ~10.800 px (con la demo de redes dentro).
- **Agente de llamadas**: página nueva con lo que ya contaba la portada (sin precios: se presupuesta).
- **Demos**: cada una tiene ahora su presentación limpia en su dirección de siempre (`/cocinas`, `/ia-para-restaurantes`…) con lo que hace, capturas y contacto, y la aplicación se abre en `/<demo>/demo` **sin tocarla**. Los QR antiguos (`#mesa`, `#cliente`, `#disena`) siguen funcionando. Página `/demos` con todas.
- **Chat de IA** en toda la web, listo para conectar tu agente o Claude, y que ya funciona sin IA. **Botón flotante de WhatsApp** a Hermes en todas las páginas.
- **Contacto**: página propia; si el visitante viene de Scila Intelligence, el formulario llega con su negocio y el trabajo que vio.
- Se mantienen: textos legales, formulario por SMTP, cabeceras de seguridad, redirecciones, `noindex` fuera del dominio y las webs de ejemplo de `/paginas-web-3d`.

### Blog (14-12-2026)

- `/blog` con la lista de artículos (filtro por temas a partir de 6 artículos) y `/blog/<artículo>` con índice, el servicio relacionado, «Sigue leyendo» y la banda final. Canal RSS en `/blog/rss.xml`; entra en el sitemap.
- Cada artículo es un Markdown en `src/content/blog/`, con su ficha validada al compilar y los precios leídos de `src/content/`. Datos estructurados `BlogPosting` y migas; imagen para compartir generada con el titular.
- «Blog» en el menú principal y en el pie. Para que el menú quepa en una línea a 1280–1440 px, los enlaces del menú tienen algo menos de relleno y no se parten.
- Primeros 4 artículos (WhatsApp, llamadas perdidas, SEO local y agente frente a chatbot), escritos por Claude para que Cristóbal los revise.
- Cada artículo con su ilustración de marca (SVG en `src/components/blog/Ilustraciones.tsx`, claro y oscuro): en la lista (el último en grande y el resto en tarjetas), arriba del artículo y en la imagen para compartir.

## 4. Decisiones que tomé yo (revisar)

- Tipografía **Instrument Sans** en lugar de Familjen Grotesk + Onest + Azeret Mono: una sola familia variable, más ligera, con titulares estrechos que dan carácter.
- La portada ya no usa la cabecera 3D de la tienda ni la línea violeta: se pueden recuperar si se quieren, pero pesaban mucho y retrasaban el mensaje.
- Etiqueta «Recomendado» en SEO Local (antes «Te recomendamos» para negocios de barrio).
- Textos de la página de llamadas: salen de la portada y de la página de procesos; los casos por sector son los que ya se contaban.

## 5. Pendiente

Ver `PENDIENTE.md`.
