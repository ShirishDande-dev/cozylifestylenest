import app from "./app";
import { logger } from "./lib/logger";
import path from "node:path";

// Load environment variables from .env
try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env"));
} catch {
  // .env is optional
}

const rawPort = process.env["PORT"];
const port = Number(rawPort) || 5000;

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
