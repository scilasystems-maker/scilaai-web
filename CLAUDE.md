# Web de Scila AI — scilaai.com

Web corporativa de **Scila AI** (escrito siempre así: "Scila AI", con espacio). Es una agencia de Lorca (Murcia) que diseña soluciones de inteligencia artificial a medida para empresas.

Es **una única página**. Su objetivo: que una empresa entienda en pocos segundos qué hacemos, perciba una empresa tecnológica seria y nos cuente qué quiere automatizar.

El mensaje central es **automatización de procesos a medida**. Nunca debe parecer una tienda de chatbots ni de agentes genéricos.

> La meta no es que el visitante piense "qué web tan bonita", sino "esta empresa puede entender mi negocio y crear algo que me sirva".

---

## Stack

- **Next.js** (App Router) + **TypeScript** en modo estricto
- **Tailwind CSS** para estilos; los tokens de diseño se definen una sola vez
- **Motion** (antes Framer Motion) para animaciones
- **Zod** para validar todo lo que entra en las rutas de API y todo lo que devuelve la IA
- **Fuentes:** Sora e Inter mediante `next/font`, servidas desde nuestro propio dominio. Nunca se cargan fuentes desde un CDN externo (RGPD).
- **Sin 3D (Three.js / React Three Fiber)** salvo autorización expresa. Los efectos visuales se hacen con CSS, SVG o canvas ligero.
  - **Excepción autorizada:** la esfera de Scila Discovery es un fragment shader propio de WebGL sobre un rectángulo (sin Three.js ni librerías 3D), siempre que no haga la web lenta: carga diferida al acercarse, pausa fuera de pantalla, densidad de píxel limitada, menos resolución en móvil e imagen fija sin WebGL o con movimiento reducido. Lighthouse móvil medido con ella en producción: rendimiento 94–95. Si una mejora la baja de 90, se simplifica.
- **Despliegue:** VPS de Hostinger con EasyPanel. `output: "standalone"`, Dockerfile multi-etapa con Node (no nginx: la web tiene rutas de servidor). No usar Vercel.
  - Guía paso a paso: `docs/despliegue.md`.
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
| `magenta` | `#E5336E` | **Solo** como resplandor de acento en la esquina inferior derecha de la portada (junto al `rojo`) y en el punto concreto de Discovery: el tinte rosado del borde de la esfera. Nunca en textos, botones ni bordes. |
| `purpura` | `#8B3DFF` | Púrpura eléctrico de la luz de la portada. **Solo** en la luz de la portada, los botones de cristal y la imagen para redes: el resto de la web conserva su paleta. |
| `lavanda` | `#CDBDFF` | Brillos: la línea del cuenco, el halo del núcleo de luz y los bordes de los botones de cristal. Mismas restricciones que `purpura`, más la esfera de Discovery y su luz. |
| `indigo` | `#12125E` | **Solo** el cristal de la esfera de Discovery. |
| `cian` | `#72E1FF` | **Solo** las cintas de luz de la esfera de Discovery y las partículas de su espectáculo y del mapa. Nunca en textos, botones ni bordes. |
| `rojo` | `#FF4538` | **Solo** en el resplandor de la esquina inferior derecha de la portada (nace en el borde y se abre en `magenta`) y en la imagen para redes. Nunca en textos, botones ni bordes. |
| `blanco` | `#F5F5F7` | Titulares y textos importantes. |
| `gris` | `#8E8E9A` | Textos secundarios. |
| `linea` | `rgba(245,245,247,0.08)` | Bordes y separadores sutiles. |

- El violeta se funde suavemente con el azul en degradados muy oscuros.
- No usar el típico degradado morado-azul a pantalla completa. La luz intensa es exclusiva de la portada y vive dentro del cuenco; en el resto de la web el violeta solo aparece en puntos concretos para dar profundidad.
- Comprobar el contraste del texto (mínimo WCAG AA). Detrás de texto blanco, la luz puede ser púrpura saturado (casi no tiene luminancia), pero nunca lavanda ni blanco.
- La imagen para redes (`src/lib/marca/imagenes.tsx`) repite los valores de los tokens: si cambian en `globals.css`, hay que cambiarlos también allí.

### Tipografía

- **Titulares:** Sora, peso 600. Grandes, líneas cortas y mucho espacio alrededor.
- **Textos y botones:** Inter. Los textos secundarios van más pequeños y en `gris`. Nada de párrafos largos.
- Máximo dos familias tipográficas.

### Principios de diseño

