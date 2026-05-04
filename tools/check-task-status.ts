import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(__dirname, "../backend/.env") });

const TRIGGER_SECRET_KEY = process.env.TRIGGER_SECRET_KEY;
const TRIGGER_API_URL = process.env.TRIGGER_API_URL ?? "https://api.trigger.dev";

const runId = process.argv[2];

if (!runId) {
  console.error("Usage: npx tsx tools/check-task-status.ts <runId>");
  process.exit(1);
}

if (!TRIGGER_SECRET_KEY) {
  console.error("Error: TRIGGER_SECRET_KEY is not set in backend/.env");
  process.exit(1);
}

async function main() {
  console.log(`\nFetching status for run: ${runId}\n`);

  const response = await fetch(`${TRIGGER_API_URL}/api/v1/runs/${runId}`, {
    headers: { Authorization: `Bearer ${TRIGGER_SECRET_KEY}` },
  });

  if (!response.ok) {
    const error = await response.text();
    console.error(`Failed to fetch run (${response.status}):`, error);
    process.exit(1);
  }

  const run = await response.json();

  console.log(`Status: ${run.status}`);

  if (run.status === "COMPLETED" && run.output) {
    console.log("\nOutput:");
    console.log(JSON.stringify(run.output, null, 2));
  }

  if (run.status === "FAILED") {
    console.log("\nError:");
    console.log(run.error?.message ?? "Unknown error");
    if (run.error?.stack) {
      console.log("\nStack trace:");
      console.log(run.error.stack);
    }
  }

  if (run.status === "EXECUTING" || run.status === "PENDING" || run.status === "WAITING") {
    console.log("\nRun is still in progress. Check again in a few seconds:");
    console.log(`  npx tsx tools/check-task-status.ts ${runId}`);
  }

  console.log();
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
