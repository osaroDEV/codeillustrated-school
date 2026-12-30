"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/auth";
import {
  LayoutDashboard,
  BookOpen,
  User,
  Megaphone,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  CalendarDays,
  Presentation,
  CreditCard,
  Compass,
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { COURSE_FINDER_PATH, LOGIN_PATH } from "@/lib/routes";

type NavItem = { href: string; label: string; icon: LucideIcon };

const learnItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/courses", label: "My Courses", icon: BookOpen },
  { href: "/dashboard/schedule", label: "Schedule", icon: CalendarDays },
  { href: "/dashboard/announcements", label: "Announcements", icon: Megaphone },
];

const accountItems: NavItem[] = [
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

interface SidebarProps {
  userName?: string;
  userEmail?: string;
  avatarUrl?: string | null;
  role?: "student" | "instructor" | "admin";
}

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardSidebar({ userName, userEmail, avatarUrl, role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    router.push(LOGIN_PATH);
    router.refresh();
  }

  const initials = userName
    ? userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const staffItems: NavItem[] =
    role === "admin"
      ? [{ href: "/admin", label: "Admin panel", icon: ShieldCheck }]
      : role === "instructor"
        ? [{ href: "/admin/cohorts", label: "Teaching", icon: Presentation }]
        : [];

  const NavLink = ({ item }: { item: NavItem }) => {
    const active = isActive(pathname, item.href);
    return (
      <Link
        href={item.href}
        onClick={() => setMobileOpen(false)}
        aria-current={active ? "page" : undefined}
        className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          active
            ? "bg-surface-crimson text-primary-700"
            : "text-ink-muted hover:bg-surface-mist hover:text-ink"
        }`}
      >
        {active && <span aria-hidden className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-primary-500" />}
        <item.icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-primary-500" : ""}`} />
        {item.label}
      </Link>
    );
  };

  const Group = ({ title, items }: { title: string; items: NavItem[] }) =>
    items.length ? (
      <div>
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">{title}</p>
        <div className="space-y-0.5">
          {items.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>
      </div>
    ) : null;

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="relative overflow-hidden border-b border-surface-line px-5 pb-5 pt-6">
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-20 h-44 w-44 rounded-full bg-surface-teal blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-10 h-36 w-36 rounded-full bg-surface-crimson blur-3xl" />
        <BrandLogo href="/dashboard" size={52} tone="light" subtitle="Learner dashboard" className="relative" priority />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Dashboard">
        <Group title="Learn" items={learnItems} />
        <Group title="Account" items={accountItems} />
        <Group title="Staff" items={staffItems} />
      </nav>

      {/* Discover + user */}
      <div className="space-y-3 border-t border-surface-line px-3 py-4">
        <div className="space-y-0.5">
          <Link
            href={COURSE_FINDER_PATH}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-secondary-700 transition-colors hover:bg-surface-amber"
          >
            <Compass className="h-[18px] w-[18px] shrink-0" />
            Find a course
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-surface-mist hover:text-ink"
          >
            <ArrowUpRight className="h-[18px] w-[18px] shrink-0" />
            Back to website
          </Link>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-white px-3 pt-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-500 text-xs font-bold text-white ring-2 ring-white">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{userName || "Learner"}</p>
            <p className="truncate text-xs text-ink-subtle">{userEmail}</p>
          </div>
        </div>
        <button
          id="dashboard-signout-btn"
          type="button"
          onClick={handleSignOut}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-surface-line bg-white text-sm font-medium text-ink transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col border-r border-surface-line bg-white lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile top bar (64px; the layout pads for it) */}
      <div className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-surface-line bg-white/95 px-4 backdrop-blur lg:hidden">
        <BrandLogo href="/dashboard" size={40} tone="light" subtitle="Learner dashboard" />
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-surface-mist hover:text-ink"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed bottom-0 left-0 top-0 z-50 w-72 border-r border-surface-line bg-white shadow-2xl lg:hidden">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-4 z-10 text-ink-subtle transition-colors hover:text-ink"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}
