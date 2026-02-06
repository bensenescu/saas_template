import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient } from "@/client/auth-client";
import { hasOwner, initializeOwner } from "@/serverFunctions/admin";
import { getSafeRedirect } from "@/utils/auth";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/sign-up")({
  component: SignUp,
  validateSearch: searchSchema,
});

function SignUp() {
  const { redirect } = Route.useSearch();
  const safeRedirect = getSafeRedirect(redirect);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["hasOwner"],
    queryFn: () => hasOwner(),
    staleTime: Infinity,
  });

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  if (isLoading) return null;

  if (data?.hasOwner) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-base-100 px-4">
        <div className="w-full max-w-md">
          <div className="card bg-base-100 border border-base-300">
            <div className="card-body">
              <h2 className="card-title">Registration closed</h2>
              <p className="text-base-content/70">
                An owner already exists for this app.
              </p>
              <Link
                to="/sign-in"
                search={redirect ? { redirect } : undefined}
                className="btn btn-primary w-full"
              >
                Go to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-md">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="card-title">Create Owner Account</h2>
            <p className="text-base-content/70">
              This can only be done once. The first account becomes the owner.
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);

                if (password !== confirmPassword) {
                  setError("Passwords do not match");
                  return;
                }

                setIsRunning(true);
                try {
                  await initializeOwner({ data: { email, password } });

                  const { error: signInError } = await authClient.signIn.email(
                    { email, password },
                    {
                      onSuccess: async () => {
                        await queryClient.invalidateQueries({
                          queryKey: ["auth", "session"],
                        });
                        await queryClient.invalidateQueries({
                          queryKey: ["hasOwner"],
                        });
                        navigate({ to: safeRedirect });
                      },
                    },
                  );

                  if (signInError) {
                    navigate({
                      to: "/sign-in",
                      search: redirect ? { redirect } : undefined,
                    });
                  }
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : "Failed to create account",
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
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={isRunning}
                />
                <label className="label">
                  <span className="label-text-alt text-base-content/60">
                    At least 8 characters
                  </span>
                </label>
              </div>

              <div className="form-control">
                <label className="label" htmlFor="confirmPassword">
                  <span className="label-text">Confirm Password</span>
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="input input-bordered w-full"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  disabled={isRunning}
                />
              </div>

              {error && <div className="text-sm text-error">{error}</div>}

              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={isRunning}
              >
                {isRunning ? "Creating..." : "Create Owner Account"}
              </button>
            </form>

            <div className="text-sm text-base-content/70">
              <Link
                to="/sign-in"
                search={redirect ? { redirect } : undefined}
                className="link"
              >
                Already have an account? Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
