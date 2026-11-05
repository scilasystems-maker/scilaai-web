# Web de Scila AI — scilaai.com

Web corporativa de **Scila AI** (escrito siempre así: "Scila AI", con espacio). Es una agencia de Lorca (Murcia) que diseña soluciones de inteligencia artificial a medida para empresas.

Es **una única página**. Su objetivo: que una empresa entienda en pocos segundos qué hacemos, perciba una empresa tecnológica seria y nos cuente qué quiere automatizar.

El mensaje central es **automatización de procesos a medida**. Nunca debe parecer una tienda de chatbots ni de agentes genéricos.

> La meta no es que el visitante piense "qué web tan bonita", sino "esta empresa puede entender mi negocio y crear algo que me sirva".

---

## Stack

- **Next.js** (App Router) + **TypeScript** en modo estricto
- **Tailwind CSS** para estilos; los tokens de diseño se definen una sola vez
- **Motion** (antes Framer Motion) para animaciones. Hoy no lo importa ningún componente.
- **GSAP + ScrollTrigger** desde npm, solo en «Qué hacemos» (`#soluciones`), en un archivo aparte que se descarga después de la página
- **Zod** para validar todo lo que entra en las rutas de API y todo lo que devuelve la IA
- **Fuentes:** Sora e Inter mediante `next/font`, servidas desde nuestro propio dominio. Nunca se cargan fuentes desde un CDN externo (RGPD). Instrument Serif cursiva, igual pero solo en la palabra que gira de «Qué hacemos»: se declara en `QueHacemos.tsx`, sin precarga.
- **Sin 3D (Three.js / React Three Fiber)** salvo autorización expresa. Los efectos visuales se hacen con CSS, SVG o canvas ligero.
  - **Primera excepción autorizada: Three.js en Scila Intelligent** (sección 03, `#intelligent`). Desde npm (imports de `three/examples/jsm`: `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`), sin React Three Fiber, con estas condiciones:
    - Carga diferida en dos archivos aparte: la experiencia (menú, mapa y escena) se descarga cuando la sección está a una pantalla; Three.js, cuando la experiencia se monta. Nada de esto entra en la carga inicial.
    - El bucle de dibujo se para con la sección fuera de pantalla o la pestaña oculta y, al volver, sigue donde estaba, también a mitad de la transformación, de la vuelta o de la demostración: sus relojes y el de la luz del eclipse solo avanzan con él.
      - Fuera de pantalla quiere decir que no asoma ni el escenario ni el lienzo (`IntersectionObserver` sobre los dos): durante la transformación el lienzo sobresale por arriba y puede verse solo él. Las animaciones CSS del escenario (el latido del nodo activo, los puntos y el cursor de escritura…) también se detienen, con la clase `pausa`.
      - Medido en producción, a 1440 y 390 (y con movimiento reducido y sin WebGL), saliendo a mitad de cada fase: fuera de pantalla, 0 llamadas de dibujo WebGL, ningún cuadro pedido por la sección y de 0 a 3 pintados del navegador en 5 s (antes del arreglo seguía pintando a cada cuadro, y el navegador, unas 1.300 veces en 5 s); al volver, los relojes han avanzado de 0,01 a 0,06 s (los cuadros de la medida) en lugar de los 3 a 5 s que estuvo fuera, y la escena es la misma.
    - Con el mapa formado, el lienzo se repinta a 30 cuadros por segundo. Densidad de píxel limitada (1,75; 1,5 por debajo de 860 px). Los shaders (también el de la tinta) se compilan con `compileAsync` antes del primer cuadro. Geometrías, materiales y posprocesado se liberan al desmontar; las partículas, también al volver al eclipse.
    - El posprocesado se vuelve a ajustar dos cuadros después de cambiar de tamaño (si no, al encoger el escenario se deforma).
    - El contexto WebGL 2 se pide antes de crear Three.js: sin él, o si se pierde, se ve el eclipse como imagen fija (`eclipse.webp`, renderizada con el shader) y el mapa aparece sin transformación. Si cambia la luz de siempre del shader (la de `uRespira` = 0), hay que regenerarla: el primer cuadro del eclipse en reposo, con el reloj de su luz en 0 y sin respirar, sin el pase de película (sin grano), cubriendo ±2,4 radios, a 800 × 800 px. La respiración no la cambia: ese primer cuadro sale idéntico al de antes (0 píxeles distintos).
    - Lighthouse móvil medido en producción con el eclipse: rendimiento 96. Si una mejora lo baja de 90, se simplifica.
  - **Segunda excepción autorizada: Three.js en la luz líquida de «Qué hacemos»** (sección 02, `#soluciones`, `luz.ts`). Son las dos únicas. Desde npm, sin React Three Fiber y sin posprocesado, con las mismas condiciones:
    - Carga diferida: `luz.ts` y Three.js se descargan cuando el borde de arriba de la escena (`.pasos`) pasa del 75 % de la pantalla (`LUZ_CERCA`, margen inferior de −25 %), tras bajar un cuarto de pantalla. No puede ser antes: la escena empieza justo bajo la portada y Three.js entraría en la carga inicial. En ese momento también empieza a pintarse la capa de la luz (`.luzBorde`, con `data-cerca`): pintada desde el principio, su máscara y su grano ocupaban la GPU durante la carga (ver *Carga*). Comparte con Scila Intelligent el archivo de Three.js, que no se descarga dos veces.
    - Renderizado a media resolución y densidad 1, como en la referencia, y a 30 cuadros por segundo. Se pausa con la escena fuera de pantalla (`IntersectionObserver`) o la pestaña oculta. El shader se compila con `compileAsync` antes del primer cuadro. Renderer, geometría y material se liberan al desmontar.
    - El contexto WebGL 2 se pide antes de crear Three.js: sin él, o si se pierde, la escena se queda en `negro` y las tarjetas se leen igual.
