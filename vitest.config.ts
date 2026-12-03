import { defineConfig } from "vitest/config";

// `npm test` runs both projects: server (unit + API) and client (components).
export default defineConfig({
  test: {
    projects: ["server", "client"],
    fileParallelism: false,
  },
});
