import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { authClient } from "@/client/auth-client";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPassword,
  validateSearch: searchSchema,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const { redirect } = Route.useSearch();

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-md">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="card-title">Reset Password</h2>
            <p className="text-base-content/70">
              Enter your email and we will send you a reset link.
            </p>

            {success ? (
              <div className="space-y-3">
                <div className="alert alert-info text-sm">
                  Email sending is not configured in this starter. The reset
                  link is logged in the server output.
                </div>
                <Link
                  to="/sign-in"
                  search={redirect ? { redirect } : undefined}
                  className="btn btn-primary w-full"
                >
                  Back to Sign In
                </Link>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError(null);
                  setIsRunning(true);
                  try {
                    const resetUrl = new URL(
                      "/reset-password",
                      window.location.origin,
                    );
                    if (redirect) {
                      resetUrl.searchParams.set("redirect", redirect);
                    }

                    const { error: forgetError } =
                      await authClient.requestPasswordReset({
                        email,
                        redirectTo: resetUrl.toString(),
                      });

                    if (forgetError) {
                      setError(
                        forgetError.message || "Failed to send reset email",
                      );
                      return;
                    }

                    setSuccess(true);
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Failed to request password reset",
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

                {error && <div className="text-sm text-error">{error}</div>}

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={isRunning}
                >
                  {isRunning ? "Sending..." : "Send Reset Link"}
                </button>
              </form>
            )}

            {!success && (
              <div className="text-sm text-base-content/70">
                <Link
                  to="/sign-in"
                  search={redirect ? { redirect } : undefined}
                  className="link"
                >
                  Back to Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
