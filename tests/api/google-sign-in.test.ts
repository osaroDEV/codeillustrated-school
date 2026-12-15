// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as callback } from "@/app/auth/callback/route";
import { GET as geo } from "@/app/api/geo/route";

const exchange = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-server", () => ({
  createServerSupabase: async () => ({ auth: { exchangeCodeForSession: exchange } }),
}));

const back = (query: string, next?: string) =>
  callback(
    new NextRequest(`https://x.test/auth/callback?${query}`, {
      headers: next ? { cookie: `ci_oauth_next=${encodeURIComponent(next)}` } : {},
    })
  );
const location = (res: Response) => res.headers.get("location");

beforeEach(() => {
  exchange.mockReset().mockResolvedValue({ error: null });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("returning from Google", () => {
  it("signs in and opens the dashboard", async () => {
    expect(location(await back("code=abc"))).toBe("/dashboard");
    expect(exchange).toHaveBeenCalledWith("abc");
  });

  it("goes back to the course they were enrolling in, once", async () => {
    const res = await back("code=abc", "/courses/junior-web-creator#enroll");
    expect(location(res)).toBe("/courses/junior-web-creator#enroll");
    expect(res.headers.get("set-cookie")).toMatch(/ci_oauth_next=;.*1970/);
  });

  it("ignores a return path to another site", async () => {
    expect(location(await back("code=abc", "//evil.test"))).toBe("/dashboard");
    expect(location(await back("code=abc", "https://evil.test"))).toBe("/dashboard");
  });

  it("explains on the login page when they cancel or it fails", async () => {
    expect(location(await back("error=access_denied"))).toBe("/login?error=google");
    expect(exchange).not.toHaveBeenCalled();
    exchange.mockResolvedValue({ error: { message: "expired" } });
    expect(location(await back("code=old"))).toBe("/login?error=google");
  });
});

describe("/api/geo", () => {
  it("returns Vercel's country and is never cached", async () => {
    const res = await geo(new NextRequest("https://x.test/api/geo", { headers: { "x-vercel-ip-country": "NG" } }));
    expect(await res.json()).toEqual({ country: "NG" });
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(await (await geo(new NextRequest("https://x.test/api/geo"))).json()).toEqual({ country: null });
  });
});
