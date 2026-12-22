import Link from "next/link";
import { ArrowRight, Check, Compass, Hourglass } from "lucide-react";
import { COURSE_FINDER_PATH } from "@/lib/routes";

type Step = { title: string; body: string; done: boolean };

/**
 * Shown on the dashboard overview to a learner with no active course: what
 * they've done so far and what comes next, so a new account never lands on a
 * page of empty cards.
 */
export function GettingStarted() {
  const steps: Step[] = [
    { title: "Create your account", body: "Done. Welcome to Code Illustrated.", done: true },
    { title: "Verify your email", body: "Done. Your account is active.", done: true },
    {
      title: "Choose a course",
      body: "Answer three quick questions, or browse every course with its ages, level and prices.",
      done: false,
    },
    {
      title: "Enrol",
      body: "Choose live group classes or self-paced learning on the course page and pay by card.",
      done: false,
    },
    {
      title: "Start learning",
      body: "Self-paced lessons open straight away. For live classes we place you in a class and email your schedule.",
      done: false,
    },
  ];
  const next = steps.findIndex((s) => !s.done);

  return (
    <section
      aria-labelledby="getting-started-title"
      className="relative overflow-hidden rounded-2xl border border-surface-amber-line bg-gradient-to-br from-surface-amber via-white to-surface-teal p-6 sm:p-7"
    >
      <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-surface-crimson blur-3xl" />
      <div className="relative">
        <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-secondary-700">Getting started</p>
        <h2 id="getting-started-title" className="text-xl font-bold text-ink">
          Let&apos;s find your first course
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {steps.filter((s) => s.done).length} of {steps.length} steps done
        </p>

        <ol className="mt-6 space-y-4">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step.done
                    ? "bg-green-500/20 text-green-700"
                    : i === next
                      ? "bg-secondary-400 text-ink"
                      : "border border-accent-200 text-ink-subtle"
                }`}
              >
                {step.done ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-semibold ${step.done ? "text-ink-muted line-through decoration-ink/20" : "text-ink"}`}>
                  {step.title}
                </p>
                {!step.done && <p className="mt-0.5 text-sm text-ink-muted">{step.body}</p>}
                {i === next && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href={COURSE_FINDER_PATH}
                      className="inline-flex items-center gap-2 rounded-full bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-primary-700"
                    >
                      <Compass className="h-4 w-4" /> Find your course
                    </Link>
                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-2 rounded-xl border border-accent-200 px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-mist hover:text-ink"
                    >
                      Browse all courses <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** For a learner with a live seat who hasn't been placed in a class yet. */
export function AwaitingPlacement({ courseTitles }: { courseTitles: string[] }) {
  if (!courseTitles.length) return null;
  return (
    <div className="flex gap-4 rounded-2xl border border-accent-200 bg-surface-teal p-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-teal text-accent-600">
        <Hourglass className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">You&apos;re in. We&apos;re placing you in a class.</p>
        <p className="mt-0.5 text-sm text-ink-muted">
          We&apos;ll email your class schedule for {courseTitles.join(" and ")} once you&apos;re placed. Your classes
          then appear under Schedule. Lessons you can open already are under My Courses.
        </p>
      </div>
    </div>
  );
}
