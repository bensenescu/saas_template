import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { env } from "cloudflare:workers";
import type { Db } from "@/db";
import { schema } from "@/db";
import { sharedAuthOptions } from "./shared";

export function createAuth(db: Db) {
  return betterAuth({
    ...sharedAuthOptions,
    baseURL: env.APP_URL,
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: env.APP_URL ? [env.APP_URL] : [],
    database: drizzleAdapter(db, {
      provider: "pg",
      usePlural: true,
      schema,
    }),
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const existing = await db.query.users.findFirst({
              columns: { id: true },
            });

            if (existing) {
              throw new APIError("BAD_REQUEST", {
                message: "Signup is disabled",
              });
            }

            return { data: user };
          },
        },
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
