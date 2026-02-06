import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { authClient } from "@/client/auth-client";
import { useQueryClient } from "@tanstack/react-query";
import { getSafeRedirect } from "@/utils/auth";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/sign-in")({
  component: SignIn,
  validateSearch: searchSchema,
});

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { redirect } = Route.useSearch();
  const safeRedirect = getSafeRedirect(redirect);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-md">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="card-title">Sign In</h2>
            <p className="text-base-content/70">
              Enter your email and password to continue.
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                setIsRunning(true);
                try {
                  const { error: signInError } = await authClient.signIn.email(
                    { email, password },
                    {
                      onSuccess: async () => {
                        await queryClient.invalidateQueries({
                          queryKey: ["auth", "session"],
                        });
                        navigate({ to: safeRedirect });
                      },
                    },
                  );
                  if (signInError) {
                    setError(
                      signInError.message || "Invalid email or password",
                    );
                  }
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : "Failed to sign in",
                  );
                } finally {
                  setIsRunning(false);
                }
              }}
              className="space-y-3"
            >
              <div className="form-control">
                <label className="label" htmlFor="email">
                  <span className="label-text">Email</span>
                </label>
                <input
                  id="email"
                  type="email"
                  className="input input-bordered w-full"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isRunning}
                />
              </div>

              <div className="form-control">
                <label className="label" htmlFor="password">
                  <span className="label-text">Password</span>
                </label>
                <input
                  id="password"
                  type="password"
                  className="input input-bordered w-full"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isRunning}
                />
              </div>

              {error && <div className="text-sm text-error">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isRunning}
              >
                {isRunning ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="text-sm text-base-content/70 space-y-1">
              <div>
                <Link
                  to="/forgot-password"
                  search={redirect ? { redirect } : undefined}
                  className="link"
                >
                  Forgot password?
                </Link>
              </div>
              <div>
                <Link
                  to="/sign-up"
                  search={redirect ? { redirect } : undefined}
                  className="link"
                >
                  Create owner account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
