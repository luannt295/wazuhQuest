# Database Design

The Prisma schema models users, roles, sessions, learning content, challenge sessions, FLAG submissions, XP transactions, streaks, achievements, classrooms, reports, lab sessions, simulator fixtures, and feature flags.

Important constraints:

- `User.email` and `User.username` are unique.
- `XpTransaction` uses `idempotencyKey` to prevent duplicate rewards.
- `FlagSubmission` records every attempt without returning expected FLAG values.
- `ChallengeSession` binds `userId`, `challengeId`, `sessionId`, status, expiry, and condition state.
- `UserProgress`, `LessonProgress`, `ChapterProgress`, and `MasteryRecord` keep learning state separate from source content.
- `RefreshToken.tokenHash` is stored instead of raw tokens.

Transactions are required for lesson completion, quiz submission, successful FLAG submission, XP grants, achievement grants, and streak updates.
