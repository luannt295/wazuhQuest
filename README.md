# WazuQuest

WazuQuest is a Wazuh-only gamified learning platform combining a learning path, hands-on simulator, CTF-style FLAG submission, XP, ranks, streaks, achievements, instructor views, and admin content management.

## Features

- Next.js App Router web app with dark cyber operations UI.
- NestJS REST API under `/api/v1` and Swagger at `/api/docs`.
- PostgreSQL + Prisma schema for users, roles, content, XP, streaks, FLAGs, classrooms, reports, and simulator fixtures.
- Redis/BullMQ-ready worker for scheduled streak jobs.
- Argon2id password hashing, JWT access tokens, refresh-token persistence, audit logs, and backend-only FLAG validation.
- Wazuh simulator with pre-decoding, decoding, rule matching, alert JSON output, sample decoders, rules, and logs.
- Vertical slice: register, login, open path, complete lesson, start challenge, run simulator, submit FLAG, gain XP, update streak, view dashboard.

## Requirements

- Docker and Docker Compose.
- Optional local Node.js + pnpm if running outside Docker.

## Local Startup

```bash
cp .env.example .env
docker compose up -d --build
```

Open:

- Web: http://localhost:3000
- API health: http://localhost:4000/health
- API readiness: http://localhost:4000/ready
- Swagger: http://localhost:4000/api/docs

## pnpm Commands

```bash
pnpm install
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
pnpm test
pnpm test:e2e
```

## Demo Accounts

Seed password defaults to:

```text
WazuQuest123!
```

Accounts:

- `admin@wazuquest.local`
- `instructor@wazuquest.local`
- `student1@wazuquest.local`
- `student2@wazuquest.local`

## Folder Structure

```text
apps/web                 Next.js frontend
apps/api                 NestJS API
apps/worker              BullMQ-ready worker
packages/database        Prisma schema and seed
packages/shared          XP, FLAG, streak, simulator domain logic
packages/ui              Shared UI package placeholder for extraction
packages/validators      Zod validators
packages/course-content  Course constants
packages/wazuh-simulator Simulator wrapper
labs                     Scenario, logs, rules, decoders, scripts
docs                     Architecture and implementation docs
```

## Security Notes

- User commands are never executed on the host.
- Dynamic FLAGs are generated and validated in the backend.
- Refresh tokens are stored as hashes.
- XP is granted through an idempotent ledger.
- Secrets belong in `.env`, not source control.

## Known Limitations

- The MVP uses `SimulatorLabProvider` behavior, not real per-user Wazuh manager containers.
- Forgot password has UI and architecture placeholders; SMTP delivery is not wired yet.
- Admin and instructor screens are intentionally basic but backed by schema and initial API surfaces.
- Full CRUD validation, report grading workflow, and advanced RBAC can be expanded after the vertical slice.

## Roadmap

1. Harden refresh-token rotation and logout-all-device endpoints.
2. Expand content editor CRUD forms.
3. Add richer terminal command engine with virtual filesystem persistence.
4. Add integration tests against PostgreSQL.
5. Add Playwright end-to-end test for the authenticated vertical slice.
6. Add Docker/Kubernetes lab providers behind the existing lab abstraction.
