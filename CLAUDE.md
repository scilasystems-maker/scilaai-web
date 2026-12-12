# Web de Scila AI — scilaai.com

Web de **Scila AI** (la marca se escribe así, con espacio; «ScilaAI», junto, solo como nombre comercial en los textos legales). Es una agencia de Lorca (Murcia) que crea agentes de inteligencia artificial para negocios: un agente de WhatsApp, uno de llamadas (cada uno con 2 o 3 versiones) y agentes a medida.

Es **una única página** más las tres páginas legales, la demo del edificio de agentes (`/edificio-de-agentes`, ver más abajo), la demo de fichajes, cuadrantes y nóminas (`/fichaje-y-nominas`), la demo del restaurante inteligente (`/ia-para-restaurantes`, ver más abajo), la demo para estudios de cocinas (`/cocinas`, ver más abajo), dos páginas de servicio para el SEO (`/optimizacion-de-procesos-con-ia` y `/ia-para-concesionarios`) la página de Hermes, el agente de WhatsApp (`/agente-whatsapp-ia`), la de posicionamiento SEO (`/posicionamiento-seo`), la de gestión de redes sociales (`/gestion-de-redes-sociales`) y la de páginas web 3D (`/paginas-web-3d`), ver más abajo. Su objetivo: que el dueño de un negocio vea a Scila trabajando en un negocio como el suyo y nos pida uno. **Se enseña al agente trabajando, nunca se describe sin más.**

Rehecha desde cero en noviembre de 2026: no se toma nada de la web anterior salvo la familia de colores violeta, la infraestructura (despliegue, formulario por SMTP, cabeceras de seguridad) y los datos legales. El diseño aprobado está en `docs/DESIGN.md` y el contexto de producto en `docs/PRODUCT.md`.

---

## Stack

- **Next.js 16** (App Router, `cacheComponents`) + **TypeScript** en modo estricto. Esta versión cambia cosas respecto a lo que se suele saber: antes de escribir código, leer la guía de `node_modules/next/dist/docs/` (ver `AGENTS.md`).
- **CSS propio sin Tailwind**, en `src/app/globals.css`: los tokens son variables CSS y el modo oscuro las cambia (ver *Identidad*).
- **El motor de Scila** (`src/components/scila/motor.js`): JavaScript sin tipos, a propósito. Es el código del prototipo aprobado: la línea en canvas, la demostración (noche, escala y mañana), las escenas de ejemplo, «Así trabajamos», el tema y el formulario. Trabaja sobre el HTML que llega del servidor (`src/app/page.tsx`) y lo arranca `Motor.tsx` una sola vez por documento. Si se toca, mantener los `id` y clases que usa.
- **GSAP** desde npm (lo importa el motor) y **three.js 0.128.0** desde npm (solo la cabecera 3D). Nada de librerías ni fuentes desde CDN.
- **Fuentes:** Familjen Grotesk (titulares), Onest (texto) y Azeret Mono (horas, precios y cifras), variables, en `src/app/fuentes/` (de Fontsource, licencia OFL) con `next/font/local`. Servidas desde nuestro dominio (RGPD). Las imágenes para redes usan `src/lib/marca/familjen-grotesk-500.woff` (next/og no admite woff2 ni fuentes variables).
- **Zod** para validar todo lo que entra en las rutas de API (y, en la fase 2, lo que devuelva la IA).
- **nodemailer** para el formulario; **marked** para los textos legales.

### Despliegue (sin cambios respecto a la web anterior)

- VPS de Hostinger con EasyPanel. `output: "standalone"`, Dockerfile multi-etapa con Node. No usar Vercel. Guía: `docs/despliegue.md`.
- Publicar = subir a `main` y pulsar **Deploy** en EasyPanel (o despliegue automático si está activado). **Nunca subir a `main` sin permiso expreso**: es lo que ve el público.
- Publicada en `https://scilaai.com`, sin www. El mismo contenedor sirve el dominio de pruebas `scilaai-web-web.hrt9si.easypanel.host` (también sale de `main`, no es una vista previa aparte). Toda URL absoluta sale de `URL_SITIO` (`src/lib/sitio.ts`). `www` hace 301 a `scilaai.com` (`next.config.ts`); cualquier otro host lleva `noindex` y `robots.txt` con `Disallow: /` (`robots.ts`, que tiene que salir como `ƒ` en `npm run build`).
- El dominio (DNS) y el correo siguen en IONOS: el formulario envía por `smtp.ionos.es`. Al migrar a Hostinger: `SMTP_HOST` pasa a `smtp.hostinger.com` (EasyPanel, `.env.example`, `docs/despliegue.md`) y en la política de privacidad Hostinger sustituye a IONOS como proveedor de correo.
- `next.config.ts` define una Content-Security-Policy: cualquier servicio externo nuevo hay que añadirlo ahí o el navegador lo bloqueará. Hoy todo es `'self'`.

## Entorno de desarrollo

- Windows + VS Code + PowerShell. **Nunca usar PowerShell para sustituciones masivas de texto**: riesgo de corromper el UTF-8. Usar las herramientas de edición de Claude Code.
- Todos los archivos en UTF-8. Los textos visibles van en español de España, con tildes, y tuteando al visitante.

---

## Identidad (resumen; el detalle está en `docs/DESIGN.md`)

