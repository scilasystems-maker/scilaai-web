# syntax=docker/dockerfile:1

# Imagen de producción de scilaai.com para EasyPanel.
# Node sirve la web directamente (tiene rutas de servidor), sin nginx.
# Sigue el ejemplo oficial with-docker de Next.js: tres etapas para que la
# imagen final solo contenga el servidor "standalone".

# Node 24 LTS sobre Debian slim (glibc): evita los problemas de Alpine (musl)
# con binarios nativos como sharp, lightningcss o el compilador de Next.js.
FROM node:24-slim AS base
# Sin telemetría anónima de Next.js, ni al compilar ni en ejecución
ENV NEXT_TELEMETRY_DISABLED=1

# 1 · Dependencias: solo se reinstalan si cambia el lockfile
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# 2 · Compilación
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Umami (analítica): sus variables públicas se graban en la web al compilar,
# así que llegan como argumentos de compilación. Vacías = sin analítica.
ARG NEXT_PUBLIC_UMAMI_URL=""
ARG NEXT_PUBLIC_UMAMI_WEBSITE_ID=""
ENV NODE_ENV=production \
    NEXT_PUBLIC_UMAMI_URL=$NEXT_PUBLIC_UMAMI_URL \
    NEXT_PUBLIC_UMAMI_WEBSITE_ID=$NEXT_PUBLIC_UMAMI_WEBSITE_ID
RUN npm run build

# 3 · Ejecución: solo lo imprescindible y con el usuario sin privilegios "node"
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/public ./public

# .next con permisos de escritura para la caché de prerenderizado
RUN mkdir .next && chown node:node .next

# Servidor standalone (solo los node_modules que usa) y archivos estáticos
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000
CMD ["node", "server.js"]
