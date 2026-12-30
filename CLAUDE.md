# Web de Scila AI — scilaai.com (versión 2026)

Web de **Scila AI** (marca con espacio; «ScilaAI», junto, solo en los textos legales): agencia de Lorca (Murcia) que crea agentes de IA para negocios (Hermes, el agente de WhatsApp; agente de llamadas; agentes a medida) y además hace SEO, redes sociales, webs 3D y apps.

Rehecha en diciembre de 2026 sobre la web anterior: misma infraestructura (Next.js, Docker en EasyPanel, formulario por SMTP, textos legales), mismos datos y precios, mismas direcciones, pero **todas las páginas en React con un único sistema de diseño**, menú y pie comunes, chat de IA y botón de WhatsApp en toda la web. El análisis y la lista de cambios están en `docs/ANALISIS-Y-CAMBIOS.md`; el diseño, en `docs/DESIGN.md`.

## Stack

- **Next.js 16** (App Router) + **TypeScript** estricto + **Tailwind CSS 4** (tokens en `src/app/globals.css`). Antes de tocar APIs de Next, leer `node_modules/next/dist/docs/` (ver `AGENTS.md`).
- **Instrument Sans** variable (peso y anchura) en `src/app/fuentes/`, con `next/font/local`. Nada desde CDN (RGPD).
- **Zod** para todo lo que entra en las rutas de API. **nodemailer** para el formulario. **marked** para los textos legales.
- Sin librerías de animación: CSS y un poco de JavaScript. La única librería 3D es **three 0.128.0** (versión fija), solo para la cabecera de la portada, «Una noche en tu negocio» (`src/components/noche/`): la tienda a pantalla completa bajo el menú que avanza con el scroll, con el titular de la web en la primera escena. three.js se descarga aparte, sin frenar el titular; si no hay WebGL, las escenas se ven como texto normal. Mientras la escena está de noche, la cabecera de la web se pone de noche (`html.cabecera-noche`).
- **Carrusel en 3D** (`src/components/ui/Carrusel3D.tsx`): en la portada, «Hecho para tu sector» (empieza por «Toda tu empresa»). Admite tarjetas verticales (`forma="vertical"`). Pasa solo, se para al tocarlo, y sus nombres son pestañas; los textos de cada tarjeta se quedan en la página. Cada tarjeta de sector es un **vídeo corto en bucle** de 9 s con datos inventados (`src/components/ui/VideoTarjeta.tsx`; archivos en `public/videos/sectores/<demo>.mp4` y su imagen fija `.webp`): solo se descarga y suena el de la tarjeta del frente; las de los lados y quien tenga «reducir movimiento» ven la imagen fija. El carrusel pasa cada 9 s (`intervalo={9000}`) para que cada vídeo se vea entero. Las escenas son páginas HTML en `scripts/videos-sectores/escenas/` (la del edificio, en 3D con el three.js de la demo) y se graban con `python3 scripts/videos-sectores/grabar.py [demo]` (Playwright + ffmpeg); si cambia una demo, se cambia su escena y se graba otra vez.
- **Scila Intelligence** (`src/components/inicio/`): conversación (`ScilaIntelligence.tsx`) que abre una demostración a pantalla completa en cuatro partes (`NocheScila.tsx`); los textos de cada negocio y trabajo están en `escenarios.ts`. Todo con datos de ejemplo marcados como tales.

## Mapa de la web