- **Idea:** Scila es una línea violeta continua (canvas fijo) que recorre la web: en la portada resuelve los avisos pendientes, en «Así trabajamos» rodea la escena activa, en la sección de Scila es su voz, en la noche de la demostración recorre cada pantalla, en «la mesa» rodea cada herramienta y en el contacto vuelve a ser voz.
- **Día y noche:** la web es de día (papel `#F4F2FA`, tinta `#17142E`). La demostración cae a noche (`#0B0C1F`) y amanece. «Así trabajamos» y el contacto van sobre noche; «Sí / No», sobre el violeta de relleno `#6A55F5`.
- **Modo oscuro:** botón en la cabecera (se recuerda en `localStorage`, clave `scila-tema`) o preferencia del sistema. El script en línea del `<head>` (`layout.tsx`) pone `data-theme` antes de pintar. La demostración anima los tokens con `toTheme()` y, al cerrarse, vuelve al tema elegido.
- **Logo** (llegó el 11-11-2026, sin fondo): `src/lib/marca/logo.png` (600 px de alto) para el favicon, el icono de móvil y las imágenes para redes (`icono.tsx`, `imagenes.tsx`), y `public/marca/logo.png` (160 px) para la cabecera y el pie (`.brand-mark`). En color sobre fondos claros; sobre noche, violeta o en modo oscuro se pinta en un solo tono (`#EEEBFA`, blanco sobre violeta) usando el PNG como máscara, porque su degradado oscuro no se ve ahí. Favicon: `app/favicon.ico` y `app/icon.tsx`, sin fondo; icono de móvil (`apple-icon.tsx`) sobre blanco. La línea violeta sigue siendo el avatar de Scila, el agente.
- **Materiales:** móviles oscuros, paneles de papel, notas lavanda (`#ECE6FF`), sellos violetas (RESERVADO, FICHA HECHA…) y filas con estado.
- **Prohibido inventar pruebas sociales o cifras reales:** sin testimonios, clientes ni logos. Todo dato de ejemplo se marca como tal («Ejemplo con datos inventados», «Ejemplo»).
- Respetar siempre `prefers-reduced-motion` (el motor ya lo hace: estados finales sin animación).
- Verificar a **1440 px** y **390 px**, en claro y en oscuro.

---

## Estructura de la página (`src/app/page.tsx`)

1. **Portada** (`#portada`): desde el 7-12-2026, la **cabecera 3D** entregada por la empresa (`src/components/portada/`): una tienda en 3D a lo largo de una noche (560 vh, escena fijada) con «Tú cierras. Scila sigue.» (`#t-cover`), «Bajas la persiana», «Scila sigue» y «Buenos días», las cinco tarjetas de mensajes y el resumen de la mañana. `Cabecera3D.tsx` es su HTML pasado a JSX; `cabecera3d.js` tiene `scilaHero3D` copiada sin cambios y carga three.js con `import()` solo en el navegador. Usa **three@0.128.0 exacto** (con versiones nuevas cambian luces y colores). Sus estilos (todos `h3d-…`) están al final de `globals.css`, copiados tal cual. Pone en `<body>` `h3d-in` (mientras está bajo el menú: menú sin fondo) y `h3d-night` (escena de noche: menú en claro). La línea violeta no se dibuja sobre ella. Sobre el titular lleva una línea pequeña (`.h3d-kicker`, 9-12-2026, por SEO local): «Agentes de IA desde Lorca (Murcia) para negocios de cualquier país». Dice dónde estamos sin dar a entender que solo trabajamos ahí: la empresa trabaja en remoto con toda España y con otros países.
2. **Así trabajamos** (`#metodo`): sección fijada (440 vh) con Detectamos, Diseñamos, Automatizamos y Acompañamos; cada paso tiene su escena (la semana contada: días que se leen y cuatro filas con su ejemplo, barra y cifra; la ficha con etiquetas y «Así contestará»; la red de herramientas con trabajos que viajan y estados que cambian; la prueba del dueño y el chat de ajustes). En móvil, apilada.
3. **Scila Intelligence** (`#scila`): la demostración. Conversación (negocio, nombre, trabajo) y, a pantalla completa, la noche, la escala y la mañana con «Quiero mi Scila» (rellena el formulario), «Seguir viendo la web» y salir con × o Escape. Seis trabajos preparados y texto libre con IA (ver *IA*).
4. **La mesa** (`#agentes`): la mesa vista desde arriba y tres capítulos con su escena: agente de WhatsApp (los tres planes de Hermes), de llamadas y a medida. El de llamadas no tiene precios todavía: desde el 10-12-2026 lleva «Se presupuesta según tu negocio y las llamadas que recibes.» y los botones «Verlo con mi negocio» y «Pedir presupuesto» (al contacto). Las escenas usan el negocio del visitante si ya habló con Scila. Al final, **«Demos para tocar»** (`src/components/portada/Demos.tsx`): una tarjeta por cada demo con página propia (edificio, fichajes, restaurante y cocinas), con su captura (840 × 525, `.webp`, en `src/components/portada/demos/`) marcada «Datos de ejemplo». Desde el 11-12-2026 es un **carrusel 3D** (`Carrusel3D.tsx`) sobre un escenario de noche con brillo violeta: la demo activa al frente y las vecinas giradas hacia atrás; al llegar, las cartas entran en abanico desde el fondo; gira sola cada 4,2 s hasta que el visitante lo toca (flechas, puntos, arrastrar, teclado ← →, o clic en una carta lateral, que la trae al frente) y se para con el ratón encima o fuera de pantalla; la carta del frente se inclina con el ratón. Con «reducir movimiento», ni gira sola ni se inclina ni entra en abanico. Con más demos el escenario no crece. **Para añadir una demo:** una entrada en `DEMOS` y su captura. Debajo, **«Más servicios»** (`src/components/portada/Servicios.tsx`): tarjetas bajas (ilustración al lado del texto, marcada «Ilustración de ejemplo») de posicionamiento SEO y redes sociales, con su precio «Desde 79 € al mes + IVA» (el SEO, además, «sin permanencia»; redes tiene permanencia de 3 meses y no lo dice). Mismo sistema de fila: dos a la vista en ordenador y flechas si hay más; en el móvil se desliza. **Para añadir un servicio:** una entrada en `SERVICIOS` y su captura (600 × 500, `.webp`, en `src/components/portada/servicios/`). Si cambia un precio en su página, cambiarlo aquí.
5. **Sí / No** (`#limites`), **Preguntas** (`#preguntas`) y **Contacto** (`#contacto`) con teléfono, WhatsApp, correo y formulario; el pie va dentro del contacto.

Lo que falta por cerrar está en *Pendiente*, al final.

---

## Demo del edificio de agentes (`/edificio-de-agentes`, desde el 8-12-2026)

