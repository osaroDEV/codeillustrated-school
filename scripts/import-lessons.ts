// Loads a course's lesson files (content/courses/<course>/) into Supabase.
//
//   pnpm lessons:import --course junior-web-creator --env staging --dry-run
//   pnpm lessons:import --course junior-web-creator --env staging
//   pnpm lessons:import --course junior-web-creator --env production
//
// staging reads .env.local; production reads .env.production.local. Both need
// NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
//
// Modules and lessons are matched by position: existing rows are updated in
// place (keeping their ids, so learner ticks stay), new ones are added and
// leftovers are deleted. Blocks are saved through replace_lesson_blocks,
// reusing existing block ids by position, so quiz attempts and project
// submissions stay attached on a re-import. A placeholder lesson (a title in
// course.json with no file) keeps whatever blocks it has.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { buildCourse, LessonImportError, parseCourseFile, type ImportBlock, type ImportModule } from "../lib/lesson-import";
import { COURSE_FILES_BUCKET } from "../lib/lesson-access";

const ROOT = join(__dirname, "..");
const ENV_FILES = { staging: ".env.local", production: ".env.production.local" } as const;
const PARK = 10_000; // positions are moved out of the way here before renumbering

interface DbBlock {
  id: string;
  position: number;
  kind: ImportBlock["kind"];
  title: string | null;
  content: string | null;
  video_url: string | null;
  file_path: string | null;
  quiz: unknown;
  pass_mark: number;
  is_required: boolean;
}
interface DbLesson {
  id: string;
  title: string;
  position: number;
  type: string;
  is_preview: boolean;
  duration_min: number | null;
  is_published: boolean;
  lesson_blocks: DbBlock[];
}
interface DbModule {
  id: string;
  title: string;
  position: number;
  lessons: DbLesson[];
}