- **Despliegue:** VPS de Hostinger con EasyPanel. `output: "standalone"`, Dockerfile multi-etapa con Node (no nginx: la web tiene rutas de servidor). No usar Vercel.
  - Guía paso a paso: `docs/despliegue.md`.
  - **Publicada en `https://scilaai.com`, sin www** (desde el 1-11-2026; certificado de Let's Encrypt en EasyPanel). El mismo contenedor sirve también `www.scilaai.com` y el dominio de pruebas, `scilaai-web-web.hrt9si.easypanel.host`, que se queda para probar cosas. Las reglas miran la cabecera `Host`:
    - Toda URL absoluta de la web sale de `URL_SITIO` (`src/lib/sitio.ts`): metadatos, canónicas, imágenes para redes, sitemap, robots, datos estructurados y las reglas por host de `next.config.ts`. Ninguna se escribe a mano en otro sitio. Es una constante y no una variable de entorno.
    - `www.scilaai.com`: 301 a `scilaai.com`, con ruta y parámetros (`next.config.ts`; con `statusCode: 301`, porque `permanent: true` da 308).
    - Cualquier otro host: `X-Robots-Tag: noindex, nofollow` (`next.config.ts`) y `robots.txt` con `Disallow: /` (`robots.ts`). Un dominio público nuevo necesita su propia regla.
    - `robots.ts` lee el host, así que se genera en cada petición. Si se prerenderizara al compilar, el `Disallow: /` llegaría también a `scilaai.com`: tiene que salir como `ƒ` en `npm run build`.
  - **Hoy el dominio (sus DNS) y el correo siguen en IONOS** (comprobado en sus registros DNS el 1-11-2026, con `scilaai.com` y `www` apuntando al VPS): el formulario envía por el SMTP de IONOS (`smtp.ionos.es`). Está previsto pasarlos a Hostinger. Los pasos 6 a 8 de `docs/despliegue.md` describen Hostinger y no se adaptan a IONOS: en IONOS los pasos 6 y 7 ya están hechos, y el 6 se repite al migrar. Al migrar:
    - `SMTP_HOST` pasa a `smtp.hostinger.com`: en EasyPanel, en `.env.example` y en `docs/despliegue.md`.
    - En la política de privacidad, Hostinger sustituye a IONOS como proveedor de correo (y se actualiza `fechaActualizacion`).
  - `next.config.ts` define una Content-Security-Policy: cualquier servicio externo nuevo (vídeo, calendario, chat…) hay que añadirlo ahí o el navegador lo bloqueará.

## Entorno de desarrollo

- Windows + VS Code + PowerShell
- **Nunca usar PowerShell para sustituciones masivas de texto en archivos.** Hay riesgo real de corromper la codificación UTF-8. Usar las herramientas de edición de Claude Code.
- Todos los archivos en UTF-8. Los textos visibles van en español de España y con tildes correctas.

---

## Identidad visual

### Colores

| Token | Hex | Uso |
|---|---|---|
| `negro` | `#08090D` | Fondo principal. Sobrio y cinematográfico. |
| `noche` | `#111522` | Separar secciones sin que la web parezca una sucesión de bloques. |
| `violeta` | `#7865FF` | Brillos, detalles interactivos, identidad tecnológica. |
| `azul` | `#4F6BFF` | **Solo** para degradados y resplandores junto al violeta. |
| `magenta` | `#E5336E` | Resplandor de acento en la esquina inferior derecha de la portada (junto al `rojo`). En la escena de Scila Intelligent, lo que necesita a una persona: la burbuja del equipo, los avisos de revisión, el dato dudoso y las iniciales del contacto; y unas pocas partículas de la tinta (3,5 %). Nunca en textos. |
| `purpura` | `#8B3DFF` | Púrpura eléctrico de la luz de la portada. **Solo** en la luz de la portada, los botones de cristal, la imagen para redes y, en la escena de Scila Intelligent, los degradados de la burbuja del equipo y de las iniciales del contacto. |
| `lavanda` | `#CDBDFF` | Brillos: la línea del cuenco, el halo del núcleo de luz y los bordes de los botones de cristal. En Scila Intelligent: el proceso elegido bajo el titular, los nombres de las ramas, los títulos de las indicaciones, los bordes de las piezas de la escena y parte de la tinta. En «Qué hacemos»: «Primero», «Después» y «Por último», el final del degradado de los títulos de los pasos, los detalles de las pantallas de las tarjetas y el brillo y el filo de «Hablemos ↗». |
| `cian` | `#72E1FF` | La luz de Scila Intelligent: el paso activo y lo ya procesado (halo de los nodos, luz compartida entre nodo y elemento, datos detectados, rótulo del ejemplo, explicación de un nodo), la corona del eclipse junto al violeta y el azul, y parte de la tinta. En «Qué hacemos»: la línea de luz del tambor, el «01» del antetítulo y, en las pantallas de las tarjetas, lo detectado y lo que está en marcha (estado, escáner, marcas «Repetitiva», «15 h / semana», punto de luz de los cables), el color de la luz líquida en el último paso y el resplandor de «Hablemos ↗» con el cursor encima. En ningún otro sitio. |
| `rojo` | `#FF4538` | **Solo** en el resplandor de la esquina inferior derecha de la portada (nace en el borde y se abre en `magenta`) y en la imagen para redes. Nunca en textos, botones ni bordes. |
| `blanco` | `#F5F5F7` | Titulares y textos importantes. |
| `gris` | `#8E8E9A` | Textos secundarios. |
| `linea` | `rgba(245,245,247,0.08)` | Bordes y separadores sutiles. |

Solo en la escena de Scila Intelligent (vienen del prototipo aprobado):

| Token | Hex | Uso |
|---|---|---|
| `tinta` | `#0E1120` | Fondo de la explicación de un nodo. |
| `panel` | `#161A32` | Fondo translúcido de tareas, solicitudes y revisiones. |
| `lila` | `#9C8CFF` | Inicio de los degradados lila → cian (conexiones del mapa, estado «Hecha», botón elegido). |
| `rosa` | `#FF8FB1` | Texto de los avisos: falta algo, no cuadra, ocupado. |
| `cobalto` | `#3D55E0` | Sello de la cita confirmada. |
| `vidrio`, `vidrio-hondo` | `#1A1D4A`, `#0B0D22` | Cristal de los nodos del mapa y de los responsables. |

Los shaders del eclipse y de la tinta (`sombreadores.ts`, copiados de la referencia) llevan sus colores escritos: violeta, azul, lavanda, magenta y el cian de la referencia (`#6FE3FF`, casi el nuestro). Si cambian esos tokens, hay que cambiarlos también allí.

«Qué hacemos» usa dos valores de su referencia en lugar de los tokens, declarados en `QueHacemos.module.css`: el mismo cian `#6FE3FF` y un gris algo más claro, `#9A9AA8`. La luz líquida lleva escritas en `luz.ts` las paletas de la referencia, una por paso; su color más oscuro es el `negro` de la web: si cambia ese token, hay que cambiarlo también allí.

- El violeta se funde suavemente con el azul en degradados muy oscuros.
- No usar el típico degradado morado-azul a pantalla completa. La luz intensa es exclusiva de la portada y vive dentro del cuenco; en el resto de la web el violeta solo aparece en puntos concretos para dar profundidad. La luz líquida de «Qué hacemos» no es una excepción: es muy oscura y el color solo asoma en las crestas del ruido.
- Comprobar el contraste del texto (mínimo WCAG AA). Detrás de texto blanco, la luz puede ser púrpura saturado (casi no tiene luminancia), pero nunca lavanda ni blanco.
- La imagen para redes (`src/lib/marca/imagenes.tsx`) repite los valores de los tokens: si cambian en `globals.css`, hay que cambiarlos también allí.

### Tipografía

- **Titulares:** Sora, peso 600. Grandes, líneas cortas y mucho espacio alrededor.
- **Textos y botones:** Inter. Los textos secundarios van más pequeños y en `gris`. Nada de párrafos largos.
- Máximo dos familias tipográficas. Única excepción: Instrument Serif cursiva en la palabra que gira de «Qué hacemos».

### Principios de diseño

- Estética oscura, sofisticada, tecnológica y minimalista. Referentes: la limpieza de Apple y la elegancia de Lamborghini.
- El lujo está en el espacio vacío. Pocos elementos, cada uno con fuerza.
- **Prohibido:** rejillas de tarjetas de servicios, iconos de relleno, fotos de oficinas o de personas con ordenadores, robots e ilustraciones de dibujos animados.
- La tecnología se representa de forma abstracta: luz, partículas, líneas y flujos.
- **Prohibido inventar cifras o pruebas sociales** ("+6k clientes", "96 % de éxito", logos de clientes falsos, testimonios inventados).
- Los datos de ejemplo se presentan siempre como tales, para que nadie los tome por cifras o clientes reales: la nota de datos ficticios en Scila Intelligent y la etiqueta «Ejemplo» en las pantallas de «Qué hacemos».

### Movimiento

- Animaciones lentas y precisas:
  - El fondo luminoso fluye despacio, pero de forma perceptible (ver la portada).
  - Los elementos aparecen suavemente al hacer scroll.
  - Los botones reaccionan al cursor.
  - Los visuales responden ligeramente al movimiento del ratón.
- Respetar siempre `prefers-reduced-motion`.
- Las animaciones nunca pueden ralentizar la página en móvil. Si un efecto cuesta rendimiento, se simplifica.

### Botones de cristal

- Cristal líquido, como el Liquid Glass de Apple (referencia: `docs/referencias/boton-gota.jpg`). Un único estilo, en `src/components/Cristal.module.css`: clase `cristal` más una variante, y un `data-cristal` propio en cada botón (`navegacion`, `hablemos`, `principal`…).
- **Centro casi limpio:** relleno prácticamente nulo y 1 px de desenfoque.
- **Refracción en el borde:** el fondo se curva y se amplía junto al borde, como a través de una gota, con una ligera dispersión de color (cada canal se desplaza un poco distinto). Es un filtro SVG (`feDisplacementMap`) que `EfectosCristal.tsx` genera a medida de cada botón y aplica en `backdrop-filter`. Solo en Chromium (Chrome, Edge), como mejora progresiva: Safari y Firefox ven el mismo cristal sin refracción.
- **Brillos especulares** solo arriba a la izquierda y abajo a la derecha (un anillo de 1 px con degradado), y una sombra interior suave que da volumen.
- Con el ratón encima, el brillo gira hacia el cursor (un solo oyente para toda la web; solo con ratón y sin movimiento reducido).
- Variantes:
  - `capsula`: el grupo de enlaces de la navegación. La más discreta.
  - `marcado`: «Hablemos ↗». Algo más marcado, con un leve tinte `purpura` y brillos `lavanda`.
  - `denso`: botón principal de la portada. Lleva un velo violeta solo detrás del texto, con la opacidad mínima para que cumpla AA sobre el punto más brillante de la luz (medida en el peor momento de la animación y con la paralaje del ratón): 0,32 en móvil y 0,62 desde 640 px. Si cambia la luz, hay que volver a medirla.
  - `campo`: el cuadro de texto de Discovery. Discreto como la cápsula, con un filo completo lavanda muy claro que contrasta al menos 3:1 con el fondo y con su interior (WCAG 1.4.11; medido: 3,38:1 en el peor punto) y los brillos especulares encima; el anillo de foco rodea la gota entera.
- Sin `backdrop-filter`, o con transparencia reducida, queda un fondo translúcido más denso.
- Rendimiento: los mapas de refracción se generan cuando el navegador está desocupado, de uno en uno y a media resolución; así no cuentan en la carga (Lighthouse).
- `EfectosCristal.tsx` no toca el HTML de React: escribe sus variables como reglas en una hoja de estilos propia. Cambiar atributos de los botones antes de que la página se hidrate rompería la hidratación. También recoge los cristales que aparecen después (el cuadro de Discovery se descarga al acercarse a la sección).
- Un contenedor con desenfoque o con opacidad (también animada) impide que el cristal vea lo que tiene detrás. Por eso la franja de la navegación es un elemento aparte y la entrada del botón principal se anima en el propio botón.
- Al hacer scroll, la franja oscura de la navegación mantiene el contraste AA de los enlaces; sobre ella la refracción apenas se nota y el cristal se lee por los brillos.
- Los demás botones de la web (formulario, página 404) siguen siendo blancos. «Estudiar esta automatización ↗», en el resumen de Scila Intelligent, es una píldora azul translúcida, como en el prototipo. «Hablemos ↗», en la última tarjeta de «Qué hacemos», es una píldora violeta.

### Responsive

- Diseñar y verificar a **1440 px** (escritorio) y **390 px** (móvil).
- Márgenes laterales mínimos de 16 px en móvil y nunca scroll horizontal.

---

## Estructura de la página

### 01 · Inicio (portada)

**Navegación**
- Logo "Scila AI" a la izquierda y, a la derecha, el botón de cristal «Hablemos ↗», algo más marcado (ver *Botones de cristal*).
- En el centro, «Soluciones» y «Contacto» agrupados en una cápsula de cristal, centrada respecto a la pantalla y no solo entre el logo y «Hablemos ↗», como en la referencia de la portada. Es una rejilla de tres columnas con las laterales iguales: la cápsula queda en el centro aunque el logo y «Hablemos ↗» midan distinto. Aparece desde 768 px y cabe centrada en todos los anchos (a 768 px quedan unos 180 px hasta el logo y 130 hasta «Hablemos ↗»).
- Transparente arriba del todo; al hacer scroll aparece detrás una franja oscura con desenfoque.
- En móvil solo quedan el logo y «Hablemos ↗», con el mismo estilo.

**Contenido central**
- Antetítulo: `INTELIGENCIA ARTIFICIAL A MEDIDA`
- Titular: **Tu empresa tiene un potencial que aún no está aprovechando.**
- Subtítulo: Diseñamos sistemas inteligentes que transforman tareas repetitivas en procesos automatizados, adaptados a tu negocio. Casi blanco, para que se lea sobre la neblina de luz.
- Botón único: «Descubre lo que podemos automatizar ↗». Cristal denso y efecto magnético; sigue siendo el botón más destacado de la portada. Baja hasta Scila Intelligent.

**Fondo — "horizonte de luz", hecho con código, no con imagen**
- Un cuenco de luz (⌣): una línea fina y luminosa (blanco y `lavanda`), más brillante en el centro, que se difumina al subir por los lados. Los extremos suben hasta la altura del subtítulo y el punto más bajo queda centrado bajo el botón. En móvil el cuenco es más cerrado para que se aprecie la forma.
- Dentro, una nebulosa de púrpura eléctrico (`purpura`) con un núcleo casi blanco justo debajo del botón, y una franja de neblina irregular que cruza la pantalla entre el subtítulo y el botón.
- La luz son varias capas de degradados que fluyen de forma perceptible, como una nebulosa viva: derivan del orden de cien píxeles, cambian de forma y respiran, cada una a su ritmo (ciclos de 14–23 s), sin giros bruscos para no marear. Solo se animan `transform` y `opacity`.
- Esquina inferior derecha: dos resplandores, `rojo` y `magenta`, que se expanden, se contraen y derivan con ciclos distintos (14 y 17 s). Al turnarse, el tono pasa del rojo al magenta y vuelve.
- En pantallas táctiles hay menos capas animadas, pero siguen moviéndose el púrpura (atmósfera y neblina izquierda), el núcleo y los dos resplandores de la esquina.
- Estrellas finas con ciclo de vida: cada una aparece, brilla titilando a su ritmo mientras deriva despacio en su propio rumbo, se apaga y reaparece en otro lugar (más densas arriba; al acercarse a la luz las apaga la máscara del lienzo). Duraciones y desfases distintos para cada una. El cielo entero se desplaza un poco con el ratón. Es un canvas ligero que se pausa fuera de pantalla, y su ciclo se congela mientras está pausado.
- El contenido de la portada se apila desde abajo (`Portada.module.css`): así el fondo sabe dónde está el botón sin JavaScript.
- Detrás del texto solo hay púrpura saturado: el texto blanco mantiene el contraste AA en cualquier momento de la animación.
- El final de la portada se funde en `negro` y enlaza sin costura con «Qué hacemos».
- Con `prefers-reduced-motion`, todo queda estático.
- Referencia de ambiente: `docs/referencias/portada-fondo-hd.jpeg`. Se toma el ambiente y la paleta; **no se copia el diseño**: nada de barra de anuncio, franja de logos, estrella de valoración, iconos de destello en los botones ni el botón redondo con flecha del centro.
- La imagen para redes (Open Graph y Twitter) reproduce esta portada con su titular.

### 02 · Qué hacemos (`#soluciones`)

- **Referencia exacta** (aprobada): **`docs/referencias/forma-de-trabajar-fija.html`**, una sola escena fija: la cabecera se queda arriba y debajo cambian las tarjetas. Ante cualquier duda sobre la escena, manda ella. De ella se descartan las fuentes y librerías desde CDN (aquí, `next/font`, y GSAP y Three.js de npm; sin Lenis ni scroll suave global), el tamaño de su titular (aquí, el de la portada), su etiqueta «Ejemplo» encima de cada pantalla (aquí va en la cabecera de la pantalla), su botón «Hablemos» (aquí, la píldora de 168 × 46) y los nombres de personas y empresas de sus pantallas (ver *Pantallas*). Son nuestros la cola, el salto directo al soltarse, el recorrido de 4,2 pantallas y el modo compacto de los móviles bajos. La referencia anterior, con el titular encima de la escena y no dentro (`forma-de-trabajar.html`), queda solo como historia.
- Fondo `negro`: enlaza sin costura con la portada y con Scila Intelligent.
- Antetítulo: `01 — NUESTRA FORMA DE TRABAJAR`
- Titular: **No necesitas adaptarte a una herramienta. La tecnología debe adaptarse a ti.** Mismo tamaño, interlineado y espaciado que el titular de la portada (`Portada.tsx`): los valores están repetidos en `QueHacemos.module.css`, y si cambian en un sitio hay que cambiarlos en el otro. Da 64 px en escritorio y 40 px en móvil. Con `text-wrap: balance`, como el de la portada, para que no quede una «a» sola en una línea.
- Texto: Analizamos cómo trabaja tu empresa y diseñamos sistemas de IA que se integran en tus procesos para reducir tareas manuales, ahorrar tiempo y mejorar la operativa.
- Tres pasos (`datos.ts`), con «Primero», «Después» y «Por último» encima. Sin numerar y sin ninguna barra ni lista de pasos debajo del texto.
  - **Detectamos** — Identificamos tareas repetitivas y procesos que consumen recursos.
  - **Diseñamos** — Creamos una solución de inteligencia artificial adaptada a las necesidades reales del negocio.
  - **Automatizamos** — Conectamos la solución con el proceso de trabajo para que pueda funcionar de forma automatizada.

**Palabra que gira** (`tambor.ts`)
- «La tecnología debe adaptarse a» y un prisma CSS de cuatro caras: tu empresa → tus procesos → tu equipo → ti. Empieza en «ti». Sin caja ni marco: la palabra en cromo y, debajo, la línea de luz que se recoge mientras gira.
- Ritmo: cada cambio dura 2 s (giro de 1,1 s con `expo.inOut`) y después la palabra sigue 1,9 s, o 3,4 s si es «ti». Solo cambia con el titular en pantalla (con la escena fija, durante toda ella): el primer cambio llega a los 2,2 s de verlo.
- Mide con `offsetWidth`/`offsetHeight` y nunca con `getBoundingClientRect`: la cabecera que lo contiene está escalada.
- El tambor es `aria-hidden`: los lectores de pantalla leen la frase entera con la palabra actual.
- El bucle del tambor queda fuera del contexto de GSAP (el contexto guarda todo lo que se crea en él y crecería sin fin) y se para a mano al desmontar.

**Escena fija** (`coreografia.ts`, `luz.ts`, `Pantallas.tsx`)
- Una sola escena (`.escena`, una pantalla) con la luz, la cabecera (`.cabeza`: el antetítulo, el único `h2` y el párrafo) y el hueco de las tarjetas (`.tarjetas`). Fijada con el `pin` de ScrollTrigger durante 4,2 pantallas (`RECORRIDO`; la referencia usa 3,6), para que «Automatizamos» se vea un rato antes de soltarse. El alto lo reserva el CSS (`.pasos`, con `pinSpacing: false`) a partir de `--recorrido`, que llega en el HTML del servidor: la página mide lo mismo antes y después de cargar GSAP y los enlaces a `#contacto` caen en su sitio.
- **Recorrido** (avance de 0 a 1, en `datos.ts`): al llegar, la cabecera está grande y centrada sobre `negro`. De 0 a 0,16 (`ENCOGIDO`) se encoge y sube hasta quedar arriba, y a la vez la luz pasa de opacidad 0 a 1. Los pasos llegan en 0,12, 0,42 y 0,71 (`CORTES`, fracciones del recorrido, como en la referencia); antes de 0,12 no hay tarjeta. El encogido y la luz van suavizados (scrub 0,6); los pasos, con el avance sin suavizar.
- **Sin freno:** la página nunca se detiene ni se devuelve a su sitio (no hay ningún `scrollTo` ni oyentes no pasivos). Al soltarse la escena (`onLeave` por abajo, `onLeaveBack` por arriba), si la cola no ha llegado a ese extremo, `soltar()` corta la transición en marcha y da un solo salto, a 1,6x, desde lo que se vea hasta el estado del extremo: «Automatizamos» por abajo; por arriba, «sin tarjeta» con la cabecera grande. Sin pasar por los intermedios.
  - Medido en producción con scroll muy rápido (rueda a ~6000 px/s, dedo con inercia, Fin e Inicio a 20 000–35 000 px/s) a 1440, 1366, 390, 375 y 360: cero llamadas a `scrollTo`, salto directo (bajando con la rueda, de «Detectamos» a «Automatizamos») y estado del extremo completo en 0,23–0,53 s.
  - Lo único que detiene la página un instante en esas pruebas son trabajos que ya existían: montar Three.js antes de la escena (≈130 ms), el primer pintado de la primera tarjeta (dos fotogramas de 70–80 ms) y montar Scila Intelligent después (≈100 ms). En la prueba sintética la rueda espera a que se procese cada evento; en un navegador real, sin oyentes no pasivos, el desplazamiento sigue en el compositor.
- **Cabecera** (`maquetar()` en `coreografia.ts`, la `maqueta()` de la referencia): se rehace en cada refresh de ScrollTrigger (`refreshInit`) y se ajusta al alto de la pantalla.
  - Escala del titular encogido: entre 0,40 y 0,56 en escritorio, y entre 0,56 y 0,74 hasta 860 px (en móvil bajo, desde 0,42: ver *Móvil bajo*). Da 0,56 a 1440 × 900, 0,40 a 1366 × 700 y 0,56 a 390 × 844.
  - El párrafo solo se queda si encogido mide 13 px o más; si no, se apaga en el primer 55 % del encogido. Con los tamaños de hoy no se queda nunca.
  - El antetítulo se contraescala para que siempre se lea: al final, el mayor de 1 y 0,9/s, desde abajo, como en la referencia. Por el camino su tamaño aparente baja del 100 % al 90 % sin crecer antes: con la fórmula de la referencia, a escala 0,42 crecía un 11 % a medio encoger y casi tocaba los bordes a 360 px. Su margen mínimo es el de partida: 16 px a 320 y 27 a 360.
  - Encogida, queda bajo la barra de navegación (su alto real, medido en la página: 72 px, y 64 por debajo de 640) con 20 px de hueco (12 hasta 860 px). Medido: el antetítulo, a 13,9 px de la barra a 1440, 11 a 1366, 5,9 a 390, 3,8 a 375 × 667 y 3,6 a 360 × 640 (la caja de la línea; la letra empieza unos 3 px más abajo).
  - Grande, centrada en la pantalla; si así quedaría bajo la barra, justo debajo mientras quepa entera (a 360 × 640 cabe; a 320 × 568, no, y se corta por abajo).
  - Se mueve con un `transform` escrito directamente (origen arriba en el centro): `gsap.quickSetter` no sirve con `scale`, porque lo convierte en `"scaleX,scaleY"` y no lo aplica. Antes de cargar la coreografía la centra el CSS (`top: 50%` y `translateY(-50%)`); al empezar, `top: 0`.
- **Hueco de las tarjetas:** de la cabecera encogida (+24 px; 14 hasta 860) al borde de abajo (−32; −16), y más si hace falta para el rebote (ver abajo). Si la tarjeta no cabe, se reduce desde el centro: 100 % a 1440 × 900, 79 % a 1366 × 700, 92 % a 390 × 844 y 100 % a 430 × 932.
- **Móvil bajo** (hasta 860 px de ancho y menos de 760 de alto, medido en la escena, que mide `100svh`): `maquetar()` pone `data-compacta` en la sección antes de medir. La cabecera encogida puede bajar hasta 0,42 y las tarjetas son compactas, con el mismo texto: en las pantallas, Detectamos enseña 4 tareas, el feed de Automatizamos mide 48 px y los rellenos y huecos son menores; la tarjeta, 14 px de relleno y 10 de hueco (CSS en `QueHacemos.module.css` y `Pantallas.module.css`). La tarjeta queda al 94 % a 375 × 667, 86 % a 360 × 640 y 95 % a 360 × 740 (antes, 60 %, 51 % y 68 %); a 320 × 568, al 68 %, y en un móvil apaisado (844 × 390), al 38 %. En un iPhone real con Safari el alto visible es menor que el de la pantalla (unos 664 px en uno de 390 × 844), así que allí también sale la versión compacta.
- **La tarjeta no tapa el titular:** la cabecera va delante (`z-index` 3; las tarjetas, 2). Con la tarjeta formada, entre la línea de luz del tambor y la tarjeta quedan 56 px a 1440, 36 a 1366 y 41 a 390. Mientras hay una tarjeta, la cabecera no puede crecer encima de ella: `tope` la sujeta en `kLibre`, el menor encogido con el que el titular queda 8 px por encima de la tarjeta y la línea de luz, 4 px por encima de lo más alto del rebote. Al subir por debajo de 0,12, la tarjeta se va hacia abajo y solo entonces la cabecera vuelve a crecer.
  - **Rebote:** el `back.out(1.8)` sube la tarjeta hasta un 11 % de su recorrido por encima de su sitio (`subidaDelRebote()`, con lo que crece y gira). El hueco se agranda lo justo para que en lo más alto quede a 4 px de la línea de luz (`MARGEN_REBOTE`), en todos los tamaños: en móvil la tarjeta queda un 3 % más pequeña; en escritorio solo cambia 1366 × 700 (del 80 al 79 %). Medido con la tarjeta opaca: el rebote se queda de 2,5 a 16 px por debajo de la línea en escritorio y de 3,7 a 5,5 en móvil.
  - La tarjeta sí pasa por detrás del titular, siempre con él delante, en dos momentos del salto: la que sale hacia arriba, ya casi transparente, y la que entra desde arriba al subir.
- **Descanso final:** el tramo de «Automatizamos» (de 0,71 a 1) mide 1,22 pantallas. Medido con la rueda a 1440, desde que termina su salto hasta que se suelta la escena quedan 0,76 pantallas a 400 px/s, 0,64 a 500, 0,53 a 650 y 0,31 a 1000. Más deprisa, la escena se suelta antes de que termine y el salto directo la completa.
- **Carga (`CargadorPasos.tsx`):** GSAP se descarga cuando el navegador queda libre y los pins se crean con la página quieta. Crear un `pin` obliga a ScrollTrigger a llevar la página a 0 y devolverla, y eso corta el scroll suave de los enlaces que cruzan la escena. Por lo mismo, se usa `ScrollTrigger.refresh(true)`, que espera a que acabe el scroll. Al abrir la página se descargan 205 KB de JS comprimido, sin Three.js; la luz añade 135 KB al acercarse a la escena.
  - Lighthouse móvil en producción local: rendimiento de 92 a 100 en cuatro pasadas (con la escena anterior, de 91 a 100); accesibilidad y buenas prácticas, 100.
  - Con la escena justo bajo la portada, la capa de la luz (`.luzBorde`: máscara, grano con `feTurbulence` y `mix-blend-mode`) ocupaba la GPU durante la carga si se pintaba desde el principio, y el mapa de refracción de `EfectosCristal` esperaba en un `requestIdleCallback` de 171 ms: rendimiento 86 en la mitad de las pasadas. Por eso no se pinta hasta `LUZ_CERCA`.
- **Cola:** el scroll solo marca el paso objetivo. Las transiciones se reproducen una a una y enteras, pasando por los intermedios (al subir, también por «sin tarjeta»); con pasos pendientes, a 1,6x. Si la escena se suelta con pasos pendientes, un solo salto al extremo (ver *Sin freno*). Quien llega desde arriba empieza siempre por el primer paso; si la página se abre ya dentro de la escena con una tarjeta, o por debajo, se forma directamente la que toca. Al terminar cada transición mira si hay otro paso esperando. `timeScale()` se aplica al final: sobre un timeline vacío lo da por terminado y lo añadido después no llega a ejecutarse.
- **Tarjetas:** una `.vidrio` por paso, con el texto a la izquierda y la pantalla a la derecha (debajo, hasta 860 px). Comparten celda en `.tarjetas`, que mide lo que la más alta: las tres miden igual y están en el mismo sitio. En móvil la más alta es la última, por «Hablemos ↗»: en las demás el contenido se centra en bloque (`align-content: center`) y lo que sobra queda arriba y abajo, no entre el texto y la pantalla. Relleno y título como en la referencia (`clamp(28px, 4vw, 52px)` y `clamp(40px, 4.4vw, 64px)`; 34 px en móvil), pero 1120 px de ancho y no 1060: con 1060, «Automatizamos» no cabe en su columna. Nada de desenfoque ni opacidad en sus contenedores: el cristal dejaría de ver la luz. Sus transformaciones no se pisan: la maqueta reduce `.tarjetas`, y el salto mueve cada `.vidrio`.
- **Salto** (`MODOS.salto` de la referencia): la vieja sale 150 px en 0,45 s (`power3.in`), encogiendo al 94 %; 0,18 s después la nueva sube desde 340 px con `back.out(1.8)` en 1 s, del 90 % al 100 % y con 1,5° de giro. Subiendo, al revés; al volver a «sin tarjeta», «Detectamos» sale hacia abajo. La primera llega en cuanto se pide, sin esperar. La vieja conserva su pantalla hasta terminar de salir. En el salto directo al soltarse la escena pueden salir dos tarjetas a medias a la vez: salen todas las que se ven.
- **«Hablemos ↗»:** en la última tarjeta (Automatizamos), debajo de la descripción; lleva a `#contacto`. Es la píldora violeta de la versión anterior de la escena, de 168 × 46 px, con un resplandor `cian` al pasar el cursor. Solo se ve y recibe foco con esa tarjeta activa: llega y se va con ella en el salto (la tarjeta que sale termina en `visibility: hidden`), y `coreografia.ts` le da `tabIndex` 0 al activarla y -1 al dejarla. Contraste del texto sobre el punto más claro de la píldora: 5,5:1 como mínimo (medido con el cursor encima).
- **Pantallas** (`Pantallas.tsx`, `Pantallas.module.css`): Detectamos (lista, escáner que marca las repetitivas y «15 h / semana»), Diseñamos (nodos uno a uno y un punto de luz por los cables) y Automatizamos (avisos que suben sin parar y contador hasta 128). Son las animaciones CSS de la referencia, activadas con la clase `activa`: al ponerla empiezan de nuevo, y el contador vuelve a contar desde 0. El escáner y el punto de luz animan `transform` en lugar del `top` de la referencia: se ven igual y no recalculan la página. Fuera de pantalla se detienen (`.pausa`).
- **Sus datos son ficticios** (`datos.ts`): un ejemplo, nunca resultados reales, y nadie debe tomar «15 h / semana», «128 tareas hoy» ni «0 errores» por cifras reales. Por eso:
  - Cada pantalla lleva en la cabecera, junto al nombre, la etiqueta «Ejemplo»: pequeña, discreta y en gris, con el mismo criterio que la nota de datos ficticios de Scila Intelligent. Una pantalla nueva también la lleva.
  - Los textos son genéricos («Pedido #1042 registrado», «Factura F-2041 enviada», «Cita confirmada»): sin nombres de personas ni de empresas, aunque la referencia los tenga («Ferretería Ruiz», «Laura M.»).
  - En el móvil (< 640 px) la cabecera pierde los puntos de ventana y baja a 12 px: así cabe entera desde 360 px. Por debajo se corta el nombre, nunca «Ejemplo».
- **Luz líquida** (`luz.ts`): el shader de la referencia, muy oscuro: sobre el `negro` de la web, el color solo asoma en las crestas del ruido. Colores por paso, con un cambio de 1,8 s. `.luz` la difumina con una máscara radial, más abajo que el centro (donde están las tarjetas), y `.luzBorde` hasta el negro arriba y abajo, con el grano. `.luz` se enciende con el encogido (su opacidad es el avance del encogido) y `.luzBorde` se apaga en las 0,65 pantallas que siguen a soltarse la escena, mientras sube (`APAGADO`). Sin cortes en el fondo: en las franjas de fondo junto a la tarjeta, el mayor salto entre filas dentro de la escena y al soltarse es de 1 nivel (sobre 255) en escritorio; en móvil, unos 2 niveles, que son el grano (la franja mide 13 px). Condiciones de Three.js, en *Stack*.
- **Coste**, medido con la CPU a 4× (la GPU no se puede frenar: falta probarlo en un móvil real): con la escena quieta, 21 % del hilo principal sin tarjeta y 27 % con ella; haciendo scroll dentro, 31 % (la portada sola, 15–17 %). Sin tareas largas dentro de la escena. Es más que con la escena anterior (20 %) porque el tambor gira durante toda la escena fija; el encogido suma unos 4 puntos mientras se hace scroll. Pasado el encogido, el scroll no reescribe nada.
- Los pasos también están como lista en el HTML del servidor, para lectores de pantalla y buscadores. En la escena es `aria-hidden` todo menos la cabecera y «Hablemos ↗» (la luz, los textos de las tarjetas y las pantallas, cada uno por separado): un enlace que recibe el foco no puede estar dentro de algo oculto a los lectores de pantalla. Sin JavaScript (`@media (scripting: none)`) la escena no se fija: la cabecera y, debajo, la lista de pasos.
- Con `prefers-reduced-motion`: la cabecera no se encoge con el scroll; cambia de sitio con un fundido al llegar la primera tarjeta y al irse, y nunca está grande con una tarjeta en pantalla (también en el salto directo al soltarse la escena). Sin salto ni giros: los cambios de tarjeta son un fundido simple, también el de la palabra. Las pantallas no se animan y están en su estado final, y la luz se pinta una vez, quieta (solo se repinta si cambia de color).
- `styles.x` sale `undefined` si la clase no tiene reglas en el CSS, y TypeScript no lo avisa: toda clase que busque el código tiene que estar definida en `QueHacemos.module.css` o `Pantallas.module.css`.

### 03 · Scila Intelligent (`#intelligent`)

Es la pieza diferenciadora. **No es un chat ni una burbuja flotante**: es una experiencia en la que el visitante ve cómo funcionaría una automatización en su empresa. En el código se sigue llamando Discovery (`src/components/discovery/`); en los textos (la web, el formulario de contacto, el correo del lead y los textos legales), siempre «Scila Intelligent».

- **Referencias exactas** (aprobadas). Se ve y se mueve igual; ante cualquier duda, mandan ellas:
  - El eclipse, la transformación y la vuelta: **`docs/referencias/giro-tinta.html`** (Three.js r128 desde CDN y un mapa de ejemplo; aquí, Three.js de npm y el mapa real de cada proceso).
  - La respiración del eclipse en reposo: **`docs/referencias/esfera-respira.html`**. De ella solo se toma lo que su shader marca con «RESPIRA» y sus valores; el resplandor, la cámara, el tamaño y las fuentes son los de la escena.
  - Todo lo demás (menú, mapa, escena viva, bucle, resumen): **`docs/referencias/scila-intelligent-prototipo.html`**. De él solo se descarta lo de pruebas (modo `#prueba`, `window.__dbg`, el aviso «Prototipo» y Three.js desde CDN).
- Antetítulo: `02 — SCILA INTELLIGENT`
- Titular: **Explora cómo podría transformarse tu empresa.** Sin subtítulo. Con el mapa formado, debajo aparece en `lavanda` el proceso elegido («Atención al cliente» o «Tu idea: «…»»).
- Fondo `negro`: enlaza sin costura con «Qué hacemos» y con el contacto.

**El eclipse** (`escena3d.ts`, `sombreadores.ts`)
- Centrado en el escenario en reposo. Bola de radio 112 px a 1440 (el 20 % del alto en reposo, entre 92 y 112) y 74 px por debajo de 620 px. Es un disco oscuro que escribe profundidad (tapa la tinta que pasa por detrás) bajo un plano con la corona (`FRAGMENTOS_ECLIPSE`, el `FS_ECL` de la referencia), que se suma: anillo nítido violeta → cian → azul, un brillo blanco que gira despacio, resplandor suave alrededor y un reflejo horizontal debajo. El grosor del anillo late despacio y, en reposo, toda su luz respira (ver abajo).
- **Respiración en reposo** (lo que el shader marca con «RESPIRA»): toda la luz sube y baja de intensidad, despacio y sin apagarse nunca (el anillo, el halo, el borde interior y el reflejo del suelo); arriba del todo, la esfera se ilumina además por todo su borde. Una respiración cada 4,2 s.
  - Uniforms `uRes` (0 a 1: 0,5 − 0,5·cos(2π·t/4,2)), `uBajo` (0,35), `uAlto` (1,65) y `uEsf` (0,6), con los valores en `RESPIRA` (`coreografia.ts`). k = mix(uBajo, uAlto, uRes) (en el shader, `luz`) multiplica la parte nítida del anillo, el halo suave con (0,5 + 0,6·k), el borde interior con (0,4 + 0,6·k) y el término exp(d·70), y el reflejo. El brillo que gira va por (0,6 + 0,8·uRes) y dentro del disco se suma tinte·(pow(1−z, 2,5)·0,45 + pow(1−z, 8)·0,5)·uRes·uEsf.
  - Solo en reposo (`Respiracion`, en `coreografia.ts`): al transformarse se funde en 0,5 s con la luz de siempre, y al volver al reposo entra igual de suave, desde k = 1 y subiendo. Lo funde un quinto uniform, `uRespira` (0, la luz de siempre; 1, entera), porque con las fórmulas tal cual k = 1 no es la luz de siempre: el halo queda al 110 % y la esfera con un 30 % de su brillo extra (hasta 67 niveles de diferencia). Medido en el shader con valores al azar: con `uRespira` = 0, idéntico al de antes en 8 bits (0 píxeles distintos), así que la transformación, el mapa y la vuelta no cambian; con 1, idéntico a la referencia.
  - Su reloj solo avanza con la sección en pantalla y, como los de la transformación, cuenta como mucho 50 ms por cuadro: con los cuadros largos del principio de la transformación (montar el mapa y la tinta), el fundido va a su ritmo (0,47 s a 1440; 0,8 s de reloj real a 390 en la prueba). Con movimiento reducido no respira: `uRes` fijo en 0,5 (k = 1), `uRespira` en 0 y ningún repintado más.
- Resplandor `UnrealBloomPass` (0,9; 0,55; 0,09) de la referencia, con la intensidad dividida entre 3: desde la r128 de la referencia, Three.js la multiplica por 3 al componer el bloom (y ya no la pondera por su alfa); así suma lo mismo. Composición con 8 bits por canal, como allí.
- Pase final de película: grano, viñeta y una ligera aberración. Allí el escenario es una caja; aquí se funde con la sección, así que el fondo `negro` no cambia (la viñeta y el grano solo tocan la luz) y la luz se apaga en los 48 px anteriores a los bordes del lienzo que no coinciden con los de la pantalla: sin rectángulo ni costura (medido: 0 niveles).
- Cámara en perspectiva (FOV 35°) a DZ = (H/2)/tan(fov/2), con H el alto del escenario: de frente, el plano z = 0 coincide con los píxeles. Su eje pasa por el centro del eclipse aunque no sea el del lienzo (`setViewOffset`).

**Menú**
- Bajo el eclipse, un bloque centrado con el contenido alineado a la izquierda: «Atención al cliente», «Gestión de citas» y «Tareas administrativas» como texto (botones reales, sin caja; se encienden con el cursor o el foco).
- «···» (con `aria-expanded`) despliega Documentación, Ventas y Procesos internos en una segunda columna desde 860 px; por debajo, debajo de los tres primeros. Abierto, sus puntos se juntan en una raya.
- El cuadro de texto de cristal (`campo`) con «¿Qué te gustaría automatizar?» y el botón de enviar dentro (de 3 a 80 caracteres).

**Transformación** (9,6 s; no se puede saltar; `coreografia.ts`, `particulas.ts`)
- Tinta: 55.000 partículas (28.000 por debajo de 620 px), un `THREE.Points` con `ShaderMaterial` (`VERTICES_PARTICULAS` y `FRAGMENTOS_PARTICULAS`: el `V_PART` y el `F_PART` de la referencia, sin cambios). La posición de cada una se calcula entera en el shader como función del tiempo `uT`, sin integrar cuadros: se puede saltar o rebobinar a cualquier instante.
- Salen del borde de la luz del eclipse y forman un disco de tinta inclinado que gira alrededor de la bola mientras esta se encoge (`bola(t)`: la misma cuenta en el shader y en JavaScript). A los 3,4 s el disco se endereza y se abre en órbitas, y cada partícula aterriza en su sitio del mapa real.
- Destinos reales: un anillo alrededor del orbe de cada nodo y puntos sobre la curva de cada conexión (`getPointAtLength` del trazado SVG, muestreado en 64 tramos). Aterrizan por el nivel de su nodo en el flujo (0,3 s por nivel, `tNodo()`); entonces aparece el nodo HTML y, con sus dos nodos ya a la vista, la conexión se dibuja con su animación de siempre. Un 20 % son de ambiente: se alejan y se apagan.
- En la referencia el mapa rodea al eclipse; aquí está a un lado (a la izquierda en escritorio, arriba en móvil). Por eso los destinos se miden desde el centro del mapa y el disco viaja del eclipse a ese centro mientras se abre (con la misma curva): el disco sale completo, como allí, y las órbitas caben en el escenario. Sin esto salía una media luna y la tinta se iba fuera.
- Durante la transformación el lienzo sobresale 96 px por encima del escenario (por detrás del titular) para que las órbitas no se corten; al terminar vuelve a su tamaño en el mismo cuadro.
- La cámara gira y se acerca un poco y a los 6 s queda exactamente de frente (si no, la tinta no cuadra con los nodos). El eclipse se apaga entre los 5 y los 6,6 s; la escena viva se abre a los 8,6 s.
- Con el mapa formado, la tinta posada se queda debajo, tenue (22 %).
- La vuelta («Probar otra idea», 2,6 s): la tinta que queda se apaga, el mapa se funde y el eclipse reaparece (escala de 0,86 a 1).
- Al empezar (y al volver), si el escenario no se ve entero, la página se desplaza para enseñarlo.

**Mapa** (`disposicion.ts`, `mapa.ts`)
- Escritorio (escenario ≥ 1160 px): mapa vertical a la izquierda; el camino alternativo, a la izquierda del tronco, con el nombre de cada rama. A su derecha, la columna de indicaciones y la zona de la escena.
- Móvil y tableta (< 1160 px): franja horizontal compacta arriba (solo iconos; los extremos a 16 px del borde) y la escena debajo.
- Nodos: botones de cristal (`vidrio`) con icono; el activo con halo `cian` y un latido, lo recorrido en `cian` tenue; una señal de luz recorre la conexión al pasar de un paso a otro.
- Pulsar un nodo salta a ese momento (cambiando de ejemplo si hace falta) y muestra su explicación junto al nodo; se cierra con la ×, Escape o un clic fuera, y el foco vuelve al nodo.

**Escena viva** (`motor.ts`, `acciones.ts`)
- **Sin cajas ni paneles, sin líneas ni cometas**: los elementos (burbujas, calendario, ficha, documento, tareas, responsables) aparecen en el espacio; los mensajes, como un popup con un pequeño rebote y una onda de luz.
- La conexión entre un nodo y su elemento se muestra solo con **luz compartida**: los dos destellan a la vez y lo del paso activo mantiene un halo `cian`. Al cambiar de paso, la indicación del anterior se desvanece y lo ya ocurrido se atenúa.
- **Bucle automático sin controles**: en cada proceso, el ejemplo del camino principal, pausa de ≈3 s, fundido, el del camino alternativo, y vuelta a empezar. Rótulo inferior (`aria-live`): «Ejemplo X de 2 · <rama> — Paso N de M · <nodo>» y la nota de datos ficticios.
- El motor tiene su propio reloj (solo avanza con la escena en pantalla). Saltar a un paso reconstruye la escena al instante aplicando los pasos anteriores.
- Dentro de la escena las medidas usan `box-sizing: content-box`, como el prototipo: sus anchos (burbujas, tareas…) dependen de ello.

**Los seis procesos** (`datos.ts`) y **sus doce ejemplos** (`escenarios/`)
- Cada proceso: nombre, beneficio, los nombres de sus dos ejemplos y el mapa (nodos y enlaces, `EsquemaMapa`). Se validan con Zod al compilar.
- Los ejemplos son **datos tipados** (`escenarios/tipos.ts`): pasos con sus acciones y su segundo de inicio. El contenido (mensajes, nombres, horas, datos ficticios) vive ahí; la forma y el movimiento de cada pieza, en `acciones.ts`. Textos y datos, tal cual el prototipo.
- Texto libre: se elige la demostración más parecida por palabras clave (al principio de palabra: «inventario» no es una venta); si ninguna encaja, las tareas administrativas con el texto del visitante como tarea.

**Resumen final**
- «Así podría funcionar tu automatización», el beneficio del proceso, la nota de datos ficticios, «Estudiar esta automatización ↗» (va al contacto) y «Probar otra idea» (vuelve al eclipse; el foco pasa al primer tema).

**Accesibilidad**
- Todo funciona con teclado y con el foco `violeta` visible. Avisos `aria-live` al elegir, al formarse el mapa y al cambiar de ejemplo; la escena es decorativa (`aria-hidden`) y lo importante está en el rótulo y en las explicaciones de los nodos.
- Con `prefers-reduced-motion`: sin partículas ni transformación; un fundido sencillo del eclipse al mapa (1 s, y al revés al volver). El eclipse se dibuja quieto y no respira.
  - Al terminar el fundido se abren la escena viva y el rótulo, y la demostración empieza 0,7 s después, como sin movimiento reducido (lo hace `Fundido`, en `coreografia.ts`).
  - Cada elemento aparece ya en su estado final, sin movimiento ni señal por las conexiones, y el bucle sigue.
  - Comprobado con «Atención al cliente» y «Gestión de citas» a 1440 y 390: la escena final del primer ejemplo es la misma que sin movimiento reducido, pieza a pieza (posición, tamaño, opacidad y texto).

**Fase A — sin IA**
- Los procesos y sus ejemplos son fijos. Se presentan como ejemplos con datos ficticios, nunca como resultados reales.
- El esquema del mapa (`esquema.ts`) es el mismo para la fase A y la B.
- El almacén guarda lo explorado (tema o texto libre, proceso, mapa y sesión) cuando el mapa ya está formado, y el formulario de contacto lo adjunta al lead; el texto libre rellena «¿Qué proceso te gustaría automatizar?».
- Coste cero.

**Fase B — con Claude (solo cuando se autorice)**
- Los temas y sus mapas siguen siendo fijos (no gastan tokens). Claude solo interviene con el texto libre, para generar el mapa.
- Ruta de servidor `/api/discovery`. La clave `ANTHROPIC_API_KEY` vive solo en el servidor, nunca en el cliente.
- Claude devuelve JSON estructurado (nodos y enlaces del mapa, con el mismo `EsquemaMapa`, más una propuesta preliminar breve), validado con Zod antes de dibujarse. Su escena usaría el panel de tareas, como el texto libre de la fase A.
- **Instrucciones del sistema:**
  - Hacer preguntas útiles sobre el proceso.
  - No prometer ahorros, porcentajes ni plazos concretos.
  - No inventar integraciones que no se han mencionado.
  - Responder en español.
- **Límites:** máximo de turnos por sesión, limitación de peticiones por IP y `max_tokens` bajo.
- **Registro de consumo:** cada llamada envía al panel `clientes.scilaai.com` el modelo, los tokens de entrada y salida, el coste calculado y el identificador de sesión. Va a un endpoint protegido con secreto compartido (`PANEL_INGESTA_URL`, `PANEL_INGESTA_SECRET`) y aparece en `/consumo` como módulo "Web · Discovery". Si el panel no responde, la experiencia del visitante no se interrumpe.
- **Privacidad:** al activar la fase B hay que actualizar la política de privacidad, porque el texto libre se enviará a un proveedor de IA.

### 04 · Contacto (`#contacto`)

- Antetítulo: `HAGAMOS ALGO INTELIGENTE`
- Titular: **Cuéntanos qué te gustaría dejar de hacer manualmente.**
- Texto: Explícanos qué necesita tu empresa. Nosotros estudiaremos cómo convertirlo en una solución inteligente a medida.
- **Campos (solo cuatro):** Nombre · Empresa (opcional) · Correo electrónico · ¿Qué proceso te gustaría automatizar?
- Botón: «Encontrar mi solución ↗». Tras enviar, se muestra una confirmación elegante.
- Si el visitante ha usado Scila Intelligent, el mapa y el identificador de sesión se adjuntan al lead.
- Destino: correo + CRM del panel. Validación con Zod en servidor y protección anti-spam (campo trampa y límite por IP).
- **Correo:** el único es **info@scilaai.com**. Es el visible en toda la web y en los textos legales, el del ejercicio de derechos y el que envía y recibe los mensajes del formulario. No usar ninguna otra dirección.
- Debajo del formulario va el correo directo: info@scilaai.com
- Necesita casilla de aceptación de la política de privacidad.

### 05 · Pie

- "Scila AI" — Inteligencia diseñada a medida.
- © año actual, Scila AI.
- Enlaces: Privacidad · Aviso legal · Cookies · Contacto.
- **Cookies y analítica:** la web no usa cookies ni analítica, y no lleva aviso de cookies. El código está preparado para Umami autoalojado y sin cookies (se activa con dos variables al compilar: paso 8 de `docs/despliegue.md`), pero antes de activarlo hay que actualizar la política de privacidad y la de cookies, que hoy dicen que no se miden las visitas. Si algún día se añaden cookies no técnicas, habrá que poner un aviso con Aceptar / Rechazar / Configurar, las tres con la misma visibilidad.
- **Textos legales:** viven en `docs/legal/*.md` y toman los datos de la empresa de `src/lib/empresa.ts` con marcas como `{{TITULAR}}` (una marca desconocida rompe la compilación). Nunca inventar datos: preguntar.
  - Los datos legales ya están: titular (SCILA ARTIFICIAL INTELLIGENCE, S.L.), denominación completa, nombre comercial, CIF, domicilio social, correo y teléfono. El nombre comercial es «ScilaAI», sin espacio (confirmado por la empresa), y solo se usa en los textos legales; en el resto de la web, la marca sigue siendo «Scila AI».
  - **La inscripción en el Registro Mercantil sigue en trámite.** Hoy pone «En trámite de inscripción en el Registro Mercantil de Murcia» (`datosRegistrales`). Cuando se tenga, sustituirlo por tomo, folio, hoja e inscripción, y actualizar `fechaActualizacion`.
  - El teléfono (641 42 97 38) solo aparece en el aviso legal y en la política de privacidad. No añadirlo en ninguna otra parte de la web sin preguntar.
  - La política de privacidad nombra como encargados del tratamiento a Hostinger (alojamiento) y a IONOS (correo, hasta la migración a Hostinger: ver *Despliegue*). Hay que actualizarla si cambia alguno, si se conecta el CRM del panel, si se activa la analítica o si se activa la fase B de Scila Intelligent.

---

## Forma de trabajar

- **Paso a paso.** Se trabaja una fase cada vez. Al terminar una fase:
  - Parar.
  - Resumir lo hecho en español.
  - Esperar confirmación antes de seguir.
- **Explicar el porqué** de las decisiones técnicas, en español y de forma breve.
- **Verificación visual obligatoria.** Tras cada cambio visual, hacer capturas con Playwright a 1440 px y a 390 px, revisarlas y corregir antes de dar algo por terminado.
- `npm run build` debe pasar sin errores antes de cerrar cualquier fase.
- **No hacer push, no crear repos en GitHub y no desplegar sin permiso expreso.** La cuenta de GitHub es `scilasystems-maker`.
- **No meter claves reales en el código.** Las variables se documentan en `.env.example`.
- **Rendimiento:**
  - Objetivo Lighthouse ≥ 90 en móvil en todas las categorías. El SEO se mide en `https://scilaai.com`: en `localhost` y en el dominio de pruebas da 66 por el `noindex`, y es lo esperado.
  - Los efectos pesados se cargan de forma diferida y solo en la sección que los usa.

@AGENTS.md
