# CampusVoice: one container for the API and the web app (Phase 7, report §6.6).
# Build:  docker build -t campusvoice .
# Run:    see docker-compose.yml and DEPLOY.md (needs DATABASE_URL, JWT_SECRET, APP_URL).

# 1. Build the React web app.
FROM node:22-bookworm-slim AS web
WORKDIR /app/src/frontend
COPY src/frontend/package.json src/frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY src/frontend/ ./
# Demo logins stay hidden on a live site unless the build is asked for them.
ARG VITE_SHOW_DEMO_LOGINS=false
ENV VITE_SHOW_DEMO_LOGINS=$VITE_SHOW_DEMO_LOGINS
RUN npm run build

# 2. API with production packages only. The full Debian image is used (not -slim) because it
#    already has the OpenSSL library that Prisma needs, so no system packages are installed.
FROM node:22-bookworm
WORKDIR /app/src/backend
ENV NODE_ENV=production
COPY src/backend/package.json src/backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY src/backend/prisma ./prisma
RUN npx prisma generate
COPY src/backend/src ./src
COPY src/backend/scripts ./scripts
COPY --from=web /app/src/frontend/dist /app/src/frontend/dist

ENV PORT=4000 \
    STATIC_DIR=/app/src/frontend/dist \
    UPLOAD_DIR=/data/uploads \
    MAIL_DIR=/data/mail
RUN mkdir -p /data/uploads /data/mail && chown -R node:node /data
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s \
  CMD node -e "fetch('http://localhost:'+process.env.PORT+'/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
# Applies any new database migrations (never deletes data), then starts the server.
CMD ["npm", "run", "start:prod"]
