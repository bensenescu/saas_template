import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { authClient } from "@/client/auth-client";

const searchSchema = z.object({
  token: z.string().default(""),
  error: z.string().default(""),
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
  component: ResetPassword,
  validateSearch: searchSchema,
});

function ResetPassword() {
  const { token, error: urlError, redirect } = Route.useSearch();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!urlError) return;
    setError(
      urlError === "INVALID_TOKEN"
        ? "Invalid or expired reset link. Please request a new one."
        : "An error occurred. Please try again.",
    );
  }, [urlError]);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-base-100 px-4">
      <div className="w-full max-w-md">
        <div className="card bg-base-100 border border-base-300">
          <div className="card-body">
            <h2 className="card-title">Choose a new password</h2>
            <p className="text-base-content/70">
              Enter a new password for your account.
            </p>

            {success ? (
              <div className="alert alert-success text-sm">
                Password reset successful. Redirecting to sign in...
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setError(null);

                  if (!token) {
                    setError(
                      "Invalid reset link. Please request a new password reset.",
                    );
                    return;
                  }

                  if (newPassword !== confirmPassword) {
                    setError("Passwords do not match");
                    return;
                  }

                  if (newPassword.length < 8) {
                    setError("Password must be at least 8 characters");
                    return;
                  }

                  setIsRunning(true);
                  try {
                    const { error: resetError } =
                      await authClient.resetPassword({
                        token,
                        newPassword,
                      });

                    if (resetError) {
                      setError(
                        resetError.message || "Failed to reset password",
                      );
                      return;
                    }

                    setSuccess(true);
                    setTimeout(
                      () =>
                        navigate({
                          to: "/sign-in",
                          search: redirect ? { redirect } : undefined,
                        }),
                      1500,
                    );
                  } catch (err) {
                    setError(
                      err instanceof Error
                        ? err.message
                        : "Failed to reset password",
                    );
                  } finally {
                    setIsRunning(false);
                  }
                }}
                className="space-y-3"
              >
                <div className="form-control">
                  <label className="label" htmlFor="newPassword">
                    <span className="label-text">New Password</span>
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    className="input input-bordered w-full"
                    placeholder="New password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    disabled={!!urlError || isRunning}
                  />
                </div>

                <div className="form-control">
                  <label className="label" htmlFor="confirmPassword">
                    <span className="label-text">Confirm Password</span>
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    className="input input-bordered w-full"
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    disabled={!!urlError || isRunning}
                  />
                </div>

                {error && <div className="text-sm text-error">{error}</div>}

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={!!urlError || isRunning}
                >
                  {isRunning ? "Resetting..." : "Reset Password"}
                </button>
              </form>
            )}

            <div className="text-sm text-base-content/70">
              <Link
                to="/sign-in"
                search={redirect ? { redirect } : undefined}
                className="link"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
