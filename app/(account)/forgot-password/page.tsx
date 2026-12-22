"use client";

import { useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { LOGIN_PATH } from "@/lib/routes";
import { KeyRound, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useCaptcha } from "@/components/auth/captcha";

// Emails a password-reset link (supabase/templates/recovery.html). Supabase
// answers the same way whether or not the address has an account, so the
// confirmation below doesn't reveal which emails are registered.
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const captcha = useCaptcha();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setError("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/confirm`,
      captchaToken: captcha.token,
    });
    // Each CAPTCHA token works once.
    captcha.reset();
    if (resetError) {
      setError(resetError.message);
      setState("idle");
      return;
    }
    setState("sent");
  }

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
            {state === "sent" ? (
              <MailCheck className="w-8 h-8 text-secondary-700" />
            ) : (
              <KeyRound className="w-8 h-8 text-secondary-700" />
            )}
          </div>

          {state === "sent" ? (
            <div className="text-center">
              <h1 className="text-2xl font-bold text-ink mb-2">Check your inbox</h1>
              <p className="text-ink-muted text-sm">
                If an account exists for <span className="text-ink">{email.trim()}</span>, we&apos;ve
                emailed it a link to choose a new password. The link expires in one hour.
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-ink mb-1 text-center">Forgot your password?</h1>
              <p className="text-ink-muted text-sm mb-8 text-center">
                Enter your email and we&apos;ll send you a link to choose a new one.
              </p>

              {error && (
                <div className="mb-6 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <input
                  id="forgot-password-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full bg-surface-mist border border-surface-line rounded-xl px-4 py-3 text-ink placeholder:text-ink-subtle/70 text-sm focus:outline-none focus:border-primary-500 focus:bg-surface-mist transition-all"
                />
                {captcha.widget}
                {captcha.error && <p className="text-red-600 text-xs text-center">{captcha.error}</p>}

                <button
                  id="forgot-password-submit"
                  type="submit"
                  disabled={state === "sending" || !captcha.ready}
                  className="w-full bg-primary-500 hover:bg-primary-700 text-white font-semibold py-3 rounded-full transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {state === "sending" && <Loader2 className="w-4 h-4 animate-spin" />}
                  Send reset link
                </button>
              </form>
            </>
          )}

          <p className="text-center text-ink-subtle text-sm mt-6">
            <Link href={LOGIN_PATH} className="text-secondary-700 hover:text-secondary-800 font-medium transition-colors">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
