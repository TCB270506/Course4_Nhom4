import { execSync } from "node:child_process";
import { readFileSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const serverDir = fileURLToPath(new URL("..", import.meta.url));

// Runs once before all server tests: recreate the test database from the committed migrations.
export default function setup() {
  const { DATABASE_URL } = parseEnv(readFileSync(`${serverDir}.env.test`, "utf8"));
  if (!DATABASE_URL || !DATABASE_URL.includes("test")) {
    throw new Error(`Refusing to reset a non-test database: ${DATABASE_URL}`);
  }
  for (const suffix of ["", "-journal"]) {
    rmSync(`${serverDir}prisma/test.db${suffix}`, { force: true });
  }
  execSync("npx prisma migrate deploy", {
    cwd: serverDir,
    env: { ...process.env, DATABASE_URL },
    stdio: "pipe",
  });
}
