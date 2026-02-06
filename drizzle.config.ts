import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

const envFile = process.env.DOTENV_CONFIG_PATH || process.env.ENV_FILE;

if (envFile) {
  config({ path: envFile });
} else {
  config({ path: ".env" });
  config({ path: ".env.local", override: true });
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL || "",
  },
});
