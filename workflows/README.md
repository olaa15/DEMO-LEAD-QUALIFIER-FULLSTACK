# workflows/

This folder contains **W** in the WAT framework — runbooks for Claude Code.

Each `.md` file defines a complete workflow for building or extending a specific feature. Claude reads the relevant workflow file **before** writing any code for that feature.

## How to use

- Claude: read the workflow file for the feature you're building. Follow steps in order.
- Human: add a new `.md` file here when you want to define a new feature's build process.

## Files

| File | Feature | Status |
|------|---------|--------|
| `lead-qualifier.md` | AI lead qualification task + frontend form | Active |

## Workflow file structure

Each workflow file contains:
1. **Goal** — what the feature does and why
2. **Data model** — input/output TypeScript interfaces
3. **Step-by-step build sequence** — numbered steps with exact file paths
4. **Acceptance criteria** — how to verify it's working
5. **Error handling requirements** — what must be handled gracefully