- Producto «edificio de agentes»: cada planta es un agente; el visitante elige sector y nombre, ve el edificio en 3D (o pixel), aprueba borradores en el móvil o en el panel (SaaS) y puede «Ver en grande». Todo simulado.
- Es una **página HTML independiente** en `public/edificio-de-agentes/index.html`, con su CSS y su JavaScript en línea: no usa `globals.css`, React ni el motor (sus clases chocarían con las de la web). `next.config.ts` la sirve en `/edificio-de-agentes` con un *rewrite* y está en `sitemap.ts`.
- **Todo desde nuestro dominio:** `three.min.js` copiado de `node_modules/three/build` (0.128.0, el mismo que la cabecera 3D; eslint lo ignora), Familjen Grotesk y Onest copiadas de `src/app/fuentes`, Silkscreen de Fontsource (OFL) en `fuentes/` y el logo de `public/marca/logo.png`. Si cambia una fuente o three, volver a copiarlas. Las rutas son absolutas (`/edificio-de-agentes/…`), porque la dirección no lleva barra final.
- **No guarda nada en el navegador** (sus preferencias viven en memoria): la política de cookies dice que solo se guarda el tema.
- Va siempre de noche, con su propio día/noche del edificio; no usa el modo oscuro de la web. Los datos de ejemplo están marcados («Modo demo: no se envía nada de verdad», «Datos de ejemplo» y el pie).
- Imagen para compartir: `og.jpg` (1200×630, captura del edificio sobre el papel de la web). Si el edificio cambia mucho, rehacerla.

---

## Demo de fichajes, cuadrantes y nóminas (`/fichaje-y-nominas`, desde el 11-12-2026)

- Demo del producto de control horario con IA: la jornada de hoy comparada con el cuadrante, el registro de jornada, el cuadrante que monta la IA (con su coste y reglas en lenguaje normal), ausencias y festivos, pre-nómina para la asesoría con firma de recibí, asistente, calculadora de ahorro, demo guiada y el móvil de una empleada que ficha por WhatsApp. Todo simulado y marcado como ejemplo.
- **Suite completa de RRHH (12-12-2026, para igualar lo que ofrece Sesame HR):** menú agrupado (Tiempo, Dinero, Inteligencia, Personas, Empresa) con Solicitudes (vacaciones, cambios de turno, correcciones, gastos y adelantos, revisados por la IA y con circuito de aprobación encargado → dirección), Gastos (ticket por WhatsApp leído por la IA), Agentes (reglas que actúan solas, con permiso y registro; se crean con palabras), Informes (Excel, documento y presentación, y un panel a elegir), Normas y convenio (el asistente y el WhatsApp contestan con ellas; cada norma se asigna a un puesto o centro), Equipo (expediente, documentos para firmar, altas y bajas, importar la plantilla desde Excel en el navegador), Selección, Evaluaciones, Comunicados, Canal de denuncias, Conexiones y Ajustes (roles y permisos, margen al fichar, horas extra pagadas o compensadas, quién aprueba cada cosa, métodos de fichaje y acceso a la IA). Selector «Ver la demo como»: dirección, encargado (solo su equipo, sin dinero) o empleada (portal propio); el asistente respeta esos permisos. Los mínimos legales de las normas (permisos del art. 37 ET, 80 h extra, registro 4 años, canal de denuncias desde 50 trabajadores con acuse en 7 días y respuesta en 3 meses) se comprobaron el 12-12-2026; lo demás son normas de ejemplo. La IA no usa datos de salud para evaluar ni lee el canal de denuncias. Demo guiada de 15 pasos.
- Mismo sistema que el edificio: **HTML independiente** en `public/fichaje-y-nominas/index.html`, con su CSS y su JavaScript en línea (sin `globals.css`, React ni el motor), servido con un *rewrite* en `next.config.ts` y en `sitemap.ts`.
- Nace de una demo hecha como artefacto de Claude. La versión de la web cambia: fuentes **Inter y Sora** de Fontsource (OFL) en `fuentes/` (no las de la web: la demo es una aplicación con su propio aspecto), el logo de `public/marca/logo.png`, metadatos, contacto y pie, textos para el dueño del negocio y **la calculadora sin precio** (no hay precio publicado de este servicio: lleva «Pídenos precio para tu empresa»). Rutas absolutas.
- **No guarda nada en el navegador:** un sustituto en memoria de `localStorage`. El tipo de negocio y el nombre que elige el visitante viajan en la dirección (`?negocio=hos&empresa=…`; tipos: dis, hos, com, res, lim, gym, vig, cus) y cambiar de tipo recarga la página.
- El asistente responde con respuestas preparadas: en la web no hay IA en el servidor para esta demo (la del artefacto usa la de Claude). Las descargas (registro de jornada y pre-nómina) son CSV generados en el navegador.
- Festivos: nacionales, de la Región de Murcia y locales de Lorca de 2026 (BORM). Cuando se publiquen los locales de 2027, añadirlos en `FESTL`.
- Imagen para compartir: `og.jpg` (1200×630, captura del panel de Hoy).

---

## Demo del restaurante inteligente (`/ia-para-restaurantes`, desde el 11-12-2026)

