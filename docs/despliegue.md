# Guía de despliegue de scilaai.com

Esta guía explica, paso a paso, cómo publicar la web en el VPS de Hostinger con EasyPanel. No hace falta saber de servidores: basta con seguir los pasos en orden.

**Cómo funciona.** EasyPanel descarga el código desde GitHub, construye la web con el `Dockerfile` del repositorio y la pone en marcha. Su proxy recibe las visitas que llegan al dominio, se encarga del certificado HTTPS y se las pasa a la web por el puerto **3000** del contenedor. No hay que abrir puertos ni instalar nada más.

> Los nombres de los botones de EasyPanel están en inglés y pueden cambiar un poco según la versión. Si alguno no coincide, busca el más parecido.

**Estado actual (1 de noviembre de 2026).** La web está publicada en **https://scilaai.com**, su única dirección oficial, sin `www`. El DNS sigue en IONOS, con `scilaai.com` y `www.scilaai.com` apuntando al VPS, y EasyPanel gestiona el certificado de Let's Encrypt. El mismo contenedor responde a tres direcciones:

| Dirección | Qué hace |
|---|---|
| `https://scilaai.com` | La web real. Es la única que indexan los buscadores. |
| `https://www.scilaai.com` | Redirección 301 a `https://scilaai.com`, con la ruta y los parámetros. |
| `https://scilaai-web-web.hrt9si.easypanel.host` | Dominio de pruebas: funciona igual, pero fuera de los buscadores. |

Para comprobarlo después de un despliegue: *Comprobar los tres dominios*, más abajo.

---

## Antes de empezar

Ten a mano:

