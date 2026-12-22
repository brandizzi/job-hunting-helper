# One image for both servers. By default it runs the API; for the UI, run:
#   docker run -e PORT=3000 -e HEALTH_PATH=/ <image> node web/frontend/server.js

FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:26-slim AS backend-dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN npm ci --omit=dev --workspace backend

FROM node:26-slim
WORKDIR /app
# HOSTNAME makes Next.js listen on every interface of the container.
ENV NODE_ENV=production PORT=3001 HOSTNAME=0.0.0.0 HEALTH_PATH=/api/health
COPY LICENSE package.json ./
COPY --from=backend-dependencies /app/node_modules node_modules
COPY backend/package.json backend/
COPY --from=build /app/backend/dist backend/dist
COPY --from=build /app/frontend/.next/standalone web
COPY --from=build /app/frontend/.next/static web/frontend/.next/static
USER node
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}${process.env.HEALTH_PATH}`).then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "backend/dist/main.js"]
