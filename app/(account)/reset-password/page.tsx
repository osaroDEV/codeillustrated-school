"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { FORGOT_PASSWORD_PATH } from "@/lib/routes";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

const MIN_PASSWORD_LENGTH = 8;

// Where /auth/confirm (the email link handler) sends a learner after they click a password-reset link.
// That click already signed them in, so this page only sets the new password.
export default function ResetPasswordPage() {
  const router = useRouter();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setHasSession(!!data.user));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }

    setSaving(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  const inputClass =
    "w-full bg-surface-mist border border-surface-line rounded-xl px-4 py-3 text-ink placeholder:text-ink-subtle/70 text-sm focus:outline-none focus:border-primary-500 focus:bg-surface-mist transition-all";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-surface-crimson rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-surface-teal rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <BrandLogo href="/" size={56} tone="light" priority />
        </div>

        <div className="bg-white border border-surface-line rounded-2xl p-8 backdrop-blur-sm shadow-2xl">
          <div className="w-16 h-16 bg-surface-amber rounded-full flex items-center justify-center mx-auto mb-6">
            <KeyRound className="w-8 h-8 text-secondary-700" />
          </div>

          {hasSession === null ? (
            <div className="flex justify-center py-6">
              <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
            </div>
          ) : !hasSession ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-ink mb-2">Link expired</h1>
              <p className="text-ink-muted text-sm mb-6">
                This password-reset link is invalid or has expired. Request a new one to continue.
              </p>
              <Link
                href={FORGOT_PASSWORD_PATH}
                className="inline-block w-full bg-primary-500 text-white font-semibold py-3 rounded-full"
              >
                Send a new link
              </Link>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ink mb-1 text-center">Choose a new password</h1>
              <p className="text-ink-muted text-sm mb-8 text-center">
                You&apos;ll use it the next time you sign in.
              </p>

              {error && (
                <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="relative">
                  <input
                    id="reset-password-new"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                    placeholder="New password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <input
                  id="reset-password-confirm"
                  type={showPassword ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
                  placeholder="Confirm new password"
                  className={inputClass}
                />
                <button
                  id="reset-password-submit"
                  type="submit"
                  disabled={saving}
                  className="w-full bg-primary-500 hover:bg-primary-700 text-white font-semibold py-3 rounded-full transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save password
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
