import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Download, ExternalLink, Lock, MessageCircle, PlayCircle, Video } from "lucide-react";
import { createAdminClient } from "@/lib/supabase";
import { requireUser } from "@/lib/supabase-server";
import { canTrackProgress, canViewLesson, storedFileName, videoEmbedUrl } from "@/lib/lesson-access";
import { getCourseOutlines, getLessonBlocks, getLessonClasses, getLessonRecordings, loadLesson, type LessonBlock, type LessonClass, type OutlineModule } from "@/lib/lessons";
import { joinState } from "@/lib/schedule";
import { LocalTime } from "@/components/local-time";
import { CompleteButton } from "@/components/lessons/complete-button";
import { LessonMarkdown } from "@/components/lessons/lesson-markdown";
import { LessonTag } from "@/components/lessons/lesson-tag";
import { QuizBlock } from "@/components/lessons/quiz-block";
import { AssignmentBlock } from "@/components/lessons/assignment-block";
import { publicQuiz } from "@/lib/assessments";
import { getBlockStates, type BlockState } from "@/lib/assessments-server";
import { WHATSAPP_URL } from "@/components/marketing/ui";
import { whatsAppLink } from "@/lib/course-finder";

export const metadata: Metadata = { title: "Lesson | Code Illustrated Dashboard" };
export const dynamic = "force-dynamic";

type Params = { params: Promise<{ courseId: string; lessonId: string }> };

const lessonHref = (courseId: string, lessonId: string) => `/dashboard/courses/${courseId}/lessons/${lessonId}`;

