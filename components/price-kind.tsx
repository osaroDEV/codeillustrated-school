import { lowestPriceKind } from "@/lib/course-groups";
import type { Course } from "@/lib/course-types";

/** Under a card's price: which option it's for, when a course has both. */
export function PriceKind({ course }: { course: Course }) {
  const kind = lowestPriceKind(course);
  if (!kind) return null;
  return (
    <span className="block text-[13px] font-semibold text-ink-muted">
      {kind === "self_paced" ? "Self-paced" : "Group classes"}
    </span>
  );
}
