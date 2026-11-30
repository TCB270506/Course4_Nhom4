import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The client always calls relative /api/* URLs; Vite forwards them to the API.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
