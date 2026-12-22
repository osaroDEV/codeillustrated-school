"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { signInWithGoogle } from "@/lib/auth";

/**
 * "Continue with Google", above the email form on /login and /signup. Hidden
 * until NEXT_PUBLIC_GOOGLE_SIGN_IN=on, which should only be set once Google is
 * turned on in that environment's Supabase project (see supabase/README.md).
 */
export function GoogleButton({ redirectTo }: { redirectTo?: string | null }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  if (process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN !== "on") return null;

  async function start() {
    setLoading(true);
    setError("");
    // On success the browser is already leaving for Google.
    const { error: oauthError } = await signInWithGoogle(redirectTo);
    if (oauthError) {
      setError("We couldn't reach Google. Please try again, or use your email below.");
      setLoading(false);
    }
  }

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={start}
        disabled={loading}
        className="flex min-h-[48px] w-full items-center justify-center gap-3 rounded-xl border border-surface-line bg-white px-4 font-semibold text-[#1f1f1f] transition-colors hover:bg-surface-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <GoogleLogo />}
        Continue with Google
      </button>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm text-red-600">
          {error}
        </p>
      )}
      <div className="mt-6 flex items-center gap-3 text-xs text-ink-muted">
        <span className="h-px flex-1 bg-surface-line" />
        or use your email
        <span className="h-px flex-1 bg-surface-line" />
      </div>
    </div>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
