// Custom environment variable type definitions
// These extend the auto-generated Env interface from worker-configuration.d.ts
//
// Vars set via .env.local (local dev) or wrangler secrets (production):
//   APP_URL          — Public app URL (trusted origins, reset-password links)
//   BETTER_AUTH_SECRET — Better Auth session signing secret
//   DATABASE_URL     — Direct Postgres connection string (used by drizzle-kit only)
//
// Bindings (configured in wrangler.jsonc):
//   HYPERDRIVE       — Cloudflare Hyperdrive binding (provides connectionString at runtime)

declare namespace Cloudflare {
  interface Env {
    APP_URL: string;
    HYPERDRIVE: Hyperdrive;
    BETTER_AUTH_SECRET: string;
  }
}
