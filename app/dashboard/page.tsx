import { NoteReplies, type NoteReply } from "@/components/notes/note-replies";
import { getCurrentUser } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase";
import { getCourses } from "@/lib/courses";
import { CourseIcon } from "@/components/course-icon";
import { RedeemCodeCard } from "@/components/dashboard/redeem-code-card";
import { AwaitingPlacement, GettingStarted } from "@/components/dashboard/getting-started";
import { LocalTime } from "@/components/local-time";
import { UpcomingSessions } from "@/components/schedule/session-list";
import { getLearnerSessions } from "@/lib/cohorts";
import { nextSessionAt } from "@/lib/schedule";
import {
  BookOpen, TrendingUp, Calendar, Megaphone,
  Clock, ChevronRight, Zap, FileText,
} from "lucide-react";
import Link from "next/link";
import { COURSE_FINDER_PATH } from "@/lib/routes";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard Overview | Code Illustrated",
};

async function getDashboardData() {
  try {
    const user = await getCurrentUser();
    if (!user) return null;

    const admin = createAdminClient();

    const [profileRes, enrollmentsRes, announcementsRes, notesRes, sessions] = await Promise.all([
      admin.from("profiles").select("full_name").eq("id", user.id).single(),
      admin.from("enrollments").select("*, subscriptions(offerings(kind))").eq("user_id", user.id),
      admin.from("announcements").select("*").order("created_at", { ascending: false }).limit(3),
      admin.from("learner_notes").select("*, learner_note_replies(id, author_id, body, created_at)").eq("user_id", user.id).order("created_at", { ascending: false }),
      getLearnerSessions(admin, user.id).catch(() => []),
    ]);

    return {
      user,
      profile: profileRes.data ?? null,
      enrollments: enrollmentsRes.error ? [] : (enrollmentsRes.data ?? []),
      announcements: announcementsRes.error ? [] : (announcementsRes.data ?? []),
      notes: notesRes.error ? [] : (notesRes.data ?? []),
      sessions,
    };
  } catch {
    return null;
  }
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage() {
  const [data, courses] = await Promise.all([getDashboardData(), getCourses()]);
  const firstName =
    data?.profile?.full_name?.split(" ")[0] ||
    (data?.user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ||
    data?.user?.email?.split("@")[0] ||
    "Learner";
  const enrollments = data?.enrollments || [];
  const announcements = data?.announcements || [];
  const notes = data?.notes || [];
  const sessions = data?.sessions || [];
  const courseTitles = Object.fromEntries(courses.map((c) => [c.id, c.title]));
  // A brand-new learner (or one whose seats have all lapsed) gets the
  // getting-started checklist instead of a page of empty cards.
  const isNew = !enrollments.some((e) => e.status === "active" || e.status === "completed");
  // Paid for a live seat but not placed in a class yet.
  const awaitingPlacement = enrollments
    .filter(
      (e) =>
        e.status === "active" &&
        !e.cohort_id &&
        e.source === "subscription" &&
        (e.subscriptions as { offerings: { kind: string } | null } | null)?.offerings?.kind !== "self_paced"
    )
    .map((e) => courseTitles[e.course_id] ?? e.course_id);

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-ink-subtle text-sm mb-1">{getGreeting()},</p>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">
          {firstName} 👋
        </h1>
        <p className="text-ink-subtle text-sm mt-1">
          {isNew ? "Welcome! Here's how to get going." : "Here's your learning progress at a glance"}
        </p>
      </div>

      {isNew && (
        <div className="mb-8">
          <GettingStarted />
        </div>
      )}
      {awaitingPlacement.length > 0 && (
        <div className="mb-8">
          <AwaitingPlacement courseTitles={awaitingPlacement} />
        </div>
      )}

      {/* Stats row */}
      <div className={`grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 ${isNew ? "hidden" : ""}`}>
        <div className="bg-white border border-surface-line rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-surface-crimson rounded-xl flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary-500" />
            </div>
            <span className="text-ink-muted text-sm">Enrolled</span>
          </div>
          <p className="text-3xl font-bold text-ink">{enrollments.length}</p>
          <p className="text-ink-subtle text-xs mt-1">
            {enrollments.length === 1 ? "course" : "courses"}
          </p>
        </div>

        <div className="bg-white border border-surface-line rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-surface-teal rounded-xl flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-accent-500" />
            </div>
            <span className="text-ink-muted text-sm">Avg. Progress</span>
          </div>
          <p className="text-3xl font-bold text-ink">
            {enrollments.length > 0
              ? Math.round(enrollments.reduce((a, e) => a + (e.progress || 0), 0) / enrollments.length)
              : 0}%
          </p>
          <p className="text-ink-subtle text-xs mt-1">across all courses</p>
        </div>

        <div className="bg-white border border-surface-line rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-surface-amber rounded-xl flex items-center justify-center">
              <Megaphone className="w-4 h-4 text-secondary-700" />
            </div>
            <span className="text-ink-muted text-sm">Announcements</span>
          </div>
          <p className="text-3xl font-bold text-ink">{announcements.length}</p>
          <p className="text-ink-subtle text-xs mt-1">from your school</p>
        </div>
      </div>

      {sessions.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-ink">Upcoming Classes</h2>
            <Link href="/dashboard/schedule" className="text-ink-subtle hover:text-ink text-xs flex items-center gap-1 transition-colors">
              Full schedule <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <UpcomingSessions sessions={sessions} courseTitles={courseTitles} limit={3} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Enrolled courses */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-ink">My Courses</h2>
            <Link href="/dashboard/courses" className="text-ink-subtle hover:text-ink text-xs flex items-center gap-1 transition-colors">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {enrollments.length === 0 ? (
            <div className="bg-white border border-surface-line rounded-2xl p-8 text-center">
              <Zap className="w-8 h-8 text-ink-subtle/40 mx-auto mb-3" />
              <p className="text-ink-subtle text-sm">Your courses will appear here once you enrol.</p>
              <Link href={COURSE_FINDER_PATH} className="inline-block mt-3 text-secondary-700 hover:text-secondary-800 text-xs font-medium transition-colors">
                Find your course →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enrollment) => {
                const course = courses.find((c) => c.id === enrollment.course_id);
                const nextAt = nextSessionAt(enrollment, sessions);
                return (
                  <div
                    key={enrollment.id}
                    className="bg-white border border-surface-line rounded-2xl p-5 hover:border-accent-200 transition-all group"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-11 h-11 ${course?.bg || "bg-surface-line"} rounded-xl flex items-center justify-center flex-shrink-0`}>
                        {course && <CourseIcon icon={course.icon} className={`w-5 h-5 ${course.color}`} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-ink font-semibold text-sm">{course?.title || enrollment.course_id}</h3>
                          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                            enrollment.status === "active"
                              ? "bg-green-50 text-green-700"
                              : enrollment.status === "completed"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-amber-50 text-amber-800"
                          }`}>
                            {enrollment.status}
                          </span>
                        </div>
                        <p className="text-ink-subtle text-xs mt-0.5">{course?.duration} · {course?.level}</p>

                        {/* Progress bar */}
                        <div className="mt-3">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-ink-subtle text-xs">Progress</span>
                            <span className="text-ink font-medium text-xs">{enrollment.progress || 0}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-surface-line rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-500 rounded-full transition-all"
                              style={{ width: `${enrollment.progress || 0}%` }}
                            />
                          </div>
                        </div>

                        {/* Next session */}
                        {nextAt && (
                          <div className="mt-3 flex items-center gap-2 text-xs text-ink-subtle">
                            <Calendar className="w-3 h-3 text-secondary-700" />
                            <span>Next session: <LocalTime iso={nextAt} className="text-secondary-700" /></span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Announcements sidebar */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-ink">Latest Updates</h2>
            <Link href="/dashboard/announcements" className="text-ink-subtle hover:text-ink text-xs flex items-center gap-1 transition-colors">
              All <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {announcements.length === 0 ? (
            <div className="bg-white border border-surface-line rounded-2xl p-6 text-center">
              <Megaphone className="w-6 h-6 text-ink-subtle/40 mx-auto mb-2" />
              <p className="text-ink-subtle text-xs">No announcements yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {announcements.map((ann) => (
                <div key={ann.id} className="bg-white border border-surface-line rounded-2xl p-4 hover:border-accent-200 transition-all">
                  <h3 className="text-ink text-sm font-medium mb-1">{ann.title}</h3>
                  <p className="text-ink-subtle text-xs line-clamp-2">{ann.body}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-ink-subtle text-[10px]">
                    <Clock className="w-3 h-3" />
                    {new Date(ann.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notes from instructor */}
      {notes.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-secondary-700" />
            <h2 className="font-heading text-lg font-bold text-ink">Notes from Your Instructor</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map((note: { id: string; title: string | null; body: string; updated_at: string; learner_note_replies: NoteReply[] | null }) => (
              <div
                key={note.id}
                className="bg-surface-amber border border-surface-amber-line rounded-2xl p-5 hover:border-secondary-400 transition-all"
              >
                {note.title && (
                  <p className="text-secondary-700 text-sm font-semibold mb-2">{note.title}</p>
                )}
                <p className="text-ink-muted text-sm leading-relaxed whitespace-pre-wrap">{note.body}</p>
                <p className="text-ink-subtle/40 text-[10px] mt-3">
                  {new Date(note.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <NoteReplies noteId={note.id} replies={note.learner_note_replies} ownerId={data!.user.id} ownerLabel="You" staffLabel="Your instructor" />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 max-w-md">
        <RedeemCodeCard />
      </div>
    </div>
  );
}
