import Link from "next/link";
import { loginPath, signupPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The switch at the top of /login and /signup. Keeps the page to return to. */
export function AccountTabs({ current, redirectTo }: { current: "login" | "signup"; redirectTo?: string | null }) {
  const tabs = [
    { id: "login", label: "Sign in", href: loginPath(redirectTo) },
    { id: "signup", label: "Create your account", href: signupPath(redirectTo) },
  ] as const;
  return (
    <nav aria-label="Account" className="mb-7 grid grid-cols-[2fr_3fr] gap-1 rounded-xl border border-surface-line bg-surface-mist p-1">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          aria-current={tab.id === current ? "page" : undefined}
          className={cn(
            "flex min-h-[44px] items-center justify-center rounded-lg px-2 text-center text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
            tab.id === current ? "bg-white text-ink shadow-sm" : "text-primary-600 hover:bg-white/70"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