- **Dirección:** `/ia-para-restaurantes` (publicada el 11-12-2026; la eligió la empresa, por el SEO, como `/ia-para-concesionarios`). `/restaurante-inteligente`, su primer nombre, redirige aquí (308). Enlazada desde el pie de la portada (`.foot-more`, «IA para restaurantes»).
- Producto para restaurantes (inspirado en un anuncio de TikTok): el móvil del cliente (QR de la mesa, carta con fotos y alérgenos, asistente que recomienda platos, pedido, «Llamar», pago con propina y puntos, reseña en Google) conectado en la misma pantalla con **Cocina** (tickets por pases —entrantes, principales, postres— y **cada plato por separado**: «Listo» por plato o «Pase listo», y sala marca «Servido» solo lo que ha llevado; las bebidas van directas a sala; el cliente ve en el móvil el estado de cada plato), **Sala** (plano de 8 mesas y avisos) y **Gestión** (cifras del día, aviso de subida del proveedor con precios propuestos que mantienen el margen y interruptores de platos agotados). «Demo guiada» de 16 pasos (flechas del teclado). Restaurante ficticio: Taberna El Candil, mesa 7.
- **Plan de 3 visitas («servilleta roja» digital, 11-12-2026, de un vídeo de YouTube):** la carta pregunta «¿Es tu primera vez?»; si dice que sí, la mesa sale con servilleta roja en Sala y el encargado recibe el aviso para saludar. Al pagar se lleva un vale para la 2ª visita (con recordatorio por WhatsApp si lo acepta); al volver («Volver otro día»), la app lo reconoce, le enseña su regalo y lo descuenta, y la mesa sale en ámbar (2ª), verde (3ª) o con estrella (cliente fijo, doble de puntos). En Gestión: el embudo del mes (datos de ejemplo), los regalos de la 2ª y la 3ª visita y los interruptores del aviso y del WhatsApp. Las cifras del vídeo (58 %, 72 %…) no se publican: no están comprobadas.
- Mismo sistema que el edificio: **HTML independiente** en `public/ia-para-restaurantes/index.html` (CSS y JavaScript en línea, sin `globals.css`, React ni el motor), *rewrite* en `next.config.ts` y en `sitemap.ts`. Familjen Grotesk y Onest copiadas de `src/app/fuentes` en `fuentes/`; logo de `public/marca/logo.png`; las fotos de los platos son SVG dibujados en el propio archivo; la carta lo avisa («Dibujos de ejemplo: en tu carta saldrán fotos reales de tus platos», 11-12-2026), y también la demo guiada y el contacto. Rutas absolutas. Siempre de noche.
- Arriba, junto al titular, un bloque con un QR dice que **el cliente no descarga nada**: escanea el QR de su mesa y la carta se abre en el navegador (lo pidió la empresa el 11-12-2026). Es un **QR de verdad** (SVG en el archivo, `QRSVG`) que apunta a `https://scilaai.com/ia-para-restaurantes#mesa`: con `#mesa` la página enseña solo el móvil del cliente (`body.solo`), sin cocina ni gestión. Lo que se pide desde el móvil no llega al ordenador (no hay servidor). Si cambia la dirección, rehacer el QR.
- **Mejoras del 11-12-2026:**
  - **«Pruébala con tu restaurante»:** nombre y tipo de local (bar de tapas, pizzería, hamburguesería, cafetería), cada uno con su carta, sus dibujos y su aviso de proveedor (`TYPES`, `useType`, `setBiz`). El nombre que escribe el visitante se escapa siempre (`nm`, `sh`, `ini`).
  - **Inglés:** botón «EN» en el móvil; carta, asistente y cuenta pasan a inglés (diccionario `TX`, `t()`), y cocina lo ve en español («cliente en inglés»).
  - **Alergias:** el cliente se las dice al asistente; la carta avisa en los platos que las llevan y el ticket de cocina sale con la franja «Alergia: …» y «lleva …» en cada plato. El aviso al camarero se mantiene.
  - **Sugerencias:** al pedir un plato, el móvil propone la bebida que mejor le va; antes de pagar, un postre. Gestión cuenta las aceptadas y lo que suman (datos de ejemplo).
  - **Dividir la cuenta:** a partes iguales o cada uno lo suyo, con pagos parciales.
  - **«Tu asistente» (Gestión):** el dueño elige plato estrella, qué recomendar hoy, bebida de la casa y con qué va, postre que ofrece, un plato que no recomiende nunca, el tono (de tú o de usted) y si sugiere bebida y postre. El asistente lo aplica al momento y nunca recomienda lo agotado.
  - **Resumen diario por WhatsApp** para el dueño (ejemplo) en Gestión.
- **Sin IA en el servidor:** el asistente contesta con respuestas preparadas a partir de la carta (función `local`), como la fase 1 de la portada. Si se activa `/api/scila`, se podría conectar aquí.
- **No guarda nada en el navegador:** todo vive en memoria y al recargar empieza de cero.
- Todo es de ejemplo y va marcado («Modo demo: no se envía nada de verdad», «Ejemplo con datos inventados», «datos de ejemplo» en Gestión y el pie). Pago y reseña simulados.
- Imagen para compartir: `og.jpg` (1200×630). Si la demo cambia mucho, rehacerla.

---

## Demo para estudios de cocinas (`/cocinas`, desde el 11-12-2026)

- **Dirección:** `/cocinas` (la eligió la empresa). Enlazada desde «Demos para tocar» y desde el pie de la portada («IA para cocinas»). Nace de la propuesta para Cam Mobel (tienda de cocinas de Lorca que usa Winner) y de una demo hecha como artefacto de Claude; la fuente vive fuera del repositorio (módulos `core`, `g3d`, `draw`, `pdf`, `ui`, `imp`, `ven`, `dis`, `pro` y `tour`, unidos en un solo HTML).
- Producto «Scila Cocinas», el programa de un estudio ficticio (Cocinas Almendro): el agente diseña tres propuestas con las reglas del estudio; plano acotado, alzados e instalaciones (PDF y DXF), 3D, imágenes con luz real calculadas en el navegador (path tracing), vista 360°, vídeo y presupuesto con tres niveles. Además: **Bandeja** (el agente atiende por WhatsApp, lee un croquis, propone con precio y da cita), **Embudo de ventas** con seguimientos, **Panel**, **«Diseña tu cocina»** para la web del estudio (`#disena`), la **vista del cliente** (`#cliente`: elige nivel, firma con el dedo y paga la señal), órdenes escritas al agente, ajuste de módulos a mano, acabados sacados de una foto, medidas de un croquis o de un escaneo, revisión y pedido por proveedor, despiece con etiquetas e importación de DXF y tarifas. «Demo guiada» de 12 pasos.
- **Simulado y marcado:** WhatsApp, pago de la señal (no pide tarjeta), firma sin validez legal, escaneo y lectura de cotas (solo con los archivos de ejemplo) y envíos a proveedores. Todo va con «Modo demo: no se envía nada de verdad», «Datos de ejemplo» y el pie. Las cifras del Panel son de ejemplo y lo dice.
- Mismo sistema que el edificio: **HTML independiente** en `public/cocinas/index.html` (CSS y JavaScript en línea, sin `globals.css`, React ni el motor), *rewrite* en `next.config.ts` y en `sitemap.ts`. Three.js r181 y el path tracer van dentro del archivo (1,4 MB; sin CDN ni `eval`, compatible con la CSP). Familjen Grotesk y Onest copiadas de `src/app/fuentes` en `fuentes/`; logo de `public/marca/logo.png`. Rutas absolutas.
- El **QR** (SVG en el archivo, `QRSVG`) apunta a `https://scilaai.com/cocinas#cliente`. Si cambia la dirección, rehacer el QR.
- **No guarda nada en el navegador:** todo vive en memoria. Las descargas (PDF, DXF dentro de .zip, CSV, imágenes y vídeo) se generan en el navegador.
- Imagen para compartir: `og.jpg` (1200×630); captura de la tarjeta: `src/components/portada/demos/cocinas.webp`.