function args() {
  const argv = process.argv.slice(2);
  const value = (name: string) => {
    const i = argv.indexOf(`--${name}`);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const course = value("course");
  const env = value("env");
  if (!course || (env !== "staging" && env !== "production")) {
    console.error("Usage: pnpm lessons:import --course <course-id> --env staging|production [--dry-run]");
    process.exit(1);
  }
  return { course, env: env as keyof typeof ENV_FILES, dryRun: argv.includes("--dry-run") };
}

function readEnv(file: string): Record<string, string> {
  const path = join(ROOT, file);
  if (!existsSync(path)) throw new Error(`${file} not found`);
  const env: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return env;
}

/** The fields replace_lesson_blocks stores, in a fixed order, for comparing. */
function canon(b: Partial<DbBlock> & { kind: string }) {
  switch (b.kind) {
    case "text":
      return { kind: b.kind, content: b.content ?? null };
    case "quiz":
      return { kind: b.kind, title: b.title ?? null, quiz: b.quiz ?? null, pass_mark: b.pass_mark ?? 70, is_required: b.is_required ?? true };
    case "assignment":
      return { kind: b.kind, title: b.title ?? null, content: b.content ?? null, is_required: b.is_required ?? true };
    case "video":
      return { kind: b.kind, title: b.title ?? null, video_url: b.video_url ?? null };
    default:
      return { kind: b.kind, title: b.title ?? null, file_path: b.file_path ?? null };
  }
}

/** JSON with object keys sorted: jsonb columns don't keep key order. */
function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined);
    return `{${entries.sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
const same = (a: unknown, b: unknown) => stable(a) === stable(b);
const byPosition = <T extends { position: number }>(rows: T[]) => [...rows].sort((a, b) => a.position - b.position);

async function main() {
  const { course: courseId, env, dryRun } = args();
  const dir = join(ROOT, "content/courses", courseId);
  const modules: ImportModule[] = buildCourse(parseCourseFile(readFileSync(join(dir, "course.json"), "utf8")), (file) =>
    readFileSync(join(dir, file), "utf8")
  );

  const vars = readEnv(ENV_FILES[env]);
  const url = vars.NEXT_PUBLIC_SUPABASE_URL;
  const key = vars.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error(`${ENV_FILES[env]} needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY`);
  const db = createClient(url, key, { auth: { persistSession: false } });

  console.log(`${dryRun ? "Dry run: " : ""}${courseId} → ${env} (${new URL(url).host})\n`);

  const { data: course, error: courseError } = await db.from("courses").select("id, title").eq("id", courseId).maybeSingle();
  if (courseError) throw courseError;
  if (!course) throw new Error(`No course with id ${courseId}`);

  const { data, error } = await db
    .from("course_modules")
    .select(
      "id, title, position, lessons(id, title, position, type, is_preview, duration_min, is_published, lesson_blocks(id, position, kind, title, content, video_url, file_path, quiz, pass_mark, is_required))"
    )
    .eq("course_id", courseId);
  if (error) throw error;
  const existing = byPosition((data ?? []) as DbModule[]).map((m) => ({
    ...m,
    lessons: byPosition(m.lessons).map((l) => ({ ...l, lesson_blocks: byPosition(l.lesson_blocks) })),
  }));

  const changes: string[] = [];
  const run = async (description: string, action: () => PromiseLike<{ error: unknown }>) => {
    changes.push(description);
    if (dryRun) return;
    const { error } = await action();
    if (error) throw new Error(`${description}: ${(error as { message?: string }).message ?? JSON.stringify(error)}`);
  };

  // 1. Leftovers go first, so they can't hold a position the new outline needs.
  const deletedLessons = [
    ...existing.slice(modules.length).flatMap((m) => m.lessons),
    ...existing.slice(0, modules.length).flatMap((m, i) => m.lessons.slice(modules[i].lessons.length)),
  ];
  if (deletedLessons.length > 0) {
    const { count } = await db.from("lesson_progress").select("lesson_id", { count: "exact", head: true }).in("lesson_id", deletedLessons.map((l) => l.id));
    if (count) console.log(`Note: ${count} learner ticks are on lessons that will be deleted.`);
  }
  const deletedFiles = deletedLessons.flatMap((l) => l.lesson_blocks.map((b) => b.file_path).filter((p): p is string => !!p));
  for (const m of existing.slice(modules.length)) {
    await run(`delete module "${m.title}" and its ${m.lessons.length} lessons`, () => db.from("course_modules").delete().eq("id", m.id));
  }
  for (let i = 0; i < Math.min(existing.length, modules.length); i++) {
    for (const l of existing[i].lessons.slice(modules[i].lessons.length)) {
      await run(`delete lesson "${l.title}"`, () => db.from("lessons").delete().eq("id", l.id));
    }
  }

  // 2. Park positions that are about to change, so renumbering can't collide.
  const keptModules = existing.slice(0, modules.length);
  if (keptModules.some((m, i) => m.position !== i + 1)) {
    for (const m of keptModules) {
      await run(`move module "${m.title}" aside`, () => db.from("course_modules").update({ position: PARK + m.position }).eq("id", m.id));
    }
  }
  for (let i = 0; i < keptModules.length; i++) {
    const kept = keptModules[i].lessons.slice(0, modules[i].lessons.length);
    if (kept.some((l, j) => l.position !== j + 1)) {
      for (const l of kept) {
        await run(`move lesson "${l.title}" aside`, () => db.from("lessons").update({ position: PARK + l.position }).eq("id", l.id));
      }
    }
  }

  // 3. Modules and lessons, in order.
  const unusedFiles: string[] = [...deletedFiles];
  for (let i = 0; i < modules.length; i++) {
    const target = modules[i];
    const position = i + 1;
    let mod = existing[i] as DbModule | undefined;
    if (mod) {
      if (mod.title !== target.title || mod.position !== position) {
        const id = mod.id;
        await run(`module ${position}: "${mod.title}" → "${target.title}"`, () =>
          db.from("course_modules").update({ title: target.title, position }).eq("id", id)
        );
      }
    } else {
      changes.push(`add module ${position}: "${target.title}"`);
      if (!dryRun) {
        const { data: row, error } = await db
          .from("course_modules")
          .insert({ course_id: courseId, title: target.title, position })
          .select("id, title, position")
          .single();
        if (error) throw error;
        mod = { ...(row as Omit<DbModule, "lessons">), lessons: [] };
      }
    }

    for (let j = 0; j < target.lessons.length; j++) {
      const lesson = target.lessons[j];
      const lessonPosition = j + 1;
      const fields = {
        title: lesson.title,
        position: lessonPosition,
        type: "live", // group classes teach every lesson; the blocks are the self-paced notes
        is_preview: lesson.is_preview,
        duration_min: lesson.duration_min,
        is_published: true,
      };
      const label = `lesson ${position}.${lessonPosition} "${lesson.title}"`;
      let row = mod?.lessons[j];
      if (row) {
        const current = { title: row.title, position: row.position, type: row.type, is_preview: row.is_preview, duration_min: row.duration_min, is_published: row.is_published };
        if (!same(current, fields)) {
          const id = row.id;
          await run(`update ${label}${row.title !== lesson.title ? ` (was "${row.title}")` : ""}`, () => db.from("lessons").update(fields).eq("id", id));
        }
      } else {
        changes.push(`add ${label}`);
        if (!dryRun && mod) {
          const { data: inserted, error } = await db.from("lessons").insert({ module_id: mod.id, ...fields }).select("id").single();
          if (error) throw error;
          row = { ...(fields as Omit<DbLesson, "id" | "lesson_blocks">), id: (inserted as { id: string }).id, lesson_blocks: [] };
        }
      }

      if (lesson.blocks === null) continue; // a placeholder: leave its blocks alone
      const old = row?.lesson_blocks ?? [];
      if (same(old.map(canon), lesson.blocks.map(canon))) continue;
      // Reuse the id at the same position when the kind matches, so learner work stays attached.
      const blocks = lesson.blocks.map((b, k) => (old[k] && old[k].kind === b.kind ? { ...b, id: old[k].id } : b));
      changes.push(`  material for ${label}: ${old.length} → ${blocks.length} blocks`);
      if (!dryRun && row) {
        const { data: unused, error } = await db.rpc("replace_lesson_blocks", { p_lesson_id: row.id, p_blocks: blocks });
        if (error) throw new Error(`material for ${label}: ${error.message}`);
        unusedFiles.push(...((unused as string[] | null) ?? []));
      }
    }
  }

  if (!dryRun && unusedFiles.length > 0) {
    const { error } = await db.storage.from(COURSE_FILES_BUCKET).remove(unusedFiles);
    if (error) console.warn(`Couldn't remove old files (${unusedFiles.join(", ")}): ${error.message}`);
  }
  if (unusedFiles.length > 0) changes.push(`remove ${unusedFiles.length} old file(s) from storage`);

  const visible = changes.filter((c) => !c.includes("aside"));
  console.log(visible.length ? visible.join("\n") : "No changes: the database already matches the lesson files.");
  if (!dryRun && visible.length) {
    console.log("\nDone. Public course pages refresh on the next deploy or the next save in Admin → Courses.");
  }
}

main().catch((err) => {
  console.error(err instanceof LessonImportError ? `Lesson file problem: ${err.message}` : err);
  process.exit(1);
});