| Ruta | Qué es | Archivo |
|---|---|---|
| `/` | Portada | `src/app/page.tsx` |
| `/agente-whatsapp-ia` | Hermes: planes, calculadora, conexión | `src/app/agente-whatsapp-ia/` |
| `/agente-de-llamadas` | Agente de llamadas (nueva, sin precios) | `src/app/agente-de-llamadas/` |
| `/optimizacion-de-procesos-con-ia` | Agentes a medida | `src/app/optimizacion-de-procesos-con-ia/` |
| `/ia-para-concesionarios` | Sector concesionarios y talleres | `src/app/ia-para-concesionarios/` |
| `/posicionamiento-seo` | Planes SEO | `src/app/posicionamiento-seo/` |
| `/gestion-de-redes-sociales` | Planes de redes | `src/app/gestion-de-redes-sociales/` |
| `/paginas-web-3d` | Webs 3D + webs de ejemplo | `src/app/paginas-web-3d/` |
| `/desarrollo-de-apps` | Apps (móvil, web instalable, a medida, con IA), sin precio; la cabecera es una app de ejemplo que se toca (`src/components/apps/MaquetaApp.tsx`) y las demos salen como apps hechas por nosotros | `src/app/desarrollo-de-apps/` |
| `/agencia-ia-lorca`, `/agencia-ia-murcia` | Páginas locales de Lorca y de la Región de Murcia (en el pie, no en el menú: `ZONAS` de `navegacion.ts`; ciudades de noche en `src/components/zonas/`) | `src/app/agencia-ia-lorca/`, `src/app/agencia-ia-murcia/` |
| `/ia-para-restaurantes`, `/cocinas`, `/fichaje-y-nominas`, `/control-de-palets`, `/partes-de-trabajo`, `/analista-de-negocio`, `/edificio-de-agentes` | Presentación de cada demo | `src/app/<demo>/` → `PresentacionDemo` |
| `/<demo>/demo` | La aplicación de la demo, **tal cual estaba** | `public/<demo>/index.html` (rewrite en `next.config.ts`) |
| `/demos` | Todas las demos | `src/app/demos/` |
| `/contacto` | Contacto y formulario | `src/app/contacto/` |
| `/blog`, `/blog/<artículo>` | Blog (lista, artículos y canal `/blog/rss.xml`) | `src/app/blog/` y los textos en `src/content/blog/*.md` |
| `/aviso-legal`, `/privacidad`, `/cookies`, `/en/privacy` | Textos legales | `docs/legal/*.md` |
| `/paginas-web-3d/ejemplos/<ejemplo>` | Webs de ejemplo (negocios inventados, noindex) | `public/paginas-web-3d/ejemplos/` |

Direcciones cortas (`next.config.ts`): `/hermes`, `/webs`, `/apps`, `/seo`, `/redes`, `/llamadas`, `/agentes-a-medida`.

Los QR y enlaces antiguos a `/<demo>#ancla` (por ejemplo `/ia-para-restaurantes#mesa` o `/cocinas#cliente`) se llevan a `/<demo>/demo#ancla` en el navegador (`RedireccionAncla`). Si se añade un ancla nueva en una demo, se añade en `anclas` de `src/content/demos.ts`.

## Dónde está cada cosa

- **Contenido y precios: `src/content/`** (`hermes.ts`, `seo.ts`, `redes.ts`, `webs3d.ts`, `apps.ts`, `demos.ts`, `navegacion.ts`). Un precio se cambia **en un solo sitio** y lo ven las páginas, la portada, los datos estructurados y el chat.
- **Nuestro porqué, «Lo real no se copia»** (30-12-2026): sección de noche en la portada entre «Así trabajamos» y «Más servicios» (`id="nuestro-porque"` en `src/app/page.tsx`), con la placa n.º 1 dibujada con código (`src/components/inicio/PlacaPorque.tsx`; el logo en vector está en `src/components/ui/logoTrazado.ts`), la promesa «Trabajamos con todos. No repetimos ningún porqué» y el servicio **«¿Por qué tú?»** con botón a WhatsApp. Sin precio publicado, sin página propia, sin clientes ni ejemplos, sin prometer ventas y sin decir cuándo se entrega la placa ni si va con otros servicios (sin decidir). El chat lo conoce (`conocimiento.ts` y `local.ts`).
- Datos de la empresa: `src/lib/empresa.ts`. Dirección, títulos, WhatsApp y metadatos: `src/lib/sitio.ts`.
- Piezas comunes: `src/components/secciones/Bloques.tsx` (Seccion, Encabezado, CabeceraPagina, Pasos, Rejilla, Preguntas, BandaFinal, JsonLd), `src/components/planes/` (selector de plan, explorador, tabla comparativa, calculadoras, glosario en ventanita), `src/components/escenas/` (móvil de WhatsApp, llamada con ficha, hoja).
- Cabecera y pie: `src/components/layout/`. El menú y el pie salen de `src/content/navegacion.ts`. El pie se derrumba como un edificio al llegar abajo: se ve bien, tiembla, cada letra (`<Letras>`, `src/components/ui/Letras.tsx`), el logo, los iconos y los botones de redes caen al suelo (el final de las columnas en el ordenador, el de cada bloque en el móvil), los escombros se quedan un momento y todo se recompone, primero lo de abajo. Unos 2,5 s, una vez por visita (`DerrumbePie.tsx` mide dónde cae cada pieza; los movimientos, en «derrumbe» de `globals.css`). Sin JavaScript o con «reducir movimiento», quieto. Todo texto nuevo del pie va dentro de `<Letras>` (sin copias ocultas: quietas, las letras son texto normal). Las redes van con icono (`REDES_SOCIALES` de `sitio.ts`; el icono se llama como la red en minúsculas en `Icono.tsx`). Los botones flotantes suben al llegar a la franja legal (`#pie-legal`) para no taparla.
- Chat y WhatsApp flotantes: `src/components/chat/Flotantes.tsx` y `src/app/api/chat/route.ts`. Todo en `docs/chat-ia.md`.
- «Pruébalo tú» de la demo de partes: `src/app/api/partes/route.ts` y `src/lib/partes/`. Todo en `docs/partes-ia.md`.
- IA de la demo de fichajes, cuadrantes y nóminas (asistente del jefe, WhatsApp de la empleada y reglas del cuadrante): `src/app/api/rrhh/route.ts` y `src/lib/rrhh/`. **Apagada**: la demo contesta con su propia lógica; la IA de verdad irá en la versión real. Solo se enciende con `RRHH_ACTIVA=1`. Todo en `docs/rrhh-ia.md`.

