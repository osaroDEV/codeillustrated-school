import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildCourse, LessonImportError, parseCourseFile, parseLessonFile } from "./lesson-import";

const lesson = (body: string, meta = "title: Lists\nduration_min: 60") => `---\n${meta}\n---\n${body}`;

describe("parseLessonFile", () => {
  it("reads the front matter", () => {
    expect(parseLessonFile(lesson("Hi", "title: Welcome\nduration_min: 45\npreview: true"), "01.md")).toMatchObject({
      title: "Welcome",
      duration_min: 45,
      is_preview: true,
    });
    expect(parseLessonFile(lesson("Hi", "title: Two"), "02.md")).toMatchObject({ duration_min: null, is_preview: false });
  });

  it("splits text into blocks at each block marker", () => {
    const { blocks } = parseLessonFile(lesson("# Intro\n\nGoals\n<!-- block -->\n## Notes\n\n```html\n<!-- a comment -->\n<p>Hi</p>\n```\n"), "x.md");
    expect(blocks).toEqual([
      { kind: "text", content: "# Intro\n\nGoals" },
      { kind: "text", content: "## Notes\n\n```html\n<!-- a comment -->\n<p>Hi</p>\n```" },
    ]);
  });

  it("turns a quiz fence into a quiz block", () => {
    const { blocks } = parseLessonFile(
      lesson("Notes\n```quiz\ntitle: Check yourself\npass: 75\n? What does HTML stand for?\n- Hot Tomato Markup Language\n+ HyperText Markup Language\n\n? Is <br> self-closing?\n+ Yes\n- No\n```\nAfter"),
      "x.md"
    );
    expect(blocks).toEqual([
      { kind: "text", content: "Notes" },
      {
        kind: "quiz",
        title: "Check yourself",
        pass_mark: 75,
        is_required: true,
        quiz: [
          { question: "What does HTML stand for?", options: ["Hot Tomato Markup Language", "HyperText Markup Language"], correct: 1 },
          { question: "Is <br> self-closing?", options: ["Yes", "No"], correct: 0 },
        ],
      },
      { kind: "text", content: "After" },
    ]);
  });

  it("turns an assignment section into a required assignment", () => {
    const { blocks } = parseLessonFile(lesson("::: assignment Final project\nBuild **your** page.\n:::"), "x.md");
    expect(blocks).toEqual([{ kind: "assignment", title: "Final project", content: "Build **your** page.", is_required: true }]);
  });

  it.each([
    ["no front matter", "Hello", /front matter/],
    ["no title", lesson("Hi", "duration_min: 60"), /needs a title/],
    ["a question with no right answer", lesson("```quiz\n? Q\n- a\n- b\n```"), /needs a right answer/],
    ["two right answers", lesson("```quiz\n? Q\n+ a\n+ b\n```"), /more than one right answer/],
    ["a question with one option", lesson("```quiz\n? Q\n+ a\n```"), /block 1/],
    ["an unclosed quiz", lesson("```quiz\n? Q\n+ a\n- b"), /close the quiz/],
    ["an unclosed assignment", lesson("::: assignment Project\nDo it"), /close the assignment/],
    ["a stray quiz line", lesson("```quiz\n? Q\n+ a\n- b\nwhat?\n```"), /quiz lines start with/],
  ])("rejects %s", (_name, source, message) => {
    expect(() => parseLessonFile(source as string, "bad.md")).toThrow(LessonImportError);
    expect(() => parseLessonFile(source as string, "bad.md")).toThrow(message as RegExp);
  });

  it("names the file and line in errors", () => {
    expect(() => parseLessonFile(lesson("```quiz\n? Q\n+ a\n- b\nwhat?\n```"), "05-lists.md")).toThrow(/^05-lists\.md:9:/);
  });

  it("enforces the block limit", () => {
    const body = Array.from({ length: 51 }, (_, i) => `Part ${i}`).join("\n<!-- block -->\n");
    expect(() => parseLessonFile(lesson(body), "x.md")).toThrow(/at most 50 blocks/);
  });
});

describe("buildCourse", () => {
  it("reads lesson files and keeps placeholders without blocks", () => {
    const course = parseCourseFile(
      JSON.stringify({
        modules: [
          { title: "HTML", lessons: ["01.md"] },
          { title: "CSS", lessons: [{ title: "Colours" }] },
        ],
      })
    );
    const modules = buildCourse(course, () => lesson("Hello", "title: One"));
    expect(modules).toEqual([
      { title: "HTML", lessons: [{ title: "One", duration_min: null, is_preview: false, blocks: [{ kind: "text", content: "Hello" }] }] },
      { title: "CSS", lessons: [{ title: "Colours", duration_min: null, is_preview: false, blocks: null }] },
    ]);
  });

  it("rejects a course file without modules", () => {
    expect(() => parseCourseFile(JSON.stringify({ modules: [] }))).toThrow(LessonImportError);
  });
});

describe("the course lesson files", () => {
  const root = join(__dirname, "../content/courses");
  it.each(readdirSync(root))("%s parses", (course) => {
    const dir = join(root, course);
    const modules = buildCourse(parseCourseFile(readFileSync(join(dir, "course.json"), "utf8")), (f) => readFileSync(join(dir, f), "utf8"));
    for (const lesson of modules.flatMap((m) => m.lessons)) {
      if (!lesson.blocks) continue;
      // The first block is the teaser group-class learners see.
      expect(lesson.blocks[0]?.kind, lesson.title).toBe("text");
    }
  });
});
