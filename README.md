# scilaai.com

Web de **Scila AI**: agentes de IA para negocios (Hermes en WhatsApp, llamadas y a medida), SEO, redes sociales y webs 3D. Reglas y mapa de la web en [CLAUDE.md](CLAUDE.md); diseño en [docs/DESIGN.md](docs/DESIGN.md); chat de IA en [docs/chat-ia.md](docs/chat-ia.md); análisis y cambios en [docs/ANALISIS-Y-CAMBIOS.md](docs/ANALISIS-Y-CAMBIOS.md).

**Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Zod · nodemailer

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

Variables de entorno: copia `.env.example` como `.env.local`. Todas son opcionales en desarrollo: sin SMTP el formulario escribe en la consola y sin IA el chat contesta con respuestas preparadas.

## Despliegue

VPS de Hostinger con EasyPanel a partir del `Dockerfile` (Node 24, salida `standalone`). El contenedor escucha en el puerto `3000` y las variables se definen en EasyPanel. Guía: [docs/despliegue.md](docs/despliegue.md).

```bash
docker build -t scilaai-web .
docker run --rm -p 3000:3000 scilaai-web
```
