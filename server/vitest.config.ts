import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { defineConfig } from "vitest/config";

const serverDir = fileURLToPath(new URL(".", import.meta.url));

// Tests always use server/.env.test (test.db), never the dev database.
const testEnv = parseEnv(readFileSync(`${serverDir}.env.test`, "utf8"));

export default defineConfig({
  test: {
    name: "server",
    root: serverDir,
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: { ...testEnv, NODE_ENV: "test" },
    globalSetup: ["tests/globalSetup.ts"],
    // All files share one SQLite file -> run files one after another.
    fileParallelism: false,
  },
});
