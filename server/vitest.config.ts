import { defineConfig } from "vitest/config";

// Server unit + API tests. They use their own SQLite file (server/prisma/test.db),
// never the dev database.
export default defineConfig({
  test: {
    name: "server",
    environment: "node",
    include: ["tests/**/*.test.ts"],
    env: { DATABASE_URL: "file:./test.db" },
    globalSetup: ["tests/globalSetup.ts"],
    setupFiles: ["tests/setup.ts"],
    // All files share one SQLite file -> run them one after another.
    fileParallelism: false,
  },
});