---

## Páginas de servicio (desde el 9-12-2026)

- **`/optimizacion-de-procesos-con-ia`** y **`/ia-para-concesionarios`**: recuperan dos direcciones antiguas que Google seguía enseñando en sus resultados y daban 404. Textos, title y meta del plan SEO (Claude Doc «Plan SEO de scilaai.com», pestañas de cada página).
- Mismo sistema que el edificio: **HTML independiente** en `public/<ruta>/index.html`, con su CSS en línea (sin `globals.css`, React ni el motor), servido con un *rewrite* en `next.config.ts` y en `sitemap.ts`. Siempre de noche, como el edificio.
- Todo desde nuestro dominio: Familjen Grotesk y Onest copiadas de `src/app/fuentes` en `fuentes/`, el logo de `public/marca/logo.png`, las capturas de ejemplo en `.webp` y `og.jpg` (1200×630, captura de la cabecera de cada página). Rutas absolutas.
- Llevan datos estructurados (Service, BreadcrumbList y FAQPage solo con las preguntas visibles) y no guardan nada en el navegador.
- **Faltan datos de la empresa** y por eso no salen: precio, plazos, dónde se guardan los datos, programas ya conectados, un caso real y el permiso de Huertas Motor para nombrarlos. No inventarlos; al tenerlos, añadirlos en la página y, si es una pregunta frecuente, también en su FAQPage.
- Las capturas y conversaciones son de ejemplo y van marcadas («Ejemplo con datos inventados»).
- Se enlazan desde el pie de la portada (`.foot-more`, con IA para restaurantes, el edificio y la ficha de Google Maps).

## Página de Hermes (`/agente-whatsapp-ia`, desde el 10-12-2026)

- Hermes es el agente de WhatsApp. Página con la conversación animada (un audio que acaba en cita, con la nota de la mañana para el dueño), qué hace (con el plan de cada cosa), «Con tu mismo número», los tres planes con selector al mes / al año, la calculadora del mes (cuota + mensajes de más a 5 céntimos + Meta a 0,0166 € por respuesta a partir de 1.000), cómo empezar, «Sin letra pequeña» y preguntas frecuentes (también en FAQPage).
- Mismo sistema que las páginas de servicio (HTML independiente en `public/agente-whatsapp-ia/`, rewrite y sitemap). `/hermes` redirige aquí (308, en `next.config.ts`) para compartirla.
- **Todo sale del PDF «Hermes, agente de WhatsApp: planes y precios (nueva versión)» (10-12-2026; sustituye al del 9-12-2026).** Si cambia un precio o una condición, cambiarlo aquí (planes, calculadora, «Qué hace», condiciones y preguntas frecuentes, también en su FAQPage y en las ofertas del JSON-LD), en el bloque de WhatsApp de la portada y en la pregunta «¿Cuánto cuesta?». **Nunca publicar «Hermes frente a Meta Business Agent (solo para el equipo)» ni «Lo que ganamos (solo para el equipo)»**, ni los costes internos de la IA ni la lista «Pendiente» del PDF.
- La conversación y la nota son de ejemplo y van marcadas. «Hermes ya contesta el WhatsApp de Scila AI» es cierto: el 641 42 97 38 lo atiende Hermes.
- Enlazada desde el bloque del agente de WhatsApp de la portada y desde el pie. Ese bloque (10-12-2026) enseña los tres planes, solo la nota «Precios sin IVA.» (las demás condiciones están en esta página) y una fila de botones (`.ver-acts`): «Pruébalo en WhatsApp» (abre un chat con Hermes al número de `EMPRESA.telefono`), «Más información» (lleva aquí) y «Verlo con mi negocio» (la demostración).

## Página de posicionamiento SEO (`/posicionamiento-seo`, desde el 11-12-2026)

- Vende los cuatro planes SEO: portada con una búsqueda local animada (ilustración marcada), «Qué es el SEO», selector «¿Qué plan es para ti?», los planes (en el móvil, carrusel con pestañas y listas plegables), calculadora «¿Cuántos clientes necesitas para pagarlo?», caso real, comparativa, pack SEO + Hermes, GEO, cómo empezamos, «Sin letra pequeña», diccionario (las palabras de los planes se explican en una ventanita) y preguntas frecuentes (también en FAQPage). Barra fija en el móvil con «Ver planes» y «Revisión gratis».
- **Planes y precios del PDF «ScilaAI · Planes de posicionamiento SEO»:** SEO Essential 79 €, SEO Local 249 €, SEO Business 449 € y SEO Advanced + GEO 699 € al mes, sin IVA. Lo que incluye cada plan está copiado tal cual del PDF (también en las ofertas del JSON-LD). En el PDF, SEO Local no lista Search Console ni los enlaces rotos (sí Essential): se ha dejado así.
- **Condiciones que dio la empresa (11-12-2026):** sin permanencia; revisión gratis de la web con los 5 fallos principales en 48 horas laborables (la llamada a la acción principal, por WhatsApp); pack SEO + Hermes con un 10 % de descuento en las cuotas de los dos al pagar 12 meses por adelantado (el 10 % lo propuso Claude; la empresa pidió «un descuento si lo pagan anual»). Para cambiarlo: `DTO=10` en el script y los textos «10 %» (oferta, letra pequeña del pack y la pregunta «¿Hay descuento si pago el año?», también en el JSON-LD). La puesta en marcha de Hermes va aparte (149 € si la montamos).
- **Caso real:** San Antón, Administración de Loterías nº 1 de Anna (`loteriasdeanna.es`), con el plan SEO Essential desde noviembre de 2026. Cuenta solo lo hecho en su web; **sin resultados hasta tener capturas reales de Search Console**: guardarlas como `caso-san-anton.png` en la carpeta y quitar `hidden` de `<figure class="evo">`. La empresa debe tener el permiso del cliente para nombrarlo.
- Mismo sistema que las páginas de servicio (HTML independiente en `public/posicionamiento-seo/`, rewrite, sitemap y enlace en `.foot-more`). Fuentes copiadas de `src/app/fuentes`; logo de `public/marca/logo.png`; `og.jpg` (1200×630) es una tarjeta con los cuatro precios. Siempre de noche. No guarda nada en el navegador.
- Cada clic en WhatsApp, teléfono o correo llama a `umami.track('scila_contacto', {canal, donde, plan})` si Umami está activo (si no, no hace nada).
- Fuente de trabajo (plantilla y script que rellena el JSON-LD, las preguntas y los enlaces de WhatsApp) fuera del repositorio: al editar, hacerlo sobre `index.html` directamente.

