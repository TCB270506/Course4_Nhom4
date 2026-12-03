// Reset a *test* SQLite database: drop it and re-apply every migration.
// Used by the Vitest global setup (test.db) and by Playwright's webServer (e2e.db).
// Refuses to run against any other DATABASE_URL so the dev database (dev.db) is never wiped.
import { execSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL ?? "";
if (!/^file:\.\/(test|e2e)\.db$/.test(url)) {
  console.error(
    `reset-test-db: refusing to reset DATABASE_URL="${url}". ` +
      'Expected "file:./test.db" or "file:./e2e.db".',
  );
  process.exit(1);
}

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
execSync("npx prisma migrate reset --force --skip-seed --skip-generate", {
  cwd: serverDir,
  stdio: "inherit",
  env: process.env,
});
