# syntax=docker/dockerfile:1

# ---- build: produce the static SPA bundle ----
FROM node:26-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# The SPA calls /api on its own origin by default; nginx proxies it to the API.
ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}
RUN npm run build

# ---- runtime: nginx serving static files and proxying /api ----
FROM nginx:stable-alpine AS runtime
# nginx renders templates with envsubst at start-up, so the API upstream is
# configurable at deploy time without rebuilding the image.
ENV API_UPSTREAM=http://api:4000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
