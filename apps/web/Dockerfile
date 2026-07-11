FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --filter @wazuquest/web... --frozen-lockfile=false

FROM deps AS build
COPY . .
RUN pnpm --filter @wazuquest/web build

FROM node:22-alpine
WORKDIR /app
RUN corepack enable
COPY --from=build /app /app
EXPOSE 3000
CMD ["pnpm", "--filter", "@wazuquest/web", "start"]
