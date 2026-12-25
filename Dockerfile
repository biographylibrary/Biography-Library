# syntax=docker/dockerfile:1

FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:20-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SUPABASE_URL=https://placeholder.supabase.co
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY=placeholder-anon-key
ARG NEXT_PUBLIC_APP_URL=http://localhost
ARG NEXT_PUBLIC_SITE_NAME=Biography Library
ARG NEXT_PUBLIC_SITE_URL=

ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_SITE_NAME=$NEXT_PUBLIC_SITE_NAME
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN npm run build

FROM node:20-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Porta non privilegiata: il processo gira come `nextjs`, e un utente non root
# non puo' mettersi in ascolto sotto la 1024 (Docker azzera le capability
# effective quando si cambia USER). Con PORT=80 il server muore all'avvio con
# EACCES, il contenitore esce e nginx risponde 500. La 80 resta esposta
# all'esterno dalla mappatura in deploy.yml: -p 80:3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# ffmpeg converte e divide i file audio importati (lib/server/audio-import.ts).
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates ffmpeg \
  && rm -rf /var/lib/apt/lists/* \
  && addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# sharp (elaborazione delle foto): il pacchetto standalone di Next 13.5 contiene il suo codice
# JavaScript ma non il binario nativo (libvips), che sta in node_modules/@img e che il tracciamento dei
# file non vede. `npm ci` ha installato nello stadio builder i binari della piattaforma di questa
# immagine (Linux x64, glibc): si copiano qui. Senza queste righe la rotta POST
# /api/biography/[id]/media risponde 500 «Could not load the "sharp" module». La prova automatica e'
# .github/workflows/docker-image.yml.
COPY --from=builder --chown=nextjs:nodejs /app/node_modules/@img ./node_modules/@img

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
