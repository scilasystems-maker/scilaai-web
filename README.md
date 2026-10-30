# scilaai.com

Web corporativa de **Scila AI**: una única página que explica qué hacemos y recoge qué quiere automatizar cada empresa. Las reglas de diseño, contenido y forma de trabajar están en [CLAUDE.md](CLAUDE.md).

**Stack:** Next.js 16 (App Router) · TypeScript estricto · Tailwind CSS 4 · Motion · GSAP · Zod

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
