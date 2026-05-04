# Workflow: AI Lead Qualifier

Read this file completely before writing any code for the lead qualifier feature.

---

## Goal

Automatically qualify a sales lead using Claude AI. The user fills out a form about a lead, clicks Analyze, and receives a structured qualification result within ~30 seconds — without the page reloading.

**User journey:**
1. User fills in lead details (company, contact, budget, timeline, pain points)
2. User clicks "Analyze"
3. Frontend POSTs to `/api/qualify` → a Trigger.dev background task starts
4. Frontend polls `/api/qualify/status?runId=...` every 2 seconds
5. When the task completes, the frontend renders the result

---

## Data Model

### Input payload (frontend → API route → Trigger.dev task)

```typescript
interface LeadPayload {
  companyName: string;
  contactName: string;
  email: string;
  companySize: "1-10" | "11-50" | "51-200" | "201-1000" | "1000+";
  industry: string;
  estimatedBudget: number;       // USD
  timeline: "immediate" | "1-3months" | "3-6months" | "6months+";
  painPoints: string;
  additionalNotes?: string;
}
```

### Output payload (task return value → API status route → frontend)

```typescript
interface QualificationResult {
  score: number;           // 1–10 (10 = strongest lead)
  category: "Hot" | "Warm" | "Cold";
  reasoning: string;       // 2–4 sentence explanation
  nextSteps: string[];     // 2–4 specific action items
  qualifiedAt: string;     // ISO 8601 timestamp
}
```

---

## Build Sequence

### Step 1 — Backend: Create the Trigger.dev task

File: `backend/trigger/tasks/qualify-lead.ts`

```typescript
import { task } from "@trigger.dev/sdk";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

export const qualifyLead = task({
  id: "qualify-lead",
  maxDuration: 300,
  run: async (payload: LeadPayload): Promise<QualificationResult> => {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: buildPrompt(payload) }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const result = JSON.parse(text);

    return {
      ...result,
      qualifiedAt: new Date().toISOString(),
    };
  },
});
```

### Step 2 — Backend: Write the AI prompt

The prompt must instruct Claude to evaluate using **BANT** criteria:
- **B**udget: Does the estimated budget align with typical deal size?
- **A**uthority: Does the contact appear to be a decision-maker?
- **N**eed: Is the pain point clear and urgent?
- **T**imeline: Is the timeline realistic and near-term?

System prompt template:

```
You are an experienced B2B sales qualification specialist.

Evaluate the following lead using the BANT framework (Budget, Authority, Need, Timeline).

Lead details:
- Company: {companyName} ({companySize} employees, {industry} industry)
- Contact: {contactName} ({email})
- Estimated budget: ${estimatedBudget}
- Timeline: {timeline}
- Pain points: {painPoints}
- Additional notes: {additionalNotes}

Return a JSON object with exactly these fields:
{
  "score": <number 1-10, where 10 is the strongest lead>,
  "category": <"Hot" | "Warm" | "Cold">,
  "reasoning": "<2-4 sentences explaining the score>",
  "nextSteps": ["<action 1>", "<action 2>", "<action 3>"]
}

Scoring guide:
- 8-10 (Hot): Strong budget, clear authority, urgent need, near-term timeline
- 5-7 (Warm): Some gaps but clear potential; needs nurturing
- 1-4 (Cold): Significant gaps in budget, authority, need, or timeline

Return only valid JSON. No markdown fences, no explanation outside the JSON.
```

### Step 3 — Backend: Configure Trigger.dev

File: `backend/trigger.config.ts`

```typescript
import { defineConfig } from "@trigger.dev/sdk";

export default defineConfig({
  project: "<your-trigger-dev-project-ref>",
  dirs: ["./trigger"],
});
```

File: `backend/package.json` — must include:
```json
{
  "dependencies": {
    "@trigger.dev/sdk": "^3.0.0",
    "@anthropic-ai/sdk": "latest"
  }
}
```

### Step 4 — Test the task locally

```bash
npx tsx tools/seed-test-lead.ts
# Copy the runId from the output, then:
npx tsx tools/check-task-status.ts <runId>
```

Verify the output matches the `QualificationResult` interface before continuing.

### Step 5 — Frontend: Create the qualify API route

File: `frontend/app/api/qualify/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";

export async function POST(request: NextRequest) {
  const payload = await request.json();

  const run = await tasks.trigger("qualify-lead", payload);

  return NextResponse.json({ runId: run.id });
}
```

### Step 6 — Frontend: Create the status polling route

File: `frontend/app/api/qualify/status/route.ts`

```typescript
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const runId = request.nextUrl.searchParams.get("runId");
  if (!runId) return NextResponse.json({ error: "Missing runId" }, { status: 400 });

  const response = await fetch(`${process.env.TRIGGER_API_URL}/api/v1/runs/${runId}`, {
    headers: { Authorization: `Bearer ${process.env.TRIGGER_SECRET_KEY}` },
  });

  const run = await response.json();

  return NextResponse.json({
    status: run.status,
    output: run.output ?? null,
  });
}
```

### Step 7 — Frontend: Build LeadForm component

File: `frontend/components/LeadForm.tsx`

Responsibilities:
- Render all form fields matching `LeadPayload`
- On submit: POST to `/api/qualify`, store `runId` in state, begin polling
- Poll `/api/qualify/status?runId=...` every 2 seconds using `setInterval`
- Clear interval when status is `COMPLETED` or `FAILED`
- Pass the output to `QualificationResult` when done
- Show a loading state while polling

Fields to include:
- `companyName` (text input)
- `contactName` (text input)
- `email` (email input)
- `companySize` (select: "1-10" | "11-50" | "51-200" | "201-1000" | "1000+")
- `industry` (text input)
- `estimatedBudget` (number input, USD)
- `timeline` (select: "immediate" | "1-3months" | "3-6months" | "6months+")
- `painPoints` (textarea)
- `additionalNotes` (textarea, optional)

### Step 8 — Frontend: Build QualificationResult component

File: `frontend/components/QualificationResult.tsx`

Display:
- **Score**: visual progress bar or numeric display (1–10)
- **Category badge**: color-coded (Hot = red, Warm = amber, Cold = blue)
- **Reasoning**: paragraph text
- **Next Steps**: bulleted list

### Step 9 — Deploy backend

From `backend/`:
```bash
npx trigger.dev@latest deploy
```

Set environment variables in the Trigger.dev dashboard:
- `ANTHROPIC_API_KEY`
- `TRIGGER_SECRET_KEY` (already set by the platform)

### Step 10 — Deploy frontend

Push to `main` on GitHub. Vercel deploys automatically.

Set environment variables in the Vercel dashboard:
- `TRIGGER_SECRET_KEY`
- `TRIGGER_API_URL` = `https://api.trigger.dev`

---

## Acceptance Criteria

- [ ] Submitting the form triggers a run visible in the Trigger.dev dashboard
- [ ] The task completes and returns valid JSON matching `QualificationResult`
- [ ] The frontend displays the result within 30 seconds of form submission
- [ ] `TRIGGER_SECRET_KEY` is never exposed to the browser (check Network tab)
- [ ] An invalid payload returns a user-friendly error (not a raw stack trace)
- [ ] The task has `maxDuration: 300` set

---

## Error Handling Requirements

- If the Trigger.dev task fails: API status route returns `{ status: "FAILED", error: "..." }`
- If the AI returns invalid JSON: catch the parse error, log it, and throw a descriptive Error inside the task so the run fails cleanly
- Frontend must show a user-friendly error state (not a raw error object)
- Never silently swallow errors — always surface them to either the Trigger.dev dashboard or the frontend user
