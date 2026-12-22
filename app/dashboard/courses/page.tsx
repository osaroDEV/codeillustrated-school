import { getCurrentUser } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase";
import { getCourses } from "@/lib/courses";
import { CourseIcon } from "@/components/course-icon";
import { RedeemCodeCard } from "@/components/dashboard/redeem-code-card";
import { LocalTime } from "@/components/local-time";
import { ClaimCertificateButton } from "@/components/certificates/claim-button";
import { getLearnerSessions, type LearnerSession } from "@/lib/cohorts";
import { nextSessionAt } from "@/lib/schedule";
import { hasSeatAccess, type SubscriptionState } from "@/lib/billing";
import { LessonTag } from "@/components/lessons/lesson-tag";
import { getCourseOutlines, getCourseRecordings, getCourseResources, type CourseRecording, type CourseResource, type OutlineModule } from "@/lib/lessons";
import Link from "next/link";
import { COURSE_FINDER_PATH } from "@/lib/routes";
import { Award, Calendar, CheckCircle2, ChevronDown, Circle, Clock, BookOpen, ExternalLink, FileText, PlayCircle } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Courses | Code Illustrated Dashboard",
};

interface Requirements {
  items_total: number;
  items_passed: number;
  attendance_required: number | null;
  attendance_pct: number | null;
}

function isSelfPaced(enrollment: { source?: string | null; subscriptions?: unknown }) {
  const sub = enrollment.subscriptions as { offerings: { kind: string } | null } | null | undefined;
  return enrollment.source === "subscription" && sub?.offerings?.kind === "self_paced";
}

async function getEnrollments() {
  const empty = {
    enrollments: [],
    sessions: [] as LearnerSession[],
    outlines: new Map<string, OutlineModule[]>(),
    resources: [] as CourseResource[],
    courseRecordings: [] as CourseRecording[],
    certificates: new Map<string, string>(),
    requirements: new Map<string, Requirements>(),
  };
  try {
    const user = await getCurrentUser();
    if (!user) return empty;

    const admin = createAdminClient();
    const [{ data }, sessions] = await Promise.all([
      admin
        .from("enrollments")
        .select("*, cohorts(name), subscriptions(status, current_period_end, offerings(kind)), courses(certificate_price_usd, certificate_price_ngn)")
        .eq("user_id", user.id),
      getLearnerSessions(admin, user.id).catch(() => [] as LearnerSession[]),
    ]);
    const courseIds = (data ?? []).map((e) => e.course_id as string);
    const selfPacedIds = (data ?? []).filter(isSelfPaced).map((e) => e.course_id as string);
    const [outlines, resources, courseRecordings, { data: issued }, requirementRows] = await Promise.all([
      getCourseOutlines(admin, user.id, courseIds),
      getCourseResources(admin, courseIds),
      getCourseRecordings(admin, selfPacedIds),
      admin.from("certificates").select("code, course_id").eq("user_id", user.id).is("revoked_at", null),
      Promise.all(
        (data ?? [])
          .filter((e) => e.status === "active")
          .map(async (e) => {
            const { data: r } = await admin.rpc("course_requirements", {
              p_user_id: user.id,
              p_course_id: e.course_id,
              p_cohort_id: e.cohort_id,
            });
            return [e.course_id as string, r as Requirements] as const;
          })
      ),
    ]);
    return {
      enrollments: data || [],
      sessions,
      outlines,
      resources,
      courseRecordings,
      certificates: new Map((issued ?? []).map((c) => [c.course_id as string, c.code as string])),
      requirements: new Map(requirementRows),
    };
  } catch {
    return empty;
  }
}