export default async function LessonPage({ params }: Params) {
  const { courseId, lessonId } = await params;
  const user = await requireUser();
  const admin = createAdminClient();

  const found = await loadLesson(admin, user, lessonId);
  if (!found || found.courseId !== courseId) notFound();
  const { lesson, seat } = found;

  const { data: course } = await admin.from("courses").select("title, slug").eq("id", courseId).maybeSingle();
  const courseTitle = course?.title ?? "Course";

  if (!canViewLesson(seat.access)) {
    const lapsedSubscription = seat.access === "lapsed" && seat.source === "subscription";
    return (
      <div className="p-6 lg:p-8 max-w-xl mx-auto">
        <div className="text-center py-14 px-6 bg-white border border-surface-line rounded-2xl">
          <Lock className="w-10 h-10 text-ink-subtle mx-auto mb-4" />
          <h1 className="text-ink font-bold text-lg">{lesson.title}</h1>
          <p className="text-ink-muted text-sm mt-2">
            {seat.access === "none"
              ? `Enrol in ${courseTitle} to open this lesson.`
              : lapsedSubscription
                ? "Your subscription has lapsed. Renew it to open your lessons again."
                : "Your place on this course is paused. Please contact us to pick it up again."}
          </p>
          <Link
            href={seat.access === "none" && course ? `/courses/${course.slug}#enroll` : lapsedSubscription ? "/dashboard/billing" : "/contact-us"}
            className="inline-block mt-5 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-primary-500 hover:bg-primary-700 transition-colors"
          >
            {seat.access === "none" ? "See enrolment options" : lapsedSubscription ? "Go to billing" : "Contact us"}
          </Link>
        </div>
      </div>
    );
  }

  const [outlines, allBlocks, classes] = await Promise.all([
    getCourseOutlines(admin, user.id, [courseId]),
    getLessonBlocks(admin, lesson.id),
    seat.access !== "enrolled"
      ? Promise.resolve([])
      : seat.selfPaced
        ? getLessonRecordings(admin, lesson.id)
        : getLessonClasses(admin, lesson.id, seat.cohortId),
  ]);
  // Group-class learners get the opening text block as a teaser. The rest of the
  // material is the self-paced course, and is never sent to their browser.
  const teaser = seat.material === "teaser";
  const blocks = teaser ? allBlocks.slice(0, allBlocks[0]?.kind === "text" ? 1 : 0) : allBlocks;
  const locked = teaser ? allBlocks.slice(blocks.length) : [];
  const states = await getBlockStates(admin, user.id, blocks.filter((b) => b.kind === "quiz" || b.kind === "assignment").map((b) => b.id));
  const modules = outlines.get(courseId) ?? [];
  const flat = modules.flatMap((m) => m.lessons);
  const index = flat.findIndex((l) => l.id === lesson.id);
  const openable = (l: (typeof flat)[number]) => seat.access !== "preview" || l.is_preview;
  const prev = flat.slice(0, Math.max(index, 0)).reverse().find(openable) ?? null;
  const next = index >= 0 ? flat.slice(index + 1).find(openable) ?? null : null;
  const nextHref = next ? lessonHref(courseId, next.id) : null;
  const done = index >= 0 && flat[index].done;

  const empty = allBlocks.length === 0 && lesson.type !== "live";
  const comingSoon = allBlocks.length === 0 && seat.selfPaced;
  const showClasses = lesson.type === "live" && !(seat.selfPaced && classes.length === 0);

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto">
      <Link href="/dashboard/courses" className="inline-flex items-center gap-1.5 text-ink-subtle hover:text-ink text-xs mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> My Courses
      </Link>

      <div className="grid lg:grid-cols-[1fr_300px] gap-8 items-start">
        <div className="min-w-0">
          <p className="text-accent-500 text-xs font-semibold">{courseTitle}</p>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-ink mt-1">{lesson.title}</h1>
          {lesson.duration_min && <p className="text-ink-subtle text-sm mt-1">{lesson.duration_min} minutes</p>}
          {seat.access === "preview" && (
            <p className="mt-3 inline-block text-xs font-semibold text-secondary-700 bg-surface-amber border border-surface-amber-line rounded-full px-3 py-1">
              Free preview
            </p>
          )}

          <div className="mt-6 space-y-6">
            {showClasses && <LiveClasses classes={classes} enrolled={seat.access === "enrolled"} selfPaced={seat.selfPaced} />}
            {blocks.map((block) => (
              <Block key={block.id} block={block} lessonTitle={lesson.title} interactive={canTrackProgress(seat.access)} state={states.get(block.id)} />
            ))}
            {locked.length > 0 && <LockedMaterial blocks={locked} courseTitle={courseTitle} lessonTitle={lesson.title} />}
            {comingSoon ? (
              <p className="p-4 rounded-xl bg-white border border-surface-line text-sm text-ink-muted">
                <span className="font-semibold text-ink">Coming soon.</span> We&apos;re writing this lesson now. It will appear here as soon as it&apos;s ready.
              </p>
            ) : (
              empty && <p className="text-ink-subtle text-sm">The material for this lesson hasn&apos;t been added yet.</p>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-surface-line flex items-center justify-between gap-4 flex-wrap">
            {canTrackProgress(seat.access) && !comingSoon ? <CompleteButton lessonId={lesson.id} done={done} nextHref={nextHref} /> : <span />}
            <div className="flex items-center gap-4 text-sm">
              {prev && (
                <Link href={lessonHref(courseId, prev.id)} className="inline-flex items-center gap-1 text-ink-muted hover:text-ink">
                  <ArrowLeft className="w-4 h-4" /> Previous
                </Link>
              )}
              {next && (
                <Link href={lessonHref(courseId, next.id)} className="inline-flex items-center gap-1 text-ink-muted hover:text-ink">
                  Next <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        <CourseOutline
          courseId={courseId}
          modules={modules}
          currentId={lesson.id}
          previewOnly={seat.access === "preview"}
          teaser={teaser}
          selfPaced={seat.selfPaced}
        />
      </div>
    </div>
  );
}

function Block({
  block,
  lessonTitle,
  interactive,
  state,
}: {
  block: LessonBlock;
  lessonTitle: string;
  interactive: boolean;
  state: BlockState | undefined;
}) {
  if (block.kind === "text") return <LessonMarkdown>{block.content ?? ""}</LessonMarkdown>;

  if (block.kind === "quiz") {
    return (
      <QuizBlock
        blockId={block.id}
        title={block.title}
        questions={publicQuiz(block.quiz ?? [])}
        passMark={block.pass_mark}
        required={block.is_required}
        interactive={interactive}
        bestScore={state?.bestScore ?? null}
        passed={state?.passed ?? false}
      />
    );
  }

  if (block.kind === "assignment") {
    return (
      <AssignmentBlock blockId={block.id} title={block.title} required={block.is_required} interactive={interactive} submission={state?.submission ?? null}>
        <LessonMarkdown>{block.content ?? ""}</LessonMarkdown>
      </AssignmentBlock>
    );
  }

  if (block.kind === "file") {
    return (
      <a
        href={`/api/lesson-blocks/${block.id}/file`}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-ink bg-surface-line hover:bg-surface-line border border-surface-line"
      >
        <Download className="w-4 h-4" /> {block.title || storedFileName(block.file_path ?? "")}
      </a>
    );
  }

  const link = block.video_url ?? "";
  const embed = videoEmbedUrl(link);
  if (!embed) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-accent-500 hover:text-ink text-sm">
        <PlayCircle className="w-4 h-4" /> {block.title || "Watch the video"} <ExternalLink className="w-3.5 h-3.5" />
      </a>
    );
  }
  return (
    <figure>
      <div className="aspect-video rounded-2xl overflow-hidden bg-black border border-surface-line">
        <iframe
          src={embed}
          title={block.title || lessonTitle}
          className="w-full h-full"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
      {block.title && <figcaption className="text-ink-muted text-sm mt-2">{block.title}</figcaption>}
    </figure>
  );
}

/** What a group-class learner is missing, and how to ask for it. */
function LockedMaterial({ blocks, courseTitle, lessonTitle }: { blocks: LessonBlock[]; courseTitle: string; lessonTitle: string }) {
  const count = (kind: LessonBlock["kind"]) => blocks.filter((b) => b.kind === kind).length;
  const sections = count("text") + count("file") + count("video");
  const quizzes = count("quiz");
  const projects = count("assignment");
  const parts = [
    sections > 0 && `${sections} more ${sections === 1 ? "section" : "sections"} of notes`,
    quizzes > 0 && (quizzes === 1 ? "a quiz" : `${quizzes} quizzes`),
    projects > 0 && (projects === 1 ? "a project" : `${projects} projects`),
  ].filter(Boolean);
  const message = `Hi! I'm in the ${courseTitle} group class. I'd like the self-paced notes, starting with "${lessonTitle}".`;
  return (
    <div className="p-5 rounded-2xl bg-white border border-surface-line">
      <div className="flex items-start gap-3">
        <Lock className="w-5 h-5 text-secondary-700 shrink-0 mt-0.5" />
        <div>
          <p className="text-ink font-semibold">The rest of this lesson is in the self-paced course</p>
          {parts.length > 0 && <p className="text-ink-muted text-sm mt-1">Inside: {parts.join(" · ")}.</p>}
          <p className="text-ink-muted text-sm mt-1">You learn this lesson in your live classes. Want the full notes too? Message us.</p>
          <a
            href={whatsAppLink(WHATSAPP_URL, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-primary-500 hover:bg-primary-700 transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> Ask about self-paced notes
          </a>
        </div>
      </div>
    </div>
  );
}

function LiveClasses({ classes, enrolled, selfPaced }: { classes: LessonClass[]; enrolled: boolean; selfPaced: boolean }) {
  if (classes.length === 0 && selfPaced) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-surface-line text-sm text-ink-muted">
        <Video className="w-5 h-5 text-accent-500 shrink-0" />
        <span>This lesson is taught in our live classes. If a recording is shared, it will appear here.</span>
      </div>
    );
  }
  if (classes.length === 0) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-white border border-surface-line text-sm text-ink-muted">
        <Video className="w-5 h-5 text-accent-500 shrink-0" />
        <span>
          This lesson is taught live.{" "}
          {enrolled && <Link href="/dashboard/schedule" className="text-accent-500 underline underline-offset-2">See your class schedule</Link>}
        </span>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {classes.map((c) => {
        const state = joinState(c);
        return (
          <div key={c.id} className="flex items-center justify-between gap-3 flex-wrap p-4 rounded-xl bg-white border border-surface-line">
            <div>
              <p className="text-ink text-sm font-medium">{c.title || "Live class"}</p>
              <LocalTime iso={c.starts_at} className="text-ink-muted text-xs" />
            </div>
            <div className="flex items-center gap-3 text-sm">
              {state === "open" && !selfPaced && (
                <a href={`/api/sessions/${c.id}/join`} className="px-4 py-2 rounded-full font-semibold text-white bg-primary-500 hover:bg-primary-700 transition-colors">
                  Join class
                </a>
              )}
              {c.recording_url && /^https?:\/\//i.test(c.recording_url) && (
                <a href={c.recording_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent-500 hover:text-ink">
                  <PlayCircle className="w-4 h-4" /> Watch recording
                </a>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CourseOutline({
  courseId,
  modules,
  currentId,
  previewOnly,
  teaser,
  selfPaced,
}: {
  courseId: string;
  modules: OutlineModule[];
  currentId: string;
  previewOnly: boolean;
  /** A group-class learner: lessons with material are only a teaser for them. */
  teaser: boolean;
  selfPaced: boolean;
}) {
  return (
    <aside className="bg-white border border-surface-line rounded-2xl p-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto">
      {modules.map((m) => (
        <div key={m.id} className="mb-4 last:mb-0">
          <p className="text-ink-subtle text-[11px] uppercase tracking-wider mb-2">{m.title}</p>
          <ul className="space-y-0.5">
            {m.lessons.map((l) => {
              const locked = previewOnly && !l.is_preview;
              const icon = locked ? (
                <Lock className="w-3.5 h-3.5 text-ink-subtle/40 shrink-0" />
              ) : l.done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-green-700 shrink-0" />
              ) : (
                <Circle className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
              );
              const className = `flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm ${
                l.id === currentId ? "bg-surface-line text-ink" : locked ? "text-ink-subtle" : "text-ink-muted hover:text-ink hover:bg-surface-mist"
              }`;
              return (
                <li key={l.id}>
                  {locked ? (
                    <span className={className}>{icon}<span className="truncate">{l.title}</span></span>
                  ) : (
                    <Link href={lessonHref(courseId, l.id)} aria-current={l.id === currentId ? "page" : undefined} className={className}>
                      {icon}<span className="truncate">{l.title}</span>
                      <LessonTag lesson={l} teaser={teaser} selfPaced={selfPaced} />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </aside>
  );
}
