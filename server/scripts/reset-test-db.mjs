// Recreate a *test* SQLite database from the committed migrations:
// delete the file, then `prisma migrate deploy`.
// Used by the Vitest global setup (test.db) and by Playwright's webServer (e2e.db).
// Refuses any other DATABASE_URL so the dev database (dev.db) is never touched.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const url = process.env.DATABASE_URL ?? "";
const match = /^file:\.\/(test|e2e)\.db$/.exec(url);
if (!match) {
  console.error(
    `reset-test-db: refusing to reset DATABASE_URL="${url}". ` +
      'Expected "file:./test.db" or "file:./e2e.db".',
  );
  process.exit(1);
}

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dbFile = resolve(serverDir, "prisma", `${match[1]}.db`);
for (const suffix of ["", "-journal"]) rmSync(dbFile + suffix, { force: true });

execSync("npx prisma migrate deploy", { cwd: serverDir, stdio: "inherit", env: process.env });
