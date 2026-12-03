import { z } from "zod";
import { lessonBlockSchema, MAX_LESSON_BLOCKS } from "./admin-schemas";

// Turns a course's lesson files (content/courses/<course>/) into the modules,
// lessons and blocks that scripts/import-lessons.ts writes to Supabase. Pure:
// the script does the file and database work.
//
// A lesson file is Markdown with simple front matter:
//
//   ---
//   title: Welcome to the Web
//   duration_min: 60
//   preview: true
//   ---
//   Intro and objectives (the first block: what group-class learners see)
//   <!-- block -->
//   The next section of notes…
//   ```quiz
//   title: Check your understanding
//   pass: 70
//   ? What does HTML stand for?
//   - Hyper Tool Markup Language
//   + HyperText Markup Language
//   ```
//   ::: assignment Final project
//   The brief, in Markdown…
//   :::
//
// `<!-- block -->` starts a new text block. A quiz fence and an assignment
// section each become their own block wherever they appear.

export type ImportBlock = z.infer<typeof lessonBlockSchema>;

export interface ImportLesson {
  title: string;
  duration_min: number | null;
  is_preview: boolean;
  /** null for a placeholder: the import leaves its blocks alone. */
  blocks: ImportBlock[] | null;
}

export interface ImportModule {
  title: string;
  lessons: ImportLesson[];
}

const courseFileSchema = z.object({
  modules: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        lessons: z.array(
          z.union([
            z.string().regex(/\.md$/, "Lesson files end in .md"),
            z.object({ title: z.string().trim().min(1).max(200), duration_min: z.number().int().positive().optional() }),
          ])
        ),
      })
    )
    .min(1),
});

export type CourseFile = z.infer<typeof courseFileSchema>;

export class LessonImportError extends Error {}

export function parseCourseFile(json: string): CourseFile {
  const result = courseFileSchema.safeParse(JSON.parse(json));
  if (!result.success) throw new LessonImportError(`course.json: ${result.error.issues.map((i) => i.message).join("; ")}`);
  return result.data;
}

/** Builds the whole course, reading each lesson file through `read`. */
export function buildCourse(course: CourseFile, read: (file: string) => string): ImportModule[] {
  return course.modules.map((m) => ({
    title: m.title,
    lessons: m.lessons.map((entry) =>
      typeof entry === "string"
        ? parseLessonFile(read(entry), entry)
        : { title: entry.title, duration_min: entry.duration_min ?? null, is_preview: false, blocks: null }
    ),
  }));
}

const BLOCK_BREAK = /^<!--\s*block\s*-->\s*$/;
const QUIZ_FENCE = /^```quiz\s*$/;
const FENCE_END = /^```\s*$/;
const ASSIGNMENT_START = /^:::\s*assignment\s+(.+?)\s*$/;
const ASSIGNMENT_END = /^:::\s*$/;

export function parseLessonFile(source: string, file: string): ImportLesson {
  const fail = (line: number | null, message: string): never => {
    throw new LessonImportError(`${file}${line ? `:${line}` : ""}: ${message}`);
  };

  const lines = source.replace(/\r\n/g, "\n").split("\n");
  if (lines[0]?.trim() !== "---") fail(1, "start with front matter between --- lines");
  const end = lines.indexOf("---", 1);
  if (end < 0) fail(1, "close the front matter with a --- line");

  const meta = new Map<string, string>();
  for (let i = 1; i < end; i++) {
    const match = lines[i].match(/^(\w+):\s*(.*?)\s*$/);
    if (!match) fail(i + 1, `front matter lines look like "key: value"`);
    else meta.set(match[1], match[2]);
  }
  const title = meta.get("title") ?? fail(null, "front matter needs a title");
  const duration = meta.get("duration_min");
  if (duration !== undefined && !/^\d+$/.test(duration)) fail(null, "duration_min must be a whole number of minutes");

  const raw: unknown[] = [];
  let text: string[] = [];
  const flushText = () => {
    const content = text.join("\n").trim();
    if (content) raw.push({ kind: "text", content });
    text = [];
  };

  for (let i = end + 1; i < lines.length; i++) {
    const line = lines[i];
    if (BLOCK_BREAK.test(line)) {
      flushText();
    } else if (QUIZ_FENCE.test(line)) {
      flushText();
      const start = i + 1;
      const body: string[] = [];
      while (++i < lines.length && !FENCE_END.test(lines[i])) body.push(lines[i]);
      if (i >= lines.length) fail(start, "close the quiz with ```");
      raw.push(parseQuiz(body, (offset, message) => fail(start + 1 + offset, message)));
    } else if (ASSIGNMENT_START.test(line)) {
      flushText();
      const start = i + 1;
      const heading = line.match(ASSIGNMENT_START)![1];
      const body: string[] = [];
      while (++i < lines.length && !ASSIGNMENT_END.test(lines[i])) body.push(lines[i]);
      if (i >= lines.length) fail(start, "close the assignment with :::");
      raw.push({ kind: "assignment", title: heading, content: body.join("\n").trim(), is_required: true });
    } else {
      text.push(line);
    }
  }
  flushText();

  if (raw.length > MAX_LESSON_BLOCKS) fail(null, `a lesson can have at most ${MAX_LESSON_BLOCKS} blocks (this one has ${raw.length})`);
  const blocks = raw.map((block, n) => {
    const result = lessonBlockSchema.safeParse(block);
    if (!result.success) fail(null, `block ${n + 1}: ${result.error.issues.map((x) => x.message).join("; ")}`);
    return result.data as ImportBlock;
  });

  return {
    title,
    duration_min: duration ? Number(duration) : null,
    is_preview: meta.get("preview") === "true",
    blocks,
  };
}

/** `? question` starts a question; `- wrong` and `+ right` are its options. */
function parseQuiz(lines: string[], fail: (offset: number, message: string) => never) {
  let title: string | undefined;
  let passMark = 70;
  const questions: { question: string; options: string[]; correct: number }[] = [];

  lines.forEach((line, n) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const setting = trimmed.match(/^(title|pass):\s*(.+)$/);
    if (setting && questions.length === 0) {
      if (setting[1] === "title") title = setting[2];
      else if (/^\d+$/.test(setting[2])) passMark = Number(setting[2]);
      else fail(n, "pass must be a percentage, like 70");
    } else if (trimmed.startsWith("? ")) {
      questions.push({ question: trimmed.slice(2).trim(), options: [], correct: -1 });
    } else if (/^[-+] /.test(trimmed)) {
      const q = questions[questions.length - 1] ?? fail(n, "an option needs a ? question above it");
      if (trimmed.startsWith("+")) {
        if (q.correct >= 0) fail(n, `"${q.question}" has more than one right answer`);
        q.correct = q.options.length;
      }
      q.options.push(trimmed.slice(2).trim());
    } else {
      fail(n, `quiz lines start with "? ", "- " or "+ " (got "${trimmed}")`);
    }
  });

  if (questions.length === 0) fail(0, "a quiz needs at least one question");
  for (const q of questions) if (q.correct < 0) fail(0, `"${q.question}" needs a right answer marked with +`);
  return { kind: "quiz", title, quiz: questions, pass_mark: passMark, is_required: true };
}
