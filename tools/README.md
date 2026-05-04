# tools/

This folder contains **T** in the WAT framework — helper scripts for Claude Code and developers.

These are **not** application code. They are utility scripts for local development, testing, and verification.

## How to run

All scripts use TypeScript and are executed directly with:

```bash
npx tsx tools/<script>.ts [args]
```

No build step required. Scripts load environment variables via `dotenv`.

## Scripts

| Script | Purpose | Command |
|--------|---------|---------|
| `validate-env.ts` | Verify all required env vars are set in both `.env` files | `npx tsx tools/validate-env.ts` |
| `seed-test-lead.ts` | Trigger a test `qualify-lead` run with sample data | `npx tsx tools/seed-test-lead.ts` |
| `check-task-status.ts` | Inspect a specific run's status and output | `npx tsx tools/check-task-status.ts <runId>` |

## Conventions

- Scripts are self-contained — they do not import from `frontend/` or `backend/` application code
- Scripts load `backend/.env` and/or `frontend/.env.local` using `dotenv`
- Scripts exit with code `0` on success, `1` on failure
- Scripts print clear, actionable output (PASS/FAIL, not just errors)
- Never add secrets to scripts — read them from env files only
