# SeaTrace Audit Security Demo

## Purpose

This mode demonstrates that the SHA-256 audit-chain verification detects realistic tampering scenarios without modifying the real `audit_events` table.

The demo uses two isolated tables:

- `audit_demo_events` — sandbox events using the same hash-chain algorithm as production.
- `audit_demo_snapshots` — clean baseline used by the Restore button.

## Enable / disable

Set:

```env
DEMO_MODE=true
```

for the hackathon demonstration. Set:

```env
DEMO_MODE=false
```

before production deployment.

## Backend endpoints

```text
GET  /api/audit/demo/status
POST /api/audit/demo/setup
POST /api/audit/demo/verify
POST /api/audit/demo/tamper/{sequence}
POST /api/audit/demo/delete/{sequence}
POST /api/audit/demo/insert/{sequence}
POST /api/audit/demo/change-user/{sequence}
POST /api/audit/demo/restore
```

## Frontend

Open:

```text
/audit/security-demo
```

Use **Run Security Suite** to automatically demonstrate:

1. Clean chain → valid
2. Modified event → invalid
3. Deleted event → invalid
4. Forged event → invalid
5. Modified actor → invalid
6. Restore → valid

The demo is intentionally isolated from the production audit history.
