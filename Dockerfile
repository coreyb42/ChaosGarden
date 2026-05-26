# Base stage for both development and production
FROM node:20-alpine AS base
WORKDIR /app
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# Development stage
FROM base AS development
COPY src/package.json src/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install
COPY src/ .
EXPOSE 3000
CMD ["pnpm", "dev"]

# Production dependencies stage
FROM base AS prod-deps
COPY src/package.json src/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod

# Production build stage
FROM base AS build
COPY src/package.json src/pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install
COPY src/ .
RUN pnpm build

# Production stage
FROM base AS production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY src/package.json .
EXPOSE 3000
CMD ["pnpm", "start"] 