import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Client unit/component tests (React Testing Library in jsdom).
export default defineConfig({
  plugins: [react()],
  test: {
    name: "client",
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
  },
});
