# Implementation Plan

## Phase 1: Foundation

- Create monorepo, Docker Compose, PostgreSQL, Redis, Prisma, NestJS, Next.js, shared packages, and health checks.

## Phase 2: Authentication

- Implement register, login, refresh, logout, roles, guards, and profile.

## Phase 3: Learning Engine

- Implement paths, chapters, lessons, quizzes, progress, and seed content.

## Phase 4: Game Engine

- Implement XP ledger, rank, streak, freeze, achievements, daily mission, and leaderboard.

## Phase 5: Challenge Engine

- Implement sessions, hints, attempts, dynamic FLAG generation, validation, and audit logs.

## Phase 6: Wazuh Simulator

- Implement decoders, rules, phase output, Monaco editor integration point, and xterm.js terminal command engine.

## Phase 7: Instructor and Admin

- Add classroom progress, report review, content CRUD, and analytics pages.

## Phase 8: Testing and Hardening

- Add unit, integration, and Playwright tests, rate limiting, security checks, and README hardening.

## First Vertical Slice

Register -> Login -> Open learning path -> Complete lesson -> Start challenge -> Use simulator -> Submit FLAG -> Receive XP -> Update streak -> Show dashboard result.