## Página de gestión de redes sociales (`/gestion-de-redes-sociales`, desde el 11-12-2026)

- Vende los cinco planes de redes: portada con un móvil que enseña el calendario del mes (se llena, se aprueba y se publica, con avisos e informe; ilustración marcada), «Qué hacemos» (Tú solo apruebas, IA y personas, Contenido real), selector «¿Qué plan es para ti?», **explorador de planes** (los cinco precios en fila y el detalle del elegido debajo; en el móvil, la fila se desliza), calculadora de clientes, comparativa «Los planes de un vistazo», el agente de IA de los mensajes privados (conversación de ejemplo marcada), packs, extras, «En dos semanas, tus redes en marcha», condiciones, diccionario (ventanita en las palabras de los planes) y preguntas frecuentes (también en FAQPage). Barra fija en el móvil.
- **Todo sale del PDF «ScilaAI · Planes de gestión de redes sociales» (11-12-2026):** Inicio 79 €, Esencial 149 €, Local 249 € (recomendado), Business 449 € y Premium IA 699 € al mes, sin IVA; lo que incluye cada plan, «Al empezar» e «Ideal para», copiados tal cual (también en las ofertas del JSON-LD). Extras, packs (Presencia Local: redes Local + SEO Local por 449 € en vez de 498 €; Redes + WhatsApp sin precio), forma de trabajar y condiciones, del mismo PDF. **Permanencia de 3 meses** (a diferencia de SEO y Hermes, que no tienen).
- El agente de IA de redes cuesta 149 €/mes como extra; la página de Hermes ofrece contestar los directos de Instagram por 25 €/mes más. Falta que la empresa aclare si son el mismo servicio; si se unifica el precio, revisar las dos páginas.
- **Demo «Mira cómo quedarían tus redes»** (`#prueba`, justo después de la franja): el visitante escribe nombre y ciudad y elige sector (cafetería, peluquería, taller, clínica dental, tienda de ropa, inmobiliaria) y color de marca; ve un perfil con stories, seis publicaciones con plantilla de su color y el texto de cada una con hashtags, hora programada y «Revisada por el equipo». Textos de muestra por sector en el objeto `DEMO` del script; lo que escribe el visitante va siempre como texto (`textContent`). Marcada «Ejemplo con textos de muestra». «Quiero mis redes así» abre WhatsApp con su nombre y sector.
- **SEO:** título y línea de la portada con «community manager» (lo que más se busca), más la pregunta «¿Es lo mismo que contratar un community manager?». Cada plan dice cuántas piezas lleva al mes y cuánto sale cada una (cuenta: cuota entre publicaciones, stories y publicaciones de Google).
- En el móvil, extras y condiciones enseñan las cuatro primeras filas y un botón para ver el resto.
- El pack Presencia Local también se anuncia en `/posicionamiento-seo` (bajo el pack con Hermes).
- No se enlaza el Instagram de Scila: el 11-12-2026 tenía 7 publicaciones, y la página vende 30 al mes. Enlazarlo cuando publique con regularidad.
- Sin casos reales ni testimonios (no hay): no inventarlos.
- Mismo sistema que las páginas de servicio (HTML independiente en `public/gestion-de-redes-sociales/`, rewrite, sitemap y enlace en `.foot-more`; también en el pie de `/posicionamiento-seo`). Fuentes copiadas de `src/app/fuentes`; logo de `public/marca/logo.png`; `og.jpg` (1200×630) es una tarjeta con los cinco precios. Siempre de noche. No guarda nada en el navegador. Clics de contacto a `umami.track('scila_contacto', …)` si Umami está activo.
- Fuente de trabajo fuera del repositorio: al editar, hacerlo sobre `index.html` directamente.

## Página de webs 3D (`/paginas-web-3d`, desde el 11-12-2026)

