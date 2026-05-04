# AI Lead Qualifier — CLAUDE.md

**Project**: AI Lead Qualifier  
**Repo**: github.com/olaa15/DEMO-LEAD-QUALIFIER-FULLSTACK  
**Frontend deployment**: Vercel (auto-deploy on push to `main`)  
**Backend deployment**: Trigger.dev Cloud

The app lets a user fill out a lead form, click Analyze, and receive an AI-generated qualification result (score, category, reasoning, next steps) — powered by Claude AI running in a Trigger.dev background task.

---

## The WAT Framework

This project follows the **WAT** framework — the operating model for how Claude Code builds and extends this codebase.

| Letter | Stands for | Folder | Role |
|--------|-----------|--------|------|
| **W** | Workflows | `workflows/` | Markdown runbooks Claude reads **before** writing code for any feature |
| **A** | Agent | *(none)* | Claude Code — reads workflows, runs tools, writes code |
| **T** | Tools | `tools/` | TypeScript helper scripts Claude runs with `npx tsx tools/<script>.ts` |

**Rule**: Before implementing any feature, Claude must read the corresponding workflow file in `workflows/`. Workflows define step order, acceptance criteria, and patterns. Do not skip or reorder steps without understanding why they are sequenced that way.

---

## Project Structure

```
DEMO-LEAD-QUALIFIER-FULLSTACK/
├── CLAUDE.md                              # This file — WAT framework rules
│
├── workflows/                             # W: Runbooks for Claude Code
│   ├── README.md
│   └── lead-qualifier.md                 # Full build workflow for lead qualifier
│
├── tools/                                 # T: Developer utility scripts
│   ├── README.md
│   ├── validate-env.ts                   # Verify all required env vars are set
│   ├── seed-test-lead.ts                 # Trigger a test qualification run
│   └── check-task-status.ts             # Inspect a run's status and output
│
├── frontend/                              # Next.js 15 app → deployed to Vercel
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                      # Main page — renders LeadForm
│   │   └── api/
│   │       └── qualify/
│   │           ├── route.ts              # POST: trigger qualify-lead task, return runId
│   │           └── status/
│   │               └── route.ts         # GET: poll run status, return {status, output}
│   ├── components/
│   │   ├── LeadForm.tsx                  # "use client" — form + polling logic
│   │   └── QualificationResult.tsx       # "use client" — score, category, reasoning
│   ├── lib/
│   │   └── trigger-client.ts            # Server-side Trigger.dev helper
│   ├── .env.local                        # gitignored
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                               # Trigger.dev v4 tasks
│   ├── trigger/
│   │   └── tasks/
│   │       └── qualify-lead.ts           # task({ id: "qualify-lead", ... })
│   ├── trigger.config.ts
│   ├── .env                              # gitignored
│   ├── tsconfig.json
│   └── package.json
│
└── .gitignore
```

---

## Tech Stack

| Layer | Technology | Notes |
|-------|-----------|-------|
| Frontend framework | Next.js 15 | App Router only |
| Frontend deployment | Vercel | Auto-deploy via GitHub `main` branch |
| Background tasks | Trigger.dev v4 | SDK: `@trigger.dev/sdk` |
| AI reasoning | Anthropic SDK | Model: `claude-sonnet-4-6` |
| Language | TypeScript 5.x | Strict mode |
| Runtime | Node.js 20.x | |
| Package manager | npm | One `package.json` per workspace |

---

## Environment Variables

### `frontend/.env.local` (never committed)

```
TRIGGER_SECRET_KEY=tr_dev_...          # Server-only — used in API routes
TRIGGER_API_URL=https://api.trigger.dev
```

### `backend/.env` (never committed)

```
TRIGGER_SECRET_KEY=tr_dev_...
ANTHROPIC_API_KEY=sk-ant-...
```

Run `npx tsx tools/validate-env.ts` to verify all vars are set before starting development.

---

## Trigger.dev Hard Rules

These are absolute — never deviate:

1. **Always** import from `@trigger.dev/sdk`. Never from `@trigger.dev/sdk/v2` or legacy paths.
2. **Always** define tasks with `task()` or `schemaTask()`. **Never** use `client.defineJob()` — that is v2 and does not exist in v4.
3. To trigger a task from a Next.js API route, use `tasks.trigger("task-id", payload)` from `@trigger.dev/sdk`.
4. **Never** wrap `triggerAndWait` or `batchTriggerAndWait` calls in `Promise.all` or `Promise.allSettled`.
5. Task IDs must be stable kebab-case strings (e.g., `"qualify-lead"`).
6. `trigger.config.ts` must export a default config using `defineConfig()` from `@trigger.dev/sdk`.
7. Set production environment variables in the Trigger.dev dashboard, not in task code.
8. Set `maxDuration` on tasks to prevent runaway billing (default: 300 seconds).

---

## Next.js App Router Conventions

1. Use App Router (`app/` directory). Never use the Pages Router.
2. API routes live at `app/api/<name>/route.ts` and export named functions (`GET`, `POST`).
3. **Server secrets stay server-side**: `TRIGGER_SECRET_KEY` is only used in API routes or Server Components. Never import it in `"use client"` components.
4. **Client-safe polling pattern**:
   - Client POSTs to `/api/qualify` → receives `{ runId }`
   - Client polls `/api/qualify/status?runId=...` every 2s until status is `COMPLETED` or `FAILED`
   - API route fetches run status from Trigger.dev using the secret key server-side
5. Use `fetch` with `setInterval` for polling. Cancel the interval on unmount or completion.

---

## Build Order

Claude must follow this sequence when building the project from scratch:

1. Read `workflows/lead-qualifier.md` completely before writing any code.
2. Run `npx tsx tools/validate-env.ts` to confirm env vars are in place.
3. Set up `backend/` first: `package.json`, `trigger.config.ts`, `trigger/tasks/qualify-lead.ts`.
4. Test the task with `npx tsx tools/seed-test-lead.ts`, then inspect with `npx tsx tools/check-task-status.ts <runId>`.
5. Set up `frontend/` second: scaffold Next.js, build API routes, build components.
6. Deploy backend: `npx trigger.dev@latest deploy` from `backend/`.
7. Deploy frontend: push to `main` — Vercel deploys automatically.

---

## Extending the Project

**Adding a new Trigger.dev task:**
- Create `backend/trigger/tasks/<task-name>.ts` with a `task()` export.
- Add a workflow runbook to `workflows/<task-name>.md` if the task is non-trivial.
- Add a tool script to `tools/seed-<task-name>.ts` for local testing.

**Adding a new frontend page:**
- Create `frontend/app/<page-name>/page.tsx`.
- Keep server logic in `route.ts` or Server Components.
- Keep interactive UI in `"use client"` components under `frontend/components/`.

**Never:**
- Mix frontend and backend `node_modules` — they have separate `package.json` files intentionally.
- Expose `TRIGGER_SECRET_KEY` to the browser.
- Commit `.env` or `.env.local` files.
