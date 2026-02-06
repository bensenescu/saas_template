import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { closeRequestDb } from "@/db";

/**
 * Ensures the request-scoped DB client is closed exactly once per request.
 */
export const dbMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const request = getRequest();

  try {
    return await next();
  } finally {
    await closeRequestDb(request);
  }
});
