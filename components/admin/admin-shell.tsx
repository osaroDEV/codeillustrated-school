"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3, BookOpen, ClipboardList, CreditCard, Inbox, Key, LayoutDashboard, LogOut, Megaphone,
  Presentation, Users,
} from "lucide-react";
import { signOut } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";
import { LOGIN_PATH } from "@/lib/routes";

const ADMIN_NAV = [
  { href: "/admin/learners", label: "Learners", icon: Users },
  { href: "/admin/cohorts", label: "Cohorts", icon: Presentation },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/grading", label: "Grading", icon: ClipboardList },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/codes", label: "Invite Codes", icon: Key },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

const INSTRUCTOR_NAV = [
  { href: "/admin/cohorts", label: "My Cohorts", icon: Presentation },
  { href: "/admin/grading", label: "Grading", icon: ClipboardList },
];

export function AdminShell({
  role,
  children,
}: {
  role: "admin" | "instructor";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const nav = role === "admin" ? ADMIN_NAV : INSTRUCTOR_NAV;

  async function handleSignOut() {
    await signOut();
    router.push(LOGIN_PATH);
    router.refresh();
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-surface-line bg-white/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <BrandLogo
            tone="light"
            href={role === "admin" ? "/admin" : "/admin/cohorts"}
            size={44}
            subtitle={role === "admin" ? "Admin panel" : "Teaching"}
          />
          <div className="flex items-center gap-5">
            <Link
              href="/dashboard"
              aria-label="Dashboard"
              className="flex items-center gap-2 text-ink-subtle hover:text-ink text-sm transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" /> <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <button
              id="admin-signout-btn"
              onClick={handleSignOut}
              type="button"
              className="flex min-h-[40px] items-center gap-2 rounded-full border border-surface-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" /> Log out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1 bg-white border border-surface-line rounded-2xl p-1 mb-8 w-fit max-w-full overflow-x-auto">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  active ? "bg-surface-crimson text-primary-700" : "text-ink-subtle hover:text-ink hover:bg-surface-mist"
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {children}
      </div>
    </div>
  );
}
