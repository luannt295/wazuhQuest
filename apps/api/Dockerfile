FROM node:22-alpine AS deps
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/package.json
COPY packages/database/package.json packages/database/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN pnpm install --filter @wazuquest/api... --frozen-lockfile=false

FROM deps AS build
COPY . .
RUN pnpm --filter @wazuquest/database db:generate
RUN pnpm --filter @wazuquest/shared build
RUN pnpm --filter @wazuquest/database build
RUN pnpm --filter @wazuquest/api build

FROM node:22-alpine
WORKDIR /app
RUN corepack enable && apk add --no-cache wget
COPY --from=build /app /app
EXPOSE 4000
CMD ["sh", "-c", "pnpm --filter @wazuquest/database db:generate && pnpm --filter @wazuquest/database db:migrate && pnpm --filter @wazuquest/database db:seed && pnpm --filter @wazuquest/api start"]