### Añadir una página

1. `src/app/<ruta>/page.tsx` con `metadatosDePagina(...)` y su JSON-LD (`Service` + `migas` + `faqSchema` si tiene preguntas visibles).
2. Su entrada en `src/content/navegacion.ts` (menú, pie y sitemap salen de ahí).
3. Si tiene precios, en `src/content/` y, si el chat debe saberlos, en `src/lib/chat/conocimiento.ts`.

### Añadir un artículo al blog

1. Un archivo `src/content/blog/<direccion>.md` (minúsculas sin tildes y guiones: es la dirección `/blog/<direccion>`). Arriba, entre dos líneas `---`, la ficha: `titulo`, `descripcion` (50 a 170 letras), `fecha` (AAAA-MM-DD), `tema` (uno de `TEMAS` en `src/lib/blog.ts`), `imagen` (su ilustración) y, si se revisa a fondo, `actualizado`. Debajo, el texto en Markdown con apartados `##`.
2. Su imagen: una ilustración nueva en `src/components/blog/Ilustraciones.tsx` (SVG de 800×420 con los colores de la marca, sin fotos y sin texto dentro), añadida a `DIBUJOS`. La misma sale en la lista, arriba del artículo y en la imagen para compartir.
3. Los precios no se escriben a mano: `{{PRECIO_HERMES_GO}}`, `{{PRECIO_SEO_LOCAL}}`… (lista en `src/lib/blog.ts`). Una marca mal escrita o una ficha incompleta rompe `npm run build`.
4. Nada más: la lista, el sitemap, el RSS, la imagen para compartir y los datos estructurados salen solos.

Los artículos los escribe Claude y Cristóbal los revisa y da el ok antes de publicarlos. Firma: «Equipo Scila AI». Sin datos inventados: ni casos de clientes ni cifras de resultados; los ejemplos inventados se dicen.

### Añadir una demo

Su carpeta en `public/<slug>/` (con `index.html`, rutas absolutas `/<slug>/…` y `og.jpg`), su entrada en `src/content/demos.ts`, el slug en `DEMOS_APP` (`next.config.ts`), su captura en `public/capturas/` y `src/app/<slug>/page.tsx` (copiar el de otra demo).

