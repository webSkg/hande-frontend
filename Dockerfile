FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS build
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
# Next.js compiles the rewrites and the public sitemap URL during the build.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:8080
ENV NEXT_STANDALONE=1 BACKEND_URL=http://backend:3001
RUN npm run build

FROM base AS app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 BACKEND_URL=http://backend:3001
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/data/site-content.json ./data/site-content.json
USER node
EXPOSE 3000
CMD ["node", "server.js"]
