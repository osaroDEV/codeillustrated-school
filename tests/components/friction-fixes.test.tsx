import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import FreeClassPage from "@/app/free-class/page";
import CTA from "@/components/CTA";
import { HeroSection } from "@/components/hero-section";
import { AccountTabs } from "@/components/auth/account-tabs";
import { GoogleButton } from "@/components/auth/google-button";
import { PriceDisplay } from "@/components/price-display";

const currency = vi.hoisted(() => ({ value: { currency: "USD", symbol: "$", isLoading: false } }));
vi.mock("@/hooks/use-currency", () => ({ useCurrency: () => currency.value }));
vi.mock("@/lib/auth", () => ({ signInWithGoogle: vi.fn() }));
vi.mock("@/lib/courses", () => ({
  getCourses: async () => [{ id: "jw", slug: "junior-web-creator", title: "Junior Web Creator", age: "Age 8-12", level: "Beginner" }],
}));

const PAGE = "https://calendar.google.com/calendar/appointments/schedules/abc";
const dom = (html: string) => {
  const el = document.createElement("div");
  el.innerHTML = html;
  return el;
};
const freeClass = async (course?: string) =>
  dom(renderToStaticMarkup(await FreeClassPage({ searchParams: Promise.resolve({ course }) })));

afterEach(() => {
  vi.unstubAllEnvs();
  currency.value = { currency: "USD", symbol: "$", isLoading: false };
});

describe("/free-class", () => {
  it("embeds the booking calendar, with WhatsApp as the backup", async () => {
    vi.stubEnv("NEXT_PUBLIC_FREE_CLASS_BOOKING_URL", PAGE);
    const el = await freeClass("junior-web-creator");
    expect(el.querySelector("iframe")?.getAttribute("src")).toBe(`${PAGE}?gv=true`);
    expect(el.textContent).toContain("Junior Web Creator");
    expect(el.querySelector('a[href^="https://wa.me/"]')?.getAttribute("href")).toContain(
      encodeURIComponent("Hi! I'd like to book a free first class for Junior Web Creator.")
    );
  });

  it.each([["", "no address"], ["https://evil.test/calendar/appointments/x", "another site's address"]])(
    "offers WhatsApp instead with %j (%s)",
    async (url) => {
      vi.stubEnv("NEXT_PUBLIC_FREE_CLASS_BOOKING_URL", url);
      const el = await freeClass("not-a-course");
      expect(el.querySelector("iframe")).toBeNull();
      expect(el.textContent).toContain("Book a free class on WhatsApp");
    }
  );
});

describe("account pages", () => {
  it("switches between sign in and create account, keeping the page to return to", () => {
    const el = dom(renderToStaticMarkup(<AccountTabs current="login" redirectTo="/courses/web#enroll" />));
    const links = Array.from(el.querySelectorAll("a"));
    expect(links.map((a) => [a.textContent, a.getAttribute("href"), a.getAttribute("aria-current")])).toEqual([
      ["Sign in", "/login?redirectTo=%2Fcourses%2Fweb%23enroll", "page"],
      ["Create your account", "/signup?redirectTo=%2Fcourses%2Fweb%23enroll", null],
    ]);
  });

  it("shows the Google button only where it's switched on", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_SIGN_IN", "");
    expect(renderToStaticMarkup(<GoogleButton />)).toBe("");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_SIGN_IN", "on");
    expect(renderToStaticMarkup(<GoogleButton />)).toContain("Continue with Google");
  });
});

describe("card prices", () => {
  it("never shows the period without its number", () => {
    const price = { usd: 50, ngn: 75000 };
    const text = () => dom(renderToStaticMarkup(<PriceDisplay price={price} showPeriod={false} suffix="/mo" />)).textContent;
    expect(text()).toBe("$50/mo");
    currency.value = { currency: "USD", symbol: "$", isLoading: true };
    expect(text()).not.toContain("/mo");
  });
});

describe("home page red box", () => {
  it("leads with booking the free class", () => {
    const el = dom(renderToStaticMarkup(<CTA />));
    const links = Array.from(el.querySelectorAll("a"));
    const book = links.filter((a) => a.textContent === "Book your free class");
    expect(book).toHaveLength(1);
    expect(book[0].getAttribute("href")).toBe("/free-class");
    expect(el.textContent).not.toContain("Find your course");
    expect(el.textContent).not.toContain("three quick questions");
    expect(el.textContent).toContain("No credit card required");
    expect(links.some((a) => a.getAttribute("href")?.startsWith("https://wa.me/"))).toBe(true);
  });
});

describe("home page hero", () => {
  it("offers the course finder and an advisor on WhatsApp, and nothing else", () => {
    const el = dom(renderToStaticMarkup(<HeroSection />));
    const links = Array.from(el.querySelectorAll("a"));
    expect(links.map((a) => a.textContent)).toEqual(["Find your course", "Talk to an Advisor"]);
    expect(links[0].getAttribute("href")).toBe("/start");
    expect(links[1].getAttribute("href")).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(el.textContent).not.toContain("quick questions");
    expect(el.textContent).not.toContain("browse all courses");
  });
});
