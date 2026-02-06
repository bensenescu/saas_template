import { getRequestAuth } from "@/auth";
import { closeRequestDb } from "@/db";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: async ({ request }: { request: Request }) => {
        try {
          return await getRequestAuth(request).handler(request);
        } finally {
          await closeRequestDb(request);
        }
      },
      POST: async ({ request }: { request: Request }) => {
        try {
          return await getRequestAuth(request).handler(request);
        } finally {
          await closeRequestDb(request);
        }
      },
    },
  },
});
