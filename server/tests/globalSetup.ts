import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Runs once before all server tests: recreate server/prisma/test.db from the migrations.
export default function setup() {
  const script = fileURLToPath(new URL("../scripts/reset-test-db.mjs", import.meta.url));
  execFileSync(process.execPath, [script], {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
}
