import { describe, expect, it } from "vitest";
import { STATIC_COURSES } from "./course-catalog";
import { ageGroup, coursePrerequisites, courseSeoTitle, displayAge, isPlayful, lowestMonthlyPrice, lowestPriceKind, moduleName, monthlyPrice } from "./course-groups";
import type { Course } from "./course-types";

const byId = (id: string) => STATIC_COURSES.find((c) => c.id === id)!;

describe("ageGroup", () => {
  it("puts courses whose youngest age is under 13 with the kids", () => {
    expect(ageGroup(byId("junior-web-creator"))).toBe("kids");
    expect(ageGroup(byId("generative-ai-mastery"))).toBe("kids");
  });

  it("keeps 13–17 courses with the teens", () => {
    expect(ageGroup(byId("game-dev-pro"))).toBe("teens");
    expect(ageGroup(byId("ai-builders"))).toBe("teens");
  });

  it("gives every course a tight range: kids under 13, teens 13–17, career courses 16+", () => {
    const groups = Object.fromEntries(STATIC_COURSES.map((c) => [c.id, ageGroup(c)]));
    expect(groups).toEqual({
      "scratch-game-makers": "kids",
      "junior-web-creator": "kids",
      "generative-ai-mastery": "kids",
      "python-for-teens": "teens",
      "game-dev-pro": "teens",
      "ai-builders": "teens",
      "web-and-app-builder": "teens",
      "frontend-beginner": "adults",
      "frontend-advanced": "adults",
      "ui-ux-product-design": "adults",
      "data-analyst": "adults",
      "data-science-intro": "adults",
      "ai-automation-for-work": "adults",
    });
    expect(STATIC_COURSES.map((c) => c.age)).not.toContain("Teens & Adults");
  });

  it("puts teens & adults courses, and anything unreadable, with the adults", () => {
    expect(ageGroup(byId("frontend-beginner"))).toBe("adults");
    expect(ageGroup({ age: "18+" })).toBe("adults");
    expect(ageGroup({ age: "Teens & Adults" })).toBe("adults");
  });

  it("chooses the playful style for kids' courses only", () => {
    expect(isPlayful(byId("junior-web-creator"))).toBe(true);
    expect(isPlayful(byId("game-dev-pro"))).toBe(false);
    expect(isPlayful(byId("data-science-intro"))).toBe(false);
  });
});

describe("display helpers", () => {
  it("tidies ages", () => {
    expect(displayAge("Age 8-12")).toBe("Ages 8–12");
    expect(displayAge("Teens & Adults")).toBe("Teens & Adults");
  });

  it("drops the module number from module titles", () => {
    expect(moduleName("Module 1: Web Foundation")).toBe("Web Foundation");
    expect(moduleName("Getting started")).toBe("Getting started");
  });
});

describe("search details", () => {
  it("names each course's real level in its page title", () => {
    expect(courseSeoTitle(byId("frontend-advanced"))).toBe("Full-Stack Developer – Intermediate Online Course");
    expect(courseSeoTitle(byId("junior-web-creator"))).toBe("Junior Web Creator – Beginner Online Course");
    expect(courseSeoTitle({ title: "New Course", level: "" })).toBe("New Course – Online Course");
  });

  it("only promises no experience is needed for beginner courses", () => {
    expect(coursePrerequisites(byId("frontend-beginner"))).toBe("No prior coding experience required");
    expect(coursePrerequisites(byId("frontend-advanced"))).toBe("Some coding experience recommended");
  });
});

describe("prices", () => {
  const course = (offerings: Course["offerings"]) =>
    ({ price: { group: { usd: 50, ngn: 75000 } }, offerings }) as Pick<Course, "price" | "offerings">;

  it("quotes the lowest monthly price in each currency", () => {
    const c = course([
      { kind: "cohort_group", price: { usd: 50, ngn: 70000 } },
      { kind: "self_paced", price: { usd: 15, ngn: 25000 }, yearlyPrice: { usd: 1, ngn: 1 } },
    ]);
    expect(lowestMonthlyPrice(c)).toEqual({ usd: 15, ngn: 25000 });
  });

  it("ignores unpriced offerings and falls back to the catalogue price", () => {
    expect(lowestMonthlyPrice(course([{ kind: "self_paced", price: { usd: 0, ngn: 0 } }]))).toEqual({ usd: 50, ngn: 75000 });
    expect(lowestMonthlyPrice(course(undefined))).toEqual({ usd: 50, ngn: 75000 });
  });

  it("finds one way's monthly price only when it's on sale", () => {
    const c = course([{ kind: "cohort_group", price: { usd: 50, ngn: 70000 } }]);
    expect(monthlyPrice(c, "cohort_group")).toEqual({ usd: 50, ngn: 70000 });
    expect(monthlyPrice(c, "self_paced")).toBeUndefined();
  });
});

describe("lowestPriceKind", () => {
  const offering = (kind: "cohort_group" | "self_paced", usd: number, ngn: number) => ({ kind, price: { usd, ngn } });
  const kind = (...offerings: ReturnType<typeof offering>[]) => lowestPriceKind({ offerings } as Pick<Course, "offerings">);

  it("names the cheaper option when a course has both", () => {
    expect(kind(offering("cohort_group", 50, 75000), offering("self_paced", 30, 45000))).toBe("self_paced");
  });

  it("says nothing with one option, a tie, or a different cheapest per currency", () => {
    expect(kind(offering("cohort_group", 50, 75000))).toBeNull();
    expect(kind(offering("cohort_group", 50, 75000), offering("self_paced", 0, 0))).toBeNull();
    expect(kind(offering("cohort_group", 50, 75000), offering("self_paced", 50, 75000))).toBeNull();
    expect(kind(offering("cohort_group", 25, 75000), offering("self_paced", 30, 45000))).toBeNull();
  });
});
