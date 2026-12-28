import { defineConfig } from "drizzle-kit";
import path from "path";

// Load environment variables from .env if available
try {
  process.loadEnvFile(path.resolve(process.cwd(), ".env"));
} catch {
  // Optional
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Ensure it is set in your .env file.");
}

export default defineConfig({
  schema: "./src/schema/index.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
});