- Vende el diseño de páginas web en 3D. **La propia página es 3D:** la portada es una escena de three.js (0.128.0, copiado en la carpeta como en el edificio; eslint lo ignora) con la web de ejemplo del visitante en un ordenador y un móvil con volumen, etiquetas flotantes, brillo y partículas; se gira arrastrando y sigue al ratón. El visitante escribe su negocio y elige sector (restaurante, clínica, inmobiliaria, taller, tienda, gimnasio) y color: la web se redibuja al momento (canvas como textura; lo que escribe se pinta como texto). Si no hay WebGL o three.js no carga, se ve la misma web como maqueta HTML. La escena solo se anima mientras se ve.
- **«Así se monta tu web»** (`#monta`, 380 vh fijado): la misma web de ejemplo, en capas con CSS 3D, se arma con el scroll en cinco pasos (tu marca, pieza a pieza, movimiento y 3D, conectada, publicada) y acaba con el sello «PUBLICADA». Con «reducir movimiento», se ve armada y los pasos en lista.
- **Webs de ejemplo** (`#ejemplos`, justo después de «Así se monta»; 11-12-2026, las pidió la empresa): cuatro webs completas de **negocios inventados**, en `public/paginas-web-3d/ejemplos/<ejemplo>/index.html`: restaurante (Arrocería Azahar: los arroces en un carrusel 3D), inmobiliaria (Atrio: la casa de día, al atardecer y de noche, con sus rincones marcados), clínica dental (Nácar: los tratamientos girando alrededor de la foto y la clínica en un carrusel 3D) y tienda de bicis (Ciclos Altura: la bici con sus datos delante y el letrero detrás). **Desde el 11-12-2026 llevan fotos reales y no dibujos** (lo pidió la empresa): fotos de **Pexels** (licencia libre, uso comercial sin atribución; el pie dice «Fotos de Pexels»), recortadas y en WebP en `<ejemplo>/img/`, sin personas reconocibles y con las marcas de las bicis borradas (letras del cuadro, de las ruedas y de la biela). El efecto 3D es **CSS, sin WebGL ni three.js**: escenario con capas a distinta profundidad que sigue al ratón (o se mece solo), chips en órbita, carrusel 3D, tarjetas que se inclinan con brillo y fotos que se abren o se desplazan al bajar. Cada una con su identidad y sus fuentes (Fontsource, OFL, en `ejemplos/fuentes/`), formularios de ejemplo (no envían nada: avisan de lo que pasaría en la web de verdad), botón de WhatsApp de ejemplo y una franja fija «Web de ejemplo · … inventado» con «Quiero una así» (WhatsApp de Scila). Comparten `ejemplos/comun.js` (escenario con profundidad `[data-prof]`, órbita `[data-orbita]`, carrusel `[data-carrusel]` con flechas, puntos, arrastre, teclado y botón de parar, `[data-tilt]`, `[data-abre]`, `[data-par]`, pausa fuera de pantalla, «reducir movimiento» y el modo `?vista`, que baja la web sola dentro del marco hasta que el visitante la toca) y `ejemplos/comun.css`. Llevan `noindex` y no están en el sitemap (son negocios inventados). En la página se ven **en vivo dentro de un marco** de ordenador o de móvil, con pestañas por sector (en el móvil, el marco abre la web entera). Por eso `next.config.ts` deja enmarcar **solo** `/paginas-web-3d/ejemplos/*` y solo desde nuestro dominio (`X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`); el resto de la web sigue con `DENY`. Rewrite `/paginas-web-3d/ejemplos/:ejemplo`; cada una tiene su `og.jpg`. **Para añadir un ejemplo:** su carpeta (`index.html`, `img/` con sus fotos y `og.jpg`), una pestaña en `#ejemplos` y su entrada en `EJ` (script de la página). Las fotos tienen que ser de un banco con licencia libre (o del cliente, con su permiso), sin caras reconocibles ni marcas a la vista.
- **Sin trabajos de clientes que enseñar:** hubo una sección «Tócalas: son nuestras» con la portada, cocinas y el edificio; la empresa la quitó el 11-12-2026 porque no se ven como webs 3D y quedaba fea, y la sustituyen las webs de ejemplo. Cuando haya webs 3D de clientes (con su permiso), se podrán añadir como trabajos reales, sin mezclarlas con los ejemplos inventados.
- Después: por qué una web 3D, qué incluye, cómo trabajamos, «Súmale lo que necesites» (Hermes, SEO y redes), preguntas frecuentes (también en FAQPage) y presupuesto por WhatsApp.
- **Condiciones que dio la empresa (11-12-2026):** sin precios (cada web se presupuesta); entrega en **una semana como máximo** (la página dice «desde que tenemos lo que necesitamos de tu negocio: textos, fotos y logo»); **cuota mensual** con alojamiento, dominio y un SEO básico, sin cifra publicada. Lo que incluye la web lo propuso Claude con el visto bueno de la empresa («lo que tú veas bien»): diseño a medida, 3D y animaciones, móvil, ayuda con los textos, WhatsApp y formulario, títulos, descripciones y datos estructurados.
- **Dirección:** `/paginas-web-3d` (por el SEO: «páginas web 3D» es lo que se busca). `/webs` redirige aquí (308, en `next.config.ts`) para compartirla, como `/hermes`.
- Mismo sistema que las páginas de servicio (HTML independiente en `public/paginas-web-3d/`, rewrite, sitemap, enlace en `.foot-more` y en los pies de SEO y redes). Tarjeta en «Más servicios» (`Servicios.tsx`, captura `servicios/paginas-web-3d.webp`). Fuentes de `src/app/fuentes`, logo de `public/marca/logo.png` y `og.jpg` (captura de la portada de la página). No guarda nada en el navegador. Clics de contacto a `umami.track('scila_contacto', …)` si Umami está activo.
- Fuente de trabajo fuera del repositorio (la página y las webs de ejemplo): al editar, hacerlo sobre los `index.html` directamente.

## SEO local de la portada (9-12-2026)

- Título «Agentes de IA para empresas en Murcia y toda España — Scila AI» (`TITULO_INICIO`) y descripción con Lorca (`DESCRIPCION_INICIO`), en `src/lib/sitio.ts`. El título se centra en España (donde se puede posicionar); lo internacional va en el texto visible (línea de la cabecera, pie y la pregunta «¿Trabajáis con negocios de fuera de Murcia o de España?»).
- Datos estructurados de la portada: `ProfessionalService` con `@id` `https://scilaai.com/#empresa`, zona de servicio y `sameAs` con la ficha de Google Maps (`cid=10371347366928195483`), Facebook, Instagram y YouTube. La dirección va **sin calle**: en Google Maps somos empresa de servicios en zona y en el domicilio no se atiende al público. No poner la calle ni mostrarla en la ficha.

---

## IA de la demostración

- **Fase 1 (hoy): sin IA en el servidor.** El motor pide a `/api/scila` y, si no responde, sigue sin IA: interpreta el negocio con palabras clave y, ante un trabajo escrito a mano, enseña el preparado más parecido. Los seis trabajos preparados no gastan nada nunca.
- **Fase 2 (pendiente de autorizar): `/api/scila`** con Claude. El navegador envía solo `{ tipo: "interpretar", texto }` o `{ tipo: "disenar", negocio, contado, tarea }`; las instrucciones viven en el servidor. La clave `ANTHROPIC_API_KEY` solo en el servidor. Respuesta en texto plano por partes (el motor enseña la idea mientras llega). Límite de peticiones por IP y `max_tokens` bajo. El motor valida y limpia lo que vuelve (`normalizeSpec`) y nunca pinta HTML de la IA.
- La política de privacidad ya nombra a Anthropic como proveedor del modelo de IA (`proveedorIA` y `transferencias` en `src/lib/empresa.ts`, desde el 24-11-2026, por Hermes), así que al activar la fase 2 no hay que tocarla salvo que cambie el proveedor.

---

## Contacto (`/api/contacto`)

