import { getRequestAuth, type Auth } from "@/auth";
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

export interface AuthContext {
  user: Auth["$Infer"]["Session"]["user"];
  session: Auth["$Infer"]["Session"]["session"];
  userId: string;
  userEmail: string | null;
}

export const authMiddleware = createMiddleware({
  type: "function",
}).server(async ({ next }) => {
  const request = getRequest();

  const auth = getRequestAuth(request);

  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.id) {
    throw new Response("Unauthenticated", { status: 401 });
  }

  return next({
    context: {
      user: session.user,
      session: session.session,
      userId: session.user.id,
      userEmail: session.user.email ?? null,
    } satisfies AuthContext,
  });
});
