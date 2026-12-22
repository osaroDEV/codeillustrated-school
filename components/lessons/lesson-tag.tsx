import { Lock } from "lucide-react";
import type { OutlineLesson } from "@/lib/lessons";

/** "Soon" for a self-paced learner's unwritten lesson; a lock where a group learner only gets a teaser. */
export function LessonTag({ lesson, teaser, selfPaced }: { lesson: Pick<OutlineLesson, "hasMaterial" | "is_preview">; teaser: boolean; selfPaced: boolean }) {
  if (selfPaced && !lesson.hasMaterial) {
    return <span className="ml-auto shrink-0 text-[10px] font-semibold uppercase tracking-wider text-secondary-700">Soon</span>;
  }
  if (teaser && lesson.hasMaterial && !lesson.is_preview) {
    return <Lock aria-label="Full notes in the self-paced course" className="ml-auto w-3 h-3 text-ink-subtle shrink-0" />;
  }
  return null;
}
