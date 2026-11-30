import { existsSync } from "node:fs";

// Load server/.env if present (Node >= 20.12, no dotenv needed).
if (existsSync(".env")) process.loadEnvFile(".env");

const { app } = await import("./app.js");

const port = Number(process.env.PORT ?? 3000);

app.listen(port, (err?: Error) => {
  if (err) {
    console.error(`Could not start API on port ${port}: ${err.message}`);
    process.exit(1);
  }
  console.log(`API listening on http://localhost:${port}`);
});