La de control de palés (`public/control-de-palets/index.html`) se genera a partir de la demo del artefacto de Claude: en la web lleva `data-web="1"` (no guarda nada en el navegador, el nombre va en `?empresa=`, sin lectura real de fotos ni voz, el CSV se descarga y el Excel `.xlsx` se lee sin librerías). La de fichajes y nóminas (`public/fichaje-y-nominas/index.html`) también sale del artefacto: su asistente, el móvil de la empleada y las reglas del cuadrante hablan con `/api/rrhh` (ver `docs/rrhh-ia.md`); el menú dice «Pre-nómina» (la nómina oficial la hace la asesoría) y los textos legales distinguen lo que está en vigor (registro diario, art. 34.9 ET) de lo que es proyecto (registro digital, sin publicar en el BOE a 15-12-2026). La de partes de trabajo (`public/partes-de-trabajo/index.html`) igual: casos grabados (caldera, aire, electricidad, limpieza y placas solares, y en «Otros idiomas» técnicos que hablan árabe, inglés y rumano), checklist, placa del equipo, registro del gas refrigerante, resumen para el jefe y PDF del parte con jsPDF 2.5.1 servido desde `public/partes-de-trabajo/`. Su «Pruébalo tú» habla con `/api/partes` (instrucciones, catálogo y ficha de clientes en `src/lib/partes/`, ver `docs/partes-ia.md`) y dicta con la voz del navegador (solo esa página tiene permiso de micrófono en `next.config.ts`). Enlaces para comerciales: `/partes-de-trabajo/demo?empresa=Nombre&caso=aire` (casos: `caldera`, `aire`, `electricidad`, `limpieza`, `solar`, `arabe`, `ingles`, `rumano`). La del analista de negocio (`public/analista-de-negocio/index.html`) también sale del artefacto: once tipos de negocio con datos inventados, asistente con respuestas preparadas (sin llamar a ninguna IA), informe en PDF con jsPDF 2.5.1 desde su carpeta y «Demo guiada» = su presentación a pantalla completa. Enlaces para comerciales: `/analista-de-negocio/demo?negocio=taller&empresa=Nombre` (negocios: `restaurante`, `taller`, `tienda`, `transporte`, `clinica`, `peluqueria`, `reformas`, `gimnasio`, `inmobiliaria`, `asesoria`, `otro`) y cada sección con su `#` (`#fugas`, `#prueba`…). La del restaurante (`public/ia-para-restaurantes/index.html`) no sale de un artefacto: se edita a mano. Tiene cinco tipos de local (restaurante, bar de tapas —el ejemplo de entrada, Taberna El Candil—, pizzería, hamburguesería y cafetería), cada uno con su carta en `TYPES` y su menú en `md` (menú del día, menú pizza, menú hamburguesa o desayuno completo): el cliente elige cada plato, cocina lo recibe en su pase y la cuenta lo cobra a precio de menú; el dueño lo cambia en Gestión. El asistente contesta sin IA (función `local`) y entiende alergias (`ALG`, crustáceos incluidos) y dietas (`S.diet`: sin carne, sin cerdo, sin pescado, vegetariano y vegano, también para una mesa con varias); lo que dice el cliente vale para la carta, las sugerencias, el menú y el ticket de cocina, y nunca recomienda algo que no le va. Cada plato tiene sus ingredientes (`ING` e `IGS`; con * los que van en la receta y no se pueden quitar): el cliente dice lo que no quiere al asistente («no soporto el cilantro») o con un toque en el pedido, de un plato o de todos; cocina ve «SIN cilantro» en ese plato y, si el cliente lo acepta, la app lo recuerda en su siguiente visita (`S.cli.rem`). Los dibujos de los platos son de ejemplo y la carta lo dice.

Todas las demos llevan lo común de `public/comun/` (copiar de otra demo): en el `<head>`, el script del tema (misma clave `scila-tema` que la web), `scila-demo.css` y `scila-demo.js`; arriba, la barra `.sd-barra` (logo, «Demo guiada», «Reiniciar» y claro/oscuro); el script pone los botones flotantes (WhatsApp y «Pregúntale a Scila», con el mismo `/api/chat`). Los botones de la barra se enlazan a la demo con `data-act`/`data-a` (si la demo ya los tiene), `data-sd-click="#id"`, `data-sd-reiniciar` o `data-sd-tour` (pasos en `window.SCILA_TOUR`). El modo claro de cada demo está en su `<style id="tema-claro">`; el oscuro es su diseño original. En la vista solo del móvil (`body.solo`) no salen barra ni flotantes.

## Reglas

- **Nunca inventar datos**: testimonios, clientes, logos, cifras de resultados, plazos o precios. Si falta un dato, preguntar. Todo lo inventado se marca («Ejemplo con datos inventados»).
- Español de España, tuteando, sin tecnicismos.
- Accesibilidad y movimiento: foco visible, objetivos de 44 px, `prefers-reduced-motion` respetado.
- Comprobar a **1440 y 390 px, en claro y en oscuro**, antes de dar algo por terminado. `npm run build` y `npm run lint` sin errores.
- La política de privacidad (`/privacidad`) la revisa Meta como Tech Provider: **su dirección no cambia**. Si cambia una, cambiar también `/en/privacy` y las fechas de `empresa.ts`. Las dudas de la asesoría están en `PENDIENTE.md` (interno, no se publica).
- **No hacer push a `main`, no desplegar y no meter claves en el código sin permiso expreso.** Las variables se documentan en `.env.example`.
- Windows + PowerShell en local: nunca sustituciones masivas de texto con PowerShell (UTF-8).

## Despliegue

Igual que antes: VPS de Hostinger con EasyPanel, `Dockerfile` multi-etapa con `output: "standalone"`. Guía en `docs/despliegue.md`. Variables nuevas: las del chat (`CHAT_AGENT_URL`, `CHAT_AGENT_TOKEN`, `ANTHROPIC_API_KEY`, `CHAT_MODELO`, `CHAT_TOPE_DIARIO`) las de «Pruébalo tú» de la demo de partes (`PARTES_MODELO`, `PARTES_TOPE_DIARIO`) y las de la demo de fichajes (`RRHH_ACTIVA`, apagada salvo que valga `1`, `RRHH_MODELO`, `RRHH_TOPE_DIARIO`), todas opcionales.

## Forma de trabajar

Paso a paso: una fase cada vez, explicar el porqué en español y esperar confirmación antes de seguir.

@AGENTS.md
