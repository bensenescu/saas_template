import { env } from "cloudflare:workers";
import postgres from "postgres";
import { drizzle, type PostgresJsDatabase } from "./drizzle";
import * as schema from "./schema";

function describeConnectionString(connectionString: string) {
  try {
    const url = new URL(connectionString);
    const dbName = url.pathname?.startsWith("/")
      ? url.pathname.slice(1)
      : url.pathname;

    return {
      protocol: url.protocol.replace(":", ""),
      host: url.hostname,
      port: url.port || "(default)",
      database: dbName || "(none)",
      user: url.username || "(none)",
      hasPassword: Boolean(url.password),
    };
  } catch {
    return { protocol: "(unknown)", host: "(unknown)", port: "(unknown)" };
  }
}

function getHyperdriveConnectionString(): string {
  const connectionString = env.HYPERDRIVE?.connectionString;
  if (!connectionString) {
    throw new Error(
      "Missing Hyperdrive connection string. Ensure the 'HYPERDRIVE' binding is configured in wrangler.jsonc and set CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE for local dev.",
    );
  }
  return connectionString;
}

export type Db = PostgresJsDatabase<typeof schema>;

export function createDbClient(): { db: Db; close: () => Promise<void> } {
  const connectionString = getHyperdriveConnectionString();

  if (import.meta.env.DEV) {
    const info = describeConnectionString(connectionString);
    console.log("[db] Initializing drizzle client");
    console.log("[db] Hyperdrive binding present:", Boolean(env.HYPERDRIVE));
    console.log("[db] Connection:", info);
  }

  // Hyperdrive handles pooling on its end, so we limit to 1 here.
  // Use a connect timeout so local-dev hangs fail fast.
  const sql = postgres(connectionString, {
    max: 1,
    connect_timeout: 10,
    // Hyperdrive requires prepared statements to be disabled.
    prepare: false,
  });

  const db = drizzle(sql, { schema });

  async function close() {
    try {
      await sql.end({ timeout: 5 });
    } catch {
      // Best-effort cleanup; ignore shutdown errors.
    }
  }

  return { db, close };
}