- Estética oscura, sofisticada, tecnológica y minimalista. Referentes: la limpieza de Apple y la elegancia de Lamborghini.
- El lujo está en el espacio vacío. Pocos elementos, cada uno con fuerza.
- **Prohibido:** rejillas de tarjetas de servicios, iconos de relleno, fotos de oficinas o de personas con ordenadores, robots e ilustraciones de dibujos animados.
- La tecnología se representa de forma abstracta: luz, partículas, líneas y flujos.
- **Prohibido inventar cifras o pruebas sociales** ("+6k clientes", "96 % de éxito", logos de clientes falsos, testimonios inventados).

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
  - `campo`: el cuadro de texto de Discovery. Discreto como la cápsula, con un filo completo muy tenue para que se lea como campo; el anillo de foco rodea la gota entera.
- Sin `backdrop-filter`, o con transparencia reducida, queda un fondo translúcido más denso.
- Rendimiento: los mapas de refracción se generan cuando el navegador está desocupado, de uno en uno y a media resolución; así no cuentan en la carga (Lighthouse).
- `EfectosCristal.tsx` no toca el HTML de React: escribe sus variables como reglas en una hoja de estilos propia. Cambiar atributos de los botones antes de que la página se hidrate rompería la hidratación. También recoge los cristales que aparecen después (el cuadro de Discovery se descarga al acercarse a la sección).
- Un contenedor con desenfoque o con opacidad (también animada) impide que el cristal vea lo que tiene detrás. Por eso la franja de la navegación es un elemento aparte y la entrada del botón principal se anima en el propio botón.
- Al hacer scroll, la franja oscura de la navegación mantiene el contraste AA de los enlaces; sobre ella la refracción apenas se nota y el cristal se lee por los brillos.
- Los demás botones de la web (formulario, «Hablemos de tu caso» de Discovery, página 404) siguen siendo blancos.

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
- Botón único: «Descubre lo que podemos automatizar ↗». Cristal denso y efecto magnético; sigue siendo el botón más destacado de la portada. Baja hasta Scila Discovery.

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

- Fondo `noche`. Texto a la izquierda y composición gráfica a la derecha.
- Antetítulo: `01 — NUESTRA FORMA DE TRABAJAR`
- Titular: **No necesitas adaptarte a una herramienta. La tecnología debe adaptarse a ti.**
- Texto: Analizamos cómo trabaja tu empresa y diseñamos sistemas de IA que se integran en tus procesos para reducir tareas manuales, ahorrar tiempo y mejorar la operativa.
- Tres pasos:
  - **01. Detectamos** — Identificamos tareas repetitivas y procesos que consumen recursos.
  - **02. Diseñamos** — Creamos una solución de inteligencia artificial adaptada a las necesidades reales del negocio.
  - **03. Automatizamos** — Conectamos la solución con el proceso de trabajo para que pueda funcionar de forma automatizada.
- **Visual:** líneas luminosas que conectan puntos dispersos y se ordenan en un flujo. Se iluminan progresivamente al hacer scroll.

### 03 · Scila Discovery (`#discovery`)

Es la pieza diferenciadora. **No es un chat ni una burbuja flotante**: es una experiencia en la que el visitante explora cómo podría transformarse su empresa.

- Antetítulo: `02 — SCILA INTELLIGENT`
- Titular: **Explora cómo podría transformarse tu empresa.** Sin subtítulo.
- Fondo `negro`: enlaza sin costura con «Qué hacemos» y con el contacto.
- Composición de referencia: `docs/referencias/boceto-discovery.png`.

**La esfera** (referencia: `docs/referencias/esfera-discovery.jpeg`)
- Centrada bajo el titular (≈300 px a 1440, 200 px en móvil): cristal `indigo` oscuro con cintas de luz líquida (`blanco`, `cian`, `lavanda`) plegadas como seda y el borde iluminado en violeta rosado (efecto Fresnel). El interior se mueve siempre, lento y fluido, y responde un poco al ratón.
- Es un fragment shader propio de WebGL 1 (`sombreadorEsfera.ts`, `Esfera.tsx`): la excepción autorizada a la regla de «sin 3D». Los colores salen de los tokens.
- El espectáculo la controla con cuatro valores por fotograma, sin volver a renderizar React: energía, velocidad de giro, contracción y destello.
- Rendimiento: llega con la experiencia cuando la sección está a una pantalla; el shader se compila en otro hilo (`KHR_parallel_shader_compile`); solo dibuja en pantalla y con la pestaña visible, a 30 fps en reposo y con la densidad de píxel limitada (1,5; 1,25 en táctil). Sin aceleración gráfica no arranca (`failIfMajorPerformanceCaveat`).
- Sin WebGL, si se pierde el contexto gráfico o con `prefers-reduced-motion`: la misma esfera como imagen fija (`esfera.webp`, renderizada con el shader en reposo, con transparencia). Si cambia el shader, hay que regenerarla.

