# scilaai.com

Web de **Scila AI**: una única página donde el dueño de un negocio ve a Scila trabajando en un negocio como el suyo y nos pide uno. Las reglas de diseño, contenido y forma de trabajar están en [CLAUDE.md](CLAUDE.md); el diseño, en [docs/DESIGN.md](docs/DESIGN.md).

**Stack:** Next.js 16 (App Router) · TypeScript estricto · CSS propio · GSAP · Zod · nodemailer

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build
```

Variables de entorno: copia `.env.example` como `.env.local` y rellénalo. Nunca se suben claves reales.

## Despliegue

VPS de Hostinger con EasyPanel, a partir del `Dockerfile` (multi-etapa, Node 24 y salida `standalone` de Next.js).

- El contenedor escucha en el puerto `3000`.
- Las variables de `.env.example` se definen en EasyPanel, no dentro de la imagen.

Probar la imagen en local:

```bash
docker build -t scilaai-web .
docker run --rm -p 3000:3000 scilaai-web
```