- Campos: nombre, negocio, teléfono o correo, qué le gustaría que hiciera Scila (opcional) y la casilla de privacidad. Si probó la demostración, se adjunta el negocio, el trabajo y su caso escrito.
- Validación con Zod en el servidor, campo trampa (`sitioWeb`), tiempo mínimo rellenando y límite por IP (`src/lib/contacto/`). Envío por SMTP a `CONTACTO_DESTINO`, con *Reply-To* si dejó un correo. Sin SMTP en desarrollo, el mensaje sale en la consola del servidor.
- **Correo:** el único es **info@scilaai.com**. **Teléfono:** 641 42 97 38 (de nuevo desde el 7-12-2026; entre el 11-11 y el 7-12-2026 fue el 722 62 56 02), en los textos legales y en el contacto para llamadas y WhatsApp. Sale de `EMPRESA.telefono`.

## Textos legales

- Viven en `docs/legal/*.md` y toman los datos de `src/lib/empresa.ts` con marcas como `{{TITULAR}}` (una marca desconocida rompe la compilación). Nunca inventar datos: preguntar.
- La inscripción en el Registro Mercantil sigue en trámite (`datosRegistrales`). Cuando llegue: tomo, folio, hoja e inscripción, y actualizar `fechaActualizacion`.
- **Política de privacidad (`/privacidad`):** desde el 24-11-2026 cubre también la atención por WhatsApp con Hermes (asistente de IA de Scila AI), los proveedores encargados del tratamiento (Meta, Anthropic, transcripción de voz, Hostinger, Supabase e IONOS), los agentes que instalamos para otras empresas (Scila AI como encargado, art. 28 RGPD) y «Cómo solicitar la eliminación de tus datos» (`#eliminar-datos`). Meta la revisa como Tech Provider de WhatsApp Business Platform: **su dirección no puede cambiar**. Su fecha va aparte (`fechaPrivacidad`); la del aviso legal y la de cookies es `fechaActualizacion`.
- **Hermes y versión en inglés (7-12-2026):** la política detalla Hermes (Claude, de Anthropic; reuniones por videollamada con Google Meet; avisos al equipo; ficha en el programa de gestión comercial; lista de «no escribir»), Speechmatics como transcriptor y los plazos de conservación. Tiene versión en inglés en **`/en/privacy`** (`docs/legal/privacy-en.md`, `src/app/en/privacy/`), enlazada con la española y con hreflang: **las dos deben decir lo mismo**; al cambiar una, cambiar la otra y las fechas `fechaPrivacidad` y `fechaPrivacidadEn` (los datos que cambian de idioma están en `empresa.ts` con sufijo `En`). La coexistencia de WhatsApp (copiar el historial del móvil) no está en la política: se añadirá cuando se active. Los puntos que dependen de la asesoría (art. 22 RGPD, papel de Google Meet —fuera de la lista de encargados, con texto neutro—, conservación de la ficha comercial, lista de «no escribir» y la cláusula «the Spanish version shall prevail» de la versión en inglés) llevan **textos provisionales prudentes**; las preguntas están en **`PENDIENTE.md`** (interno, no se publica). **Nunca debe quedar «PENDIENTE» visible en la web.**
- Hay que actualizarlos si cambia un proveedor, si se activa la IA de la fase 2 o si se añade analítica (Umami está preparado y sin activar: paso 8 de `docs/despliegue.md`). La web no usa cookies; solo guarda en el navegador el tema elegido.

---

## Pendiente

La web nueva se publicó el 10-11-2026 con esto por hacer, en este orden salvo que la empresa diga otra cosa:

1. **IA de la demostración (fase 2):** la ruta `/api/scila` (ver *IA de la demostración*). Antes, la empresa tiene que dar el visto bueno al coste, poner `ANTHROPIC_API_KEY` en EasyPanel y aceptar que la política de privacidad nombre a Anthropic (EE. UU.). El plan y las instrucciones para la IA, ya escritas, están en `docs/ia-demostracion.md`.
2. **Nombres, precios y contenido de las versiones del agente de llamadas:** la empresa aún no los tiene, así que en la portada se quitaron los marcadores (10-12-2026) y se presupuesta. Cuando existan, añadirlos como las filas de Hermes (`.vers`). La «Versión recomendada» del final de la demostración sigue con marcador («NOMBRE · XX€/mes»). No inventarlos. Los de WhatsApp ya están (11-12-2026, del PDF «Hermes, agente de WhatsApp: planes y precios (nueva versión)»): Hermes Go 59 € («Tu agenda en WhatsApp», ya con citas), Pro 99 € («Agenda llena, sin plantones») y Max 169 € («Vende mientras trabajas») al mes, sin IVA y sin permanencia, con 1.000, 2.000 y 4.000 mensajes; 5 céntimos por mensaje de más; pago anual sin descuento (708, 1.188 y 2.028 €); puesta en marcha gratis si la configura el negocio y 149 € si la hacemos nosotros (ya no es gratis al pagar el año); prueba de 15 días gratis si ya usa WhatsApp Business; extra de Instagram por 25 € al mes (500 respuestas); Meta cobra aparte a partir de 1.000 respuestas al mes (0,0166 € cada una).
3. **Registro Mercantil:** cuando llegue la inscripción, completar `datosRegistrales` (ver *Textos legales*).
4. **Medir Lighthouse** en `https://scilaai.com` (en móvil) y corregir lo que baje de 90.

---

## Forma de trabajar

- **Paso a paso.** Una fase cada vez; al terminarla, parar, resumir en español y esperar confirmación.
- **Explicar el porqué** de las decisiones técnicas, en español y de forma breve.
- **Verificación visual obligatoria:** capturas con Playwright a 1440 y 390 px (claro y oscuro) antes de dar algo por terminado.
- `npm run build` y `npm run lint` deben pasar sin errores antes de cerrar una fase.
- **No hacer push, no crear repos y no desplegar sin permiso expreso.** La cuenta de GitHub es `scilasystems-maker`.
- **No meter claves reales en el código.** Las variables se documentan en `.env.example`.
- **Rendimiento:** objetivo Lighthouse ≥ 90 en móvil. El canvas de la línea y las escenas se paran fuera de pantalla; si un efecto cuesta rendimiento en móvil, se simplifica.

@AGENTS.md
