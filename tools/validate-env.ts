import { config } from "dotenv";
import { resolve } from "path";

const ROOT = resolve(__dirname, "..");

config({ path: resolve(ROOT, "backend/.env") });
config({ path: resolve(ROOT, "frontend/.env.local") });

const checks: { label: string; var: string; context: string }[] = [
  { label: "TRIGGER_SECRET_KEY (backend)", var: "TRIGGER_SECRET_KEY", context: "backend/.env" },
  { label: "ANTHROPIC_API_KEY", var: "ANTHROPIC_API_KEY", context: "backend/.env" },
  { label: "TRIGGER_SECRET_KEY (frontend)", var: "TRIGGER_SECRET_KEY", context: "frontend/.env.local" },
  { label: "TRIGGER_API_URL", var: "TRIGGER_API_URL", context: "frontend/.env.local" },
];

let allPassed = true;

console.log("\nEnvironment variable check\n");

for (const check of checks) {
  const value = process.env[check.var];
  const passed = Boolean(value && value.trim().length > 0);
  const status = passed ? "PASS" : "FAIL";
  const hint = passed ? "" : `  → Set ${check.var} in ${check.context}`;

  console.log(`  [${status}] ${check.label}${hint}`);

  if (!passed) allPassed = false;
}

console.log();

if (allPassed) {
  console.log("All environment variables are set.\n");
  process.exit(0);
} else {
  console.log("Some environment variables are missing. Set them before continuing.\n");
  process.exit(1);
}