export default async function CoursesPage() {
  const [{ enrollments, sessions, outlines, resources, courseRecordings, certificates, requirements }, courses] = await Promise.all([getEnrollments(), getCourses()]);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">My Courses</h1>
        <p className="text-ink-subtle text-sm mt-1">Track your progress across all enrolled courses</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="text-center py-16 bg-white border border-surface-line rounded-2xl">
          <BookOpen className="w-12 h-12 text-ink-subtle/40 mx-auto mb-4" />
          <p className="text-ink-subtle font-medium">No courses enrolled yet</p>
          <p className="text-ink-subtle text-sm mt-1">Choose a course to get started, or redeem an invite code below.</p>
          <Link
            href={COURSE_FINDER_PATH}
            className="inline-flex items-center gap-2 mt-5 rounded-full bg-primary-500 hover:bg-primary-700 transition-colors px-4 py-2.5 text-sm font-semibold text-white"
          >
            Find your course
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {enrollments.map((enrollment) => {
            const course = courses.find((c) => c.id === enrollment.course_id);
            const modules = outlines.get(enrollment.course_id) ?? [];
            const firstUnfinished = modules.findIndex((m) => m.lessons.some((l) => !l.done));
            const nextAt = nextSessionAt(enrollment, sessions);
            const cohortName = (enrollment.cohorts as { name: string } | null)?.name;
            const lapsed = !hasSeatAccess(enrollment, enrollment.subscriptions as SubscriptionState | null);
            const courseResources = resources.filter((r) => r.course_id === enrollment.course_id);
            const selfPaced = isSelfPaced(enrollment);
            const certificateCode = certificates.get(enrollment.course_id);
            const requirement = requirements.get(enrollment.course_id);
            const prices = enrollment.courses as { certificate_price_usd: number | string | null; certificate_price_ngn: number | string | null } | null;
            const certificatePrice =
              Number(prices?.certificate_price_usd ?? 0) > 0 || Number(prices?.certificate_price_ngn ?? 0) > 0
                ? { usd: Number(prices?.certificate_price_usd ?? 0), ngn: Number(prices?.certificate_price_ngn ?? 0) }
                : null;
            const selfPacedRecordings = courseRecordings.filter(
              (r) => r.course_id === enrollment.course_id && /^https?:\/\//i.test(r.recording_url)
            );
            const recordings = sessions.filter(
              (s) => s.cohort_id === enrollment.cohort_id && s.recording_url
            ).length;

            return (
              <div
                key={enrollment.id}
                className="bg-white border border-surface-line rounded-2xl overflow-hidden hover:border-accent-200 transition-all"
              >
                {/* Course header */}
                <div className="p-6 border-b border-surface-line">
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 ${course?.bg || "bg-surface-line"} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                      {course && <CourseIcon icon={course.icon} className={`w-7 h-7 ${course.color}`} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <h2 className="text-ink font-bold text-lg">{course?.title || enrollment.course_id}</h2>
                          <p className="text-ink-subtle text-sm">{course?.age} · {course?.duration} · {course?.level}</p>
                          {cohortName && <p className="text-accent-500 text-xs mt-0.5">Cohort: {cohortName}</p>}
                          {selfPaced && <p className="text-accent-500 text-xs mt-0.5">Self-paced</p>}
                        </div>
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                          enrollment.status === "active"
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : enrollment.status === "completed"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}>
                          {enrollment.status === "active" ? "In Progress" : enrollment.status === "completed" ? "Completed" : "Paused"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-ink-muted text-sm">Overall Progress</span>
                      <span className="text-ink font-bold">{enrollment.progress || 0}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-mist rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary-500 transition-all duration-700"
                        style={{ width: `${enrollment.progress || 0}%` }}
                      />
                    </div>
                    {enrollment.progress === 100 && (
                      <div className="flex items-center gap-2 mt-2 text-green-700 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Course completed!
                      </div>
                    )}
                  </div>
                </div>

                {lapsed && (
                  <div className="mx-6 mt-4 px-4 py-3 rounded-xl bg-surface-amber border border-surface-amber-line text-secondary-700 text-sm flex items-center justify-between gap-3 flex-wrap">
                    <span>Your subscription has lapsed. Renew it to open your lessons, join classes and watch recordings again.</span>
                    <Link href="/dashboard/billing" className="font-semibold underline underline-offset-2">Billing</Link>
                  </div>
                )}

                {enrollment.status === "completed" && (
                  <div className="mx-6 mt-4 px-4 py-3 rounded-xl bg-green-50 border border-green-200 flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-green-700 text-sm font-medium">You&apos;ve completed this course. Well done!</span>
                    {certificateCode ? (
                      <Link href={`/certificates/${certificateCode}`} className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                        <Award className="w-4 h-4 text-secondary-700" /> View certificate
                      </Link>
                    ) : (
                      <ClaimCertificateButton courseId={enrollment.course_id} price={certificatePrice} />
                    )}
                  </div>
                )}

                {requirement && (requirement.items_total > 0 || requirement.attendance_required !== null) && (
                  <p className="mx-6 mt-4 text-ink-muted text-xs">
                    To complete this course:
                    {requirement.items_total > 0 && ` ${requirement.items_passed} of ${requirement.items_total} quizzes and assignments passed.`}
                    {requirement.attendance_required !== null && ` Attendance ${requirement.attendance_pct ?? 0}% of ${requirement.attendance_required}% needed.`}
                  </p>
                )}

                {/* Session info */}
                <div className="px-6 py-4 flex items-center gap-6 flex-wrap">
                  {nextAt && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-secondary-700" />
                      <div>
                        <p className="text-ink-subtle text-[10px] uppercase tracking-wider">Next Session</p>
                        <LocalTime
                          iso={nextAt}
                          format={{ weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }}
                          className="text-ink text-sm font-medium"
                        />
                      </div>
                    </div>
                  )}
                  {recordings > 0 && (
                    <Link href="/dashboard/schedule" className="flex items-center gap-2 group">
                      <BookOpen className="w-4 h-4 text-primary-500" />
                      <div>
                        <p className="text-ink-subtle text-[10px] uppercase tracking-wider">Recordings</p>
                        <p className="text-ink text-sm font-medium group-hover:text-secondary-700 transition-colors">
                          {recordings} available →
                        </p>
                      </div>
                    </Link>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent-500" />
                    <div>
                      <p className="text-ink-subtle text-[10px] uppercase tracking-wider">Enrolled</p>
                      <p className="text-ink text-sm font-medium">
                        {new Date(enrollment.enrolled_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Lessons */}
                {modules.length > 0 && (
                  <div className="px-6 pb-6">
                    <p className="text-ink-subtle text-xs uppercase tracking-wider mb-3">Lessons</p>
                    <div className="space-y-2">
                      {modules.map((mod, i) => {
                        const finished = mod.lessons.filter((l) => l.done).length;
                        return (
                          <details key={mod.id} open={i === firstUnfinished} className="group rounded-xl border bg-surface-mist/60 border-surface-line">
                            <summary className="flex items-center gap-3 px-4 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                              <span className="flex-1 text-sm text-ink">{mod.title}</span>
                              <span className="text-ink-subtle text-xs">{finished}/{mod.lessons.length}</span>
                              <ChevronDown className="w-4 h-4 text-ink-subtle transition-transform group-open:rotate-180" />
                            </summary>
                            <ul className="px-2 pb-2">
                              {mod.lessons.map((l) => (
                                <li key={l.id}>
                                  <Link
                                    href={`/dashboard/courses/${enrollment.course_id}/lessons/${l.id}`}
                                    className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-ink-muted hover:text-ink hover:bg-surface-mist"
                                  >
                                    {l.done ? <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" /> : <Circle className="w-4 h-4 text-ink-subtle shrink-0" />}
                                    <span className="truncate">{l.title}</span>
                                    <LessonTag lesson={l} teaser={!selfPaced} selfPaced={selfPaced} />
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </details>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Recordings for self-paced subscribers, from any cohort */}
                {selfPaced && !lapsed && enrollment.status !== "paused" && selfPacedRecordings.length > 0 && (
                  <div className="px-6 pb-6">
                    <p className="text-ink-subtle text-xs uppercase tracking-wider mb-3">Class recordings</p>
                    <div className="space-y-2">
                      {selfPacedRecordings.map((r) => (
                        <a
                          key={r.id}
                          href={r.recording_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-surface-mist/60 border-surface-line hover:border-accent-200 transition-colors"
                        >
                          <PlayCircle className="w-4 h-4 text-accent-500 shrink-0" />
                          <span className="min-w-0 flex-1 text-sm text-ink truncate">{r.title}</span>
                          <LocalTime iso={r.starts_at} format={{ day: "numeric", month: "short", year: "numeric" }} className="text-ink-subtle text-xs shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Resources */}
                {!lapsed && enrollment.status !== "paused" && courseResources.length > 0 && (
                  <div className="px-6 pb-6">
                    <p className="text-ink-subtle text-xs uppercase tracking-wider mb-3">Resources</p>
                    <div className="space-y-2">
                      {courseResources.map((r) => (
                        <a
                          key={r.id}
                          href={`/api/resources/${r.id}/open`}
                          target="_blank"
                          rel="noopener"
                          className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-surface-mist/60 border-surface-line hover:border-accent-200 transition-colors"
                        >
                          {r.kind === "file" ? <FileText className="w-4 h-4 text-accent-500 shrink-0" /> : <ExternalLink className="w-4 h-4 text-accent-500 shrink-0" />}
                          <span className="min-w-0">
                            <span className="block text-sm text-ink truncate">{r.title}</span>
                            {r.description && <span className="block text-xs text-ink-subtle truncate">{r.description}</span>}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {enrollment.notes && (
                  <div className="px-6 pb-6">
                    <div className="bg-surface-amber border border-surface-amber-line rounded-xl p-4">
                      <p className="text-secondary-700 text-xs font-semibold uppercase tracking-wider mb-1.5">Instructor Notes</p>
                      <p className="text-ink-muted text-sm leading-relaxed">{enrollment.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8">
        <RedeemCodeCard />
      </div>
    </div>
  );
}