**Temas y texto libre**
- Bajo la esfera, en un bloque centrado con el contenido alineado a la izquierda: «Atención al cliente», «Gestión de citas» y «Tareas administrativas» como texto (botones reales, sin caja: se encienden con el cursor o el foco).
- Debajo, «···» (con `aria-expanded`) despliega Documentación, Ventas y Procesos internos. Abierto, sus puntos se juntan en una raya.
- Debajo, el cuadro de texto de cristal (`campo`), muy redondeado, con «¿Qué te gustaría automatizar?» y el botón de enviar dentro (mínimo 3 caracteres). No hay tema «Otro proceso».

**Espectáculo** (~2,5 s; empieza en el mismo fotograma del clic)
1. Absorción: el texto elegido se ilumina y se deshace en luz de izquierda a derecha; un rastro y un polvo de luz vuelan a la esfera.
2. Carga: la esfera viaja a su sitio en el mapa mientras la seda gira cada vez más deprisa, se contrae y brilla, y atrae motas de luz.
3. Explosión: destello, onda expansiva, rayos cortos y un haz de luz hacia cada etapa.
4. Formación: cada etapa se enciende cuando le llega su haz. La esfera, más pequeña, queda como «Sistema inteligente»: en escritorio, en horizontal Entrada (título y canales) → esfera → Acción → Resultado; en móvil, en vertical. Los tres verbos la rodean. Entre etapas, un haz con partículas que fluyen sin parar: entran a la esfera desordenadas y salen procesadas (iguales, brillantes, en `cian`). Con texto libre, el encabezado es «Tu proceso: «…»».
5. Debajo, solo la nota («El mapa representa un ejemplo de flujo. La solución real depende de las herramientas y necesidades de cada empresa.») y dos botones: «Hablemos de tu caso ↗» (va al contacto) y «Explorar otro proceso» (el espectáculo al revés, ~1,3 s).
- Con `prefers-reduced-motion`: sin espectáculo ni partículas; el mapa aparece directamente.
- `espectaculo.ts` calcula cada instante (la esfera y la luz, en un lienzo 2D); el CSS anima etapas y textos según `data-estado` y `data-paso` de la escena.

**Accesibilidad**
- Todo funciona con teclado y con el foco `violeta` visible. Al elegir y al formarse el mapa hay un aviso `aria-live`; el foco pasa al título del mapa y, al volver, al primer tema.

**Fase A — sin IA**
- Cada tema tiene un único mapa de ejemplo (`datos.ts`); el texto libre usa el mapa universal. Se presentan como ejemplos, nunca como resultados reales.
- El esquema del mapa (`esquema.ts`) es el mismo para la fase A y la B.
- El almacén guarda lo explorado (tema o texto libre, mapa y sesión) y el formulario de contacto lo adjunta al lead; el texto libre rellena «¿Qué proceso te gustaría automatizar?».
- Coste cero.

**Fase B — con Claude (solo cuando se autorice)**
- Los temas y sus mapas siguen siendo fijos (no gastan tokens). Claude solo interviene con el texto libre, para generar el mapa.
- Ruta de servidor `/api/discovery`. La clave `ANTHROPIC_API_KEY` vive solo en el servidor, nunca en el cliente.
- Claude devuelve JSON estructurado (nodos y conexiones del mapa, más una propuesta preliminar breve), validado con Zod antes de dibujarse.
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
- Si el visitante ha usado Discovery, el mapa y el identificador de sesión se adjuntan al lead.
- Destino: correo + CRM del panel. Validación con Zod en servidor y protección anti-spam (campo trampa y límite por IP).
- **Correos:** el visible en toda la web y en los textos legales es **info@scilaai.com**. Los mensajes del formulario se envían a **clientes@scilaai.com**.
- Debajo del formulario va el correo directo: info@scilaai.com
- Necesita casilla de aceptación de la política de privacidad.

### 05 · Pie

- "Scila AI" — Inteligencia diseñada a medida.
- © año actual, Scila AI.
- Enlaces: Privacidad · Aviso legal · Cookies · Contacto.
- **Cookies:** la web no usa cookies y no lleva aviso de cookies. La analítica es Umami autoalojado y sin cookies. Si algún día se añaden cookies no técnicas, habrá que poner un aviso con Aceptar / Rechazar / Configurar, las tres con la misma visibilidad.
- **Los textos legales necesitan datos reales de la empresa** (razón social, CIF, domicilio). Nunca inventarlos: preguntar. Viven en `docs/legal/*.md` y los datos de la empresa, en `src/lib/empresa.ts`.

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
  - Objetivo Lighthouse ≥ 90 en móvil en todas las categorías.
  - Los efectos pesados se cargan de forma diferida y solo en la sección que los usa.

@AGENTS.md
