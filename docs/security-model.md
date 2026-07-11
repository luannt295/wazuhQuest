# Security Model

## Auth

- Passwords are hashed with Argon2id.
- Access tokens are short lived.
- Refresh tokens rotate and are stored as hashes.
- RBAC is enforced in the backend by guards, not only in the frontend.
- Sensitive events write `AuditLog` entries.

## FLAGs

Dynamic flags are produced with `HMAC(userId + challengeId + sessionId + secret)` and validated only server-side. API responses never include expected FLAGs.

## Simulator

The terminal simulator never executes host commands. It parses a small whitelist: `help`, `ls`, `cat`, `grep`, `head`, `tail`, `pwd`, `clear`, `whoami`, `history`, `wazuh-logtest`, `agent-status`, `show-alerts`, `show-archives`, `restart-agent`, and `submit-flag`.

The MVP provider is `SimulatorLabProvider`; future providers must preserve the same `LabProvider` interface and must not mount Docker sockets or use privileged containers.
