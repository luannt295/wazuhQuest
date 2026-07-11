# WazuQuest Architecture

WazuQuest is a Wazuh-only gamified learning platform. The MVP uses a pnpm/Turborepo monorepo with a Next.js web app, NestJS REST API, Prisma/PostgreSQL persistence, Redis-ready queue architecture, and a simulator-first lab provider.

## Short Analysis

The highest-risk areas are authentication, FLAG validation, XP idempotency, and simulator safety. The implementation therefore keeps all trusted state in the backend, stores refresh tokens and FLAG answers outside the frontend, records XP in a ledger, and runs terminal/lab commands through a whitelist command engine rather than a host shell.

## Components

- `apps/web`: Next.js App Router frontend, dark-mode dashboard, learning map, lesson, challenge, admin, instructor pages.
- `apps/api`: NestJS API under `/api/v1`, Swagger at `/api/docs`, auth, learning, challenge, simulator, progress, admin, and health modules.
- `apps/worker`: BullMQ-ready worker for scheduled streak/daily mission jobs.
- `packages/database`: Prisma schema, generated client, and seed command.
- `packages/shared`: Pure domain logic for XP, rank, FLAG, streak, simulator, and terminal parsing.
- `packages/course-content`: Seedable Wazuh-only course definitions.
- `packages/wazuh-simulator`: Decoder/rule fixtures and simulator wrappers.

## Key Decisions

- Use simulator labs for MVP, behind a `LabProvider` interface so Docker/Kubernetes labs can be added later.
- Use JWT access tokens plus rotating refresh tokens. Refresh tokens are hashed in the database.
- Use a backend FLAG engine with HMAC dynamic flags and validation conditions.
- Use an XP ledger with unique source constraints to prevent duplicate XP.
- Use timezone-aware streak records; frontend login alone does not update streak.

## Assumptions

- Local development runs through Docker Compose.
- Email reset is represented by backend-ready token architecture and UI flow; SMTP delivery can be connected later.
- The first implementation prioritizes the required end-to-end vertical slice, then expands admin/instructor CRUD.
