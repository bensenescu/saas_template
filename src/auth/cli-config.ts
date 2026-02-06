import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { sharedAuthOptions } from "./shared";

/**
 * CLI-only auth configuration for schema generation.
 * Cloudflare bindings and runtime db aren't available when running the CLI.
 */
export const auth = betterAuth({
  ...sharedAuthOptions,
  database: drizzleAdapter({} as any, {
    provider: "pg",
    usePlural: true,
  }),
});
