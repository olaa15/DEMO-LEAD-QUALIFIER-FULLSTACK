import { config } from "dotenv";
import { resolve } from "path";

config({ path: resolve(__dirname, "../backend/.env") });

const TRIGGER_SECRET_KEY = process.env.TRIGGER_SECRET_KEY;
const TRIGGER_API_URL = process.env.TRIGGER_API_URL ?? "https://api.trigger.dev";

if (!TRIGGER_SECRET_KEY) {
  console.error("Error: TRIGGER_SECRET_KEY is not set in backend/.env");
  process.exit(1);
}

const testLead = {
  companyName: "Acme Software Inc.",
  contactName: "Jane Smith",
  email: "jane.smith@acmesoftware.com",
  companySize: "51-200" as const,
  industry: "SaaS / B2B Software",
  estimatedBudget: 48000,
  timeline: "1-3months" as const,
  painPoints:
    "Our sales team is spending too much time manually qualifying leads. We need a scalable solution that integrates with our CRM and can handle 200+ inbound leads per month.",
  additionalNotes: "Jane is VP of Sales. She mentioned they evaluated two other vendors last quarter.",
};

async function main() {
  console.log("\nTriggering test qualify-lead run...\n");
  console.log("Payload:", JSON.stringify(testLead, null, 2), "\n");

  const response = await fetch(`${TRIGGER_API_URL}/api/v1/tasks/qualify-lead/trigger`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TRIGGER_SECRET_KEY}`,
    },
    body: JSON.stringify({ payload: testLead }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error(`Failed to trigger task (${response.status}):`, error);
    process.exit(1);
  }

  const run = await response.json();

  console.log("Run triggered successfully.");
  console.log(`  Run ID: ${run.id}`);
  console.log(`  Status: ${run.status}`);
  console.log("\nTo check the result, run:");
  console.log(`  npx tsx tools/check-task-status.ts ${run.id}\n`);
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