- **Acceso a hPanel de Hostinger** (dominio y VPS).
- **La IP del VPS.** En hPanel: *VPS* → tu servidor → en el resumen aparece la dirección IPv4 (cuatro números separados por puntos).
- **Acceso a EasyPanel.** Desde hPanel (botón para gestionar el panel del VPS) o en `http://IP-DEL-VPS:3000`.
- **El repositorio:** [github.com/scilasystems-maker/scilaai-web](https://github.com/scilasystems-maker/scilaai-web) (privado), rama `main`.
- **La contraseña del buzón `info@scilaai.com`**, que es el que envía los mensajes del formulario. Hoy el correo de scilaai.com está en IONOS: su servidor de salida (SMTP) es `smtp.ionos.es` y el puerto, `465`.

> **Hoy el dominio y el correo siguen en IONOS.** Está previsto pasarlos a Hostinger: los pasos 6 a 8 dan por hecho que el dominio ya está allí. Mientras tanto, el formulario envía por el SMTP de IONOS (`smtp.ionos.es`). Cuando se migre:
>
> 1. Cambia `SMTP_HOST` a `smtp.hostinger.com` en EasyPanel (**Environment**) y pulsa **Deploy**. Cámbialo también en el paso 3 de esta guía y en `.env.example`.
> 2. En la política de privacidad (`docs/legal/privacidad.md`), sustituye IONOS por Hostinger como proveedor de correo. Actualiza la fecha de los textos legales (`fechaActualizacion` en `src/lib/empresa.ts`) y vuelve a desplegar.

---

## Paso 1 · Dar acceso a EasyPanel al repositorio privado

Como el repositorio es privado, EasyPanel necesita un permiso de lectura (un *token* de GitHub).

1. En GitHub, con la cuenta `scilasystems-maker`: foto de perfil → **Settings** → **Developer settings** → **Personal access tokens** → **Fine-grained tokens** → **Generate new token**.
2. Rellena:
   - **Token name:** `EasyPanel`.
   - **Expiration:** un año, por ejemplo. Apúntate la fecha: cuando caduque habrá que crear otro.
   - **Repository access:** *Only select repositories* → `scilaai-web`.
   - **Permissions** → *Repository permissions* → **Contents: Read-only**.
3. Pulsa **Generate token** y copia el token (empieza por `github_pat_`). GitHub solo lo enseña una vez.
4. En EasyPanel: **Settings** → apartado **GitHub** → pega el token y guarda.

> Si EasyPanel no consigue leer el repositorio con ese token, crea uno de tipo *classic* (en la misma pantalla de GitHub, *Tokens (classic)*) con el permiso `repo`.

---

## Paso 2 · Crear el proyecto y el servicio de la web

1. En EasyPanel, **Create Project** → nombre: `scilaai`.
2. Dentro del proyecto: **+ Service** → **App** → nombre: `web`.
3. Pestaña **Source** → **GitHub**:
   - **Owner:** `scilasystems-maker`
   - **Repository:** `scilaai-web`
   - **Branch:** `main`
   - **Build path:** `/`
   - Guarda.
4. Pestaña **Build** → elige **Dockerfile** (archivo: `Dockerfile`) y guarda.

---

## Paso 3 · Variables de entorno

En la pestaña **Environment** del servicio `web`, pega esto y rellena los valores:

```env
SMTP_HOST=smtp.ionos.es
SMTP_PORT=465
SMTP_USER=info@scilaai.com
SMTP_PASS=contraseña-del-buzón
CONTACTO_DESTINO=info@scilaai.com
```

| Variable | Qué es |
|---|---|
| `SMTP_HOST` | Servidor de correo saliente: hoy, el de IONOS. Tras la migración a Hostinger, `smtp.hostinger.com`. |
| `SMTP_PORT` | `465` (conexión cifrada SSL). Usa `587` solo si tu proveedor lo pide. |
| `SMTP_USER` | Buzón que envía los mensajes del formulario: `info@scilaai.com`, el único correo de la empresa. También es el remitente. |
| `SMTP_PASS` | Contraseña de ese buzón. Solo vive en EasyPanel, nunca en el código. |
| `CONTACTO_DESTINO` | A dónde llegan los mensajes del formulario: `info@scilaai.com`. |

Guarda. Las variables de Umami (analítica) se añaden en el paso 8. `ANTHROPIC_API_KEY` no hace falta todavía: es para la IA de la demostración de Scila (fase 2), que aún no está activada. Sin ella, la demostración funciona con sus trabajos preparados. `PANEL_INGESTA_*` no la usa la web nueva.

> **Importante:** sin las variables SMTP, la web funciona pero el formulario de contacto da error al enviar. Así ningún mensaje se pierde sin que nadie se entere.

---

## Paso 4 · Primer despliegue

1. Pulsa **Deploy** (arriba, en el servicio `web`).
2. Abre los registros de la compilación. La primera vez tarda unos minutos: instala dependencias y compila la web.
3. Cuando termine, el servicio debe aparecer en verde (en marcha).

---

## Paso 5 · Probar en el dominio de pruebas

Antes de tocar scilaai.com, comprueba que todo funciona en una dirección provisional.

1. Pestaña **Domains** del servicio. EasyPanel suele crear un dominio de pruebas automático que termina en `.easypanel.host`. Si no aparece, usa un subdominio propio, por ejemplo `pruebas.scilaai.com`. Para eso, crea en Hostinger un registro **A** con nombre `pruebas` que apunte a la IP del VPS (cómo hacerlo: paso 6) y añádelo en EasyPanel como en el paso 7.
2. Comprueba que el puerto del dominio es **3000**.
3. Abre la dirección y revisa:
   - [ ] La portada carga y las secciones se ven bien (también en el móvil).
   - [ ] Scila Intelligent: elige un proceso; la esfera se transforma en el mapa y la escena reproduce sus dos ejemplos.
   - [ ] El formulario envía y el mensaje llega a `info@scilaai.com`. Mira también la carpeta de spam. Al pulsar «Responder», el correo debe ir a la dirección que escribiste en el formulario.
   - [ ] Las páginas `/privacidad`, `/aviso-legal` y `/cookies` se abren.
   - [ ] Una dirección inventada (por ejemplo, `/prueba`) muestra la página «Esta página no existe».

> El dominio de pruebas actual es `https://scilaai-web-web.hrt9si.easypanel.host` y se queda para probar cosas. Se sirve con la cabecera `X-Robots-Tag: noindex, nofollow` y con un `robots.txt` que lo bloquea (`Disallow: /`), así que no entra en Google. Los enlaces para compartir, el sitemap y la dirección «oficial» de cada página apuntan siempre a `https://scilaai.com`.
>
> El formulario funciona de verdad también aquí: lo que envíes llega a `info@scilaai.com`.

---

## Paso 6 · Apuntar scilaai.com al VPS (DNS en Hostinger)

> **Ya hecho en IONOS.** Hoy `scilaai.com` y `www.scilaai.com` apuntan al VPS desde el DNS de IONOS. Estos pasos quedan para cuando el dominio pase a Hostinger.

Un dominio recién llegado a Hostinger apunta a una página de aparcamiento. Hay que cambiarlo para que apunte al VPS.

1. En hPanel: **Dominios** → `scilaai.com` → **DNS** (registros DNS / zona DNS).
2. Busca el registro de tipo **A** con nombre **@**. Trae una IP de aparcamiento de Hostinger. **Edítalo** y pon la **IP del VPS**.
3. Registro de **www**:
   - Si es de tipo **A**, cámbialo también a la IP del VPS.
   - Si es un **CNAME** que apunta a `scilaai.com`, déjalo como está.
4. Si hay registros **AAAA** (direcciones IPv6) para `@` o `www` que apuntan al aparcamiento, **bórralos**. Si no, algunos visitantes seguirían viendo la página de aparcamiento.
5. **No toques** los registros **MX**, ni los **TXT** (SPF, DKIM) ni los **CNAME** del correo. Son los del buzón.

El cambio tarda desde unos minutos hasta unas horas en llegar a todo el mundo. Para comprobarlo, abre PowerShell y escribe:

```powershell
nslookup scilaai.com
```

Cuando la respuesta muestre la IP del VPS, pasa al paso 7.

---

## Paso 7 · Añadir scilaai.com en EasyPanel con HTTPS

> **Ya hecho.** `scilaai.com` y `www.scilaai.com` están en **Domains**, con su certificado de Let's Encrypt. El dominio de pruebas sigue ahí también.

1. En el servicio `web` → **Domains** → **Add Domain**:
   - **Host:** `scilaai.com`
   - **HTTPS:** activado
   - **Port:** `3000`
   - **Certificate resolver:** escribe **`letsencrypt`** a mano. EasyPanel no lo rellena solo y, sin él, no se crea el certificado.
2. Repite con **Host:** `www.scilaai.com` (mismos datos). La web redirige automáticamente `www.scilaai.com` a `scilaai.com` con un 301.
3. Espera uno o dos minutos y abre `https://scilaai.com`. Debe aparecer el candado del navegador.
4. Abre `https://www.scilaai.com`: debe llevarte a `https://scilaai.com`.

> Si el certificado no aparece, casi siempre es porque el DNS aún no apunta al VPS (vuelve al paso 6) o porque falta `letsencrypt` en el certificate resolver.

---

## Paso 8 · Instalar Umami (analítica sin cookies) y conectarlo

Umami cuenta las visitas sin cookies y sin datos personales. Por eso la web no necesita aviso de cookies.

> **Antes de activarlo**, hay que actualizar la política de privacidad y la de cookies (`docs/legal/`): hoy dicen que la web no mide las visitas.

### 8.1 · Instalarlo

1. En Hostinger, crea un registro **A** con nombre `analitica` que apunte a la **IP del VPS** (como en el paso 6).
2. En EasyPanel, dentro del proyecto `scilaai`: **+ Service** → **Templates** → busca **Umami** → créalo. La plantilla instala Umami y su base de datos.
3. En el servicio de Umami → **Domains**: añade `analitica.scilaai.com` con HTTPS activado y `letsencrypt` escrito en el certificate resolver. El puerto lo trae la plantilla; no lo cambies.
4. Abre `https://analitica.scilaai.com`. El usuario inicial de Umami es `admin` y la contraseña, `umami`. **Cámbiala nada más entrar** (*Settings* → *Profile*).

### 8.2 · Dar de alta la web en Umami

1. En Umami: **Settings** → **Websites** → **Add website**.
   - **Name:** `Scila AI`
   - **Domain:** `scilaai.com`
2. Guarda, entra en la web recién creada y copia su **Website ID**. Es un código largo con guiones, del tipo `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.

### 8.3 · Conectar la web con Umami

1. En EasyPanel, servicio `web` → **Environment**, añade:

   ```env
   NEXT_PUBLIC_UMAMI_URL=https://analitica.scilaai.com
   NEXT_PUBLIC_UMAMI_WEBSITE_ID=el-website-id-copiado
   ```

2. Pulsa **Deploy**. Estas dos variables se graban en la web **al compilar**: si se añaden o se cambian, siempre hay que volver a desplegar. El `Dockerfile` las recibe como argumentos de compilación.
3. Comprueba que ha funcionado: abre `https://scilaai.com`, botón derecho → **Ver código fuente de la página** y busca `script.js`. Debe aparecer `https://analitica.scilaai.com/script.js`.
4. En Umami, abre la vista **Realtime** (tiempo real) y visita la web: tu visita aparece en unos segundos.

> Si `script.js` no aparece en el código fuente, EasyPanel no ha pasado las variables a la compilación. Busca en la pestaña **Build** un apartado de argumentos de compilación (*build args*), añade ahí las mismas dos variables y vuelve a desplegar.
>
> La protección de la web (Content-Security-Policy) permite automáticamente la dirección de Umami en cuanto existen estas variables al compilar: no hay que tocar nada más.
>
> Algunos bloqueadores de publicidad bloquean Umami. Es normal que una parte de las visitas no se cuente.

---

## Lista de comprobación antes de publicar

No anuncies scilaai.com hasta tener todo marcado:

- [x] **Datos legales** en `src/lib/empresa.ts`: titular, CIF, domicilio social, correo y teléfono. La inscripción en el Registro Mercantil sigue en trámite: cuando llegue, sustituye «En trámite de inscripción…» (`datosRegistrales`) por tomo, folio, hoja e inscripción, actualiza la fecha de los textos legales y vuelve a desplegar.
- [ ] **`info@scilaai.com` recibe correo.** Es el único correo de la empresa: aparece en la web y en los textos legales, y envía y recibe los mensajes del formulario.
- [ ] **SMTP funcionando:** una prueba desde el formulario llega a `info@scilaai.com`, no cae en spam y «Responder» va al visitante.
- [ ] **Fecha de los textos legales** (`fechaActualizacion` en `src/lib/empresa.ts`) correcta.
- [x] **HTTPS:** candado en `https://scilaai.com` y `www.scilaai.com` redirige a `scilaai.com`.
- [ ] **Los tres dominios** responden como en *Comprobar los tres dominios*.
- [ ] **Móvil:** portada, demostración de Scila y formulario revisados en un teléfono real.
- [ ] *(Opcional)* **Umami** cuenta las visitas, y las políticas de privacidad y de cookies ya lo explican.

## Después de publicar

- El dominio de pruebas se queda en EasyPanel para probar cosas: está fuera de los buscadores. Si algún día se quiere retirar, se borra en la pestaña **Domains**.
- *(Opcional)* En [Google Search Console](https://search.google.com/search-console), añade la propiedad `scilaai.com` (se verifica con un registro TXT en el DNS, que hoy está en IONOS) y envía el sitemap: `https://scilaai.com/sitemap.xml`.

## Comprobar los tres dominios

Después de desplegar, abre PowerShell y ejecuta esto. Se escribe `curl.exe`, no `curl`: en PowerShell, `curl` es otro comando.

```powershell
curl.exe -sI "https://www.scilaai.com/privacidad?prueba=1"
curl.exe -s "https://scilaai.com/robots.txt"
curl.exe -sI "https://scilaai.com"
curl.exe -s "https://scilaai-web-web.hrt9si.easypanel.host/robots.txt"
curl.exe -sI "https://scilaai-web-web.hrt9si.easypanel.host"
```

Qué debe salir, en el mismo orden:

| Comando | Resultado correcto |
|---|---|
| `www.scilaai.com/privacidad?prueba=1` | `301` y `Location: https://scilaai.com/privacidad?prueba=1` |
| `scilaai.com/robots.txt` | `Allow: /`, `Disallow: /api/` y `Sitemap: https://scilaai.com/sitemap.xml` |
| `scilaai.com` | `200` y **sin** `X-Robots-Tag` |
| `robots.txt` del dominio de pruebas | Solo `User-Agent: *` y `Disallow: /` |
| Dominio de pruebas | `200` y `X-Robots-Tag: noindex, nofollow` |

---

## Actualizar la web más adelante

1. Sube los cambios a la rama `main` de GitHub (push).
2. En EasyPanel, servicio `web` → **Deploy**.

Si quieres que se despliegue sola con cada push, activa el despliegue automático del servicio (*Auto Deploy*). Según la versión de EasyPanel, puede pedirte que copies una dirección de *webhook* en GitHub: repositorio → **Settings** → **Webhooks** → **Add webhook**.

Mientras se compila la versión nueva, la anterior sigue en marcha. Al cambiar de una a otra puede haber unos segundos de corte.

---

## Si algo falla

| Qué pasa | Causa probable | Qué hacer |
|---|---|---|
| La compilación falla al empezar | EasyPanel no puede leer el repositorio | Revisa el token de GitHub (paso 1): puede haber caducado. |
| La compilación se corta con «heap out of memory» | Al VPS le falta memoria para compilar | Cierra servicios que no uses o amplía la memoria del VPS (o añade *swap*). |
| «502 Bad Gateway» o «Service unavailable» | El puerto del dominio no es 3000, o la web se ha parado | Revisa el puerto en **Domains** y mira los registros (**Logs**) del servicio. |
| Sale la página de aparcamiento de Hostinger | El DNS aún apunta al aparcamiento (o queda un AAAA) | Repite el paso 6 y espera a que `nslookup` muestre la IP del VPS. |
| No hay candado (HTTPS) | Falta `letsencrypt` o el DNS no apuntaba aún al VPS | Paso 7: escribe `letsencrypt` y vuelve a guardar el dominio. |
| Lighthouse da 66 en SEO | Se ha medido en `localhost` o en el dominio de pruebas, que llevan el `noindex` a propósito | Es lo esperado. El SEO se mide en `https://scilaai.com`. |
| El formulario dice que no se ha podido enviar | Variables SMTP vacías o incorrectas | Mira los **Logs**: «Falta la configuración SMTP» significa variables vacías; un error de autenticación, usuario o contraseña mal. Corrige en **Environment** y pulsa **Deploy**. |
| Umami no cuenta visitas | Variables añadidas sin volver a desplegar, o un bloqueador | Paso 8.3: **Deploy** y comprobación de `script.js`. Prueba sin bloqueador. |

---

## Notas técnicas

**Imagen Docker.** Node 24 en tres etapas (dependencias, compilación y ejecución). Solo contiene el servidor *standalone* de Next.js, se ejecuta con el usuario sin privilegios `node` y escucha en el puerto 3000. No usa nginx porque la web tiene rutas de servidor (el formulario). Los textos legales (`docs/legal/*.md`) entran en la imagen porque las páginas legales se generan a partir de ellos.

**Cuándo se lee cada variable.**

| Variables | Se leen | Si cambian |
|---|---|---|
| `NEXT_PUBLIC_UMAMI_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Al compilar (quedan grabadas en la web) | **Deploy** obligatorio |
| `SMTP_*`, `CONTACTO_DESTINO` | Con la web en marcha | **Deploy** (o reinicio del servicio) |

**Cabeceras de seguridad.** Todas las páginas se sirven con:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy`: cámara, micrófono, geolocalización, pagos, USB y *topics* desactivados
- `X-Frame-Options: DENY` y `frame-ancestors 'none'`: nadie puede mostrar la web dentro de otra
- `Content-Security-Policy`: solo se cargan recursos del propio dominio, más Umami si está configurado

La CSP permite scripts en línea (`'unsafe-inline'`) porque Next.js los inserta en las páginas estáticas. La alternativa (un *nonce* por visita) obligaría a generar cada página en cada visita y la web perdería velocidad. Si algún día se inserta un servicio externo (un vídeo, un calendario de citas, un chat…), hay que añadir su dominio a la CSP en `next.config.ts`. Si no, el navegador lo bloqueará.

**Dirección oficial.** Vive en una sola constante, `URL_SITIO` (`src/lib/sitio.ts`). De ella salen `metadataBase`, las URL canónicas, `og:url`, las imágenes para redes, el sitemap, `robots.txt`, los datos estructurados y las reglas por dominio de `next.config.ts`. Es una constante y no una variable de entorno para que no dependa de lo que haya en EasyPanel al compilar: las reglas de `next.config.ts` quedan grabadas en la compilación.

**Qué hace cada dominio.** La web mira la cabecera `Host`, que el proxy de EasyPanel le pasa tal cual:

- **`scilaai.com`:** la web normal, con `robots.txt` y sitemap.
- **`www.scilaai.com`:** 301 a `scilaai.com`, con la ruta y los parámetros (en `next.config.ts`, con `statusCode: 301`, porque `permanent: true` daría un 308). Una dirección con barra final, como `/privacidad/`, pasa antes por el 308 con el que Next quita la barra y después por el 301: llega al mismo sitio.
- **Cualquier otro** (el dominio de pruebas, la IP del VPS…): la web funciona igual, con `X-Robots-Tag: noindex, nofollow` en todas las respuestas (`next.config.ts`) y un `robots.txt` con `Disallow: /` (`src/app/robots.ts`, que se genera en cada petición porque lee el dominio). Un dominio público nuevo necesita su propia regla o quedará fuera de Google.

El paso de `http://` a `https://` lo hace antes el proxy de EasyPanel (301), así que `http://www.scilaai.com` da dos saltos hasta `https://scilaai.com`. Es normal.

Con `Disallow: /`, Google no entra en el dominio de pruebas y por tanto no llega a leer el `noindex`. Si alguna vez apareciera en Google, hay que quitar el `Disallow: /` de forma temporal, para que lo lea y lo retire.

**Dominio de pruebas.** Nada de la web depende de él: el formulario llama a una ruta relativa (`/api/contacto`), la CSP solo permite `'self'` y los textos legales no lo nombran. Si EasyPanel lo cambia, basta con actualizar esta guía y `CLAUDE.md`, que son los únicos sitios que lo nombran.

**Límite de envíos por IP.** El formulario limita los envíos por IP. Para identificar la IP usa la cabecera `X-Real-IP` que añade el proxy de EasyPanel. El contador vive en memoria: se reinicia con cada despliegue, y es normal.

**IA de la demostración (fase 2).** Aún no está activada. Cuando se active, hará falta `ANTHROPIC_API_KEY`. Antes de publicarla, hay que nombrar al proveedor en la política de privacidad (`proveedorIA` y `transferencias` en `src/lib/empresa.ts`).
