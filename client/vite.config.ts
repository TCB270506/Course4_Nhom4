import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Ports can be overridden (Playwright does this when 5173/3000 are busy); defaults match `npm run dev`.
const clientPort = Number(process.env.CLIENT_PORT ?? 5173);
const apiPort = Number(process.env.API_PORT ?? 3000);

// The client always calls relative /api/* URLs; Vite forwards them to the API.
export default defineConfig({
  plugins: [react()],
  server: {
    port: clientPort,
    strictPort: true,
    proxy: {
      "/api": `http://localhost:${apiPort}`,
    },
  },
});
