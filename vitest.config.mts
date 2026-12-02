import { defineConfig } from "vitest/config";

// `npm test` runs unit + API tests of both workspaces.
// One file: npx vitest run server/tests/tasks.test.ts
export default defineConfig({
  test: {
    projects: ["server/vitest.config.ts", "client/vitest.config.ts"],
  },
});
