import { describe, expect, it } from "vitest";
import { freeClassBookingUrl, freeClassEmbedUrl } from "./free-class";

const PAGE = "https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ1abc";

describe("freeClassBookingUrl", () => {
  it("accepts a Google Calendar booking page", () => {
    expect(freeClassBookingUrl(` ${PAGE} `)).toBe(PAGE);
  });

  it.each([
    ["nothing", undefined],
    ["an empty setting", ""],
    ["something that isn't an address", "my calendar"],
    ["another site", "https://evil.test/calendar/appointments/schedules/x"],
    ["a look-alike host", "https://calendar.google.com.evil.test/calendar/appointments/schedules/x"],
    ["a short link, which can't be embedded", "https://calendar.app.google/abc"],
    ["the calendar itself", "https://calendar.google.com/calendar/u/0/r"],
    ["an insecure address", PAGE.replace("https", "http")],
  ])("refuses %s", (_name, raw) => {
    // "" rather than undefined, so the default (the real setting) isn't used.
    expect(freeClassBookingUrl(raw ?? "")).toBeNull();
  });

  it("asks Google for the embeddable version", () => {
    expect(freeClassEmbedUrl(PAGE)).toBe(`${PAGE}?gv=true`);
    expect(freeClassEmbedUrl(`${PAGE}?gv=true`)).toBe(`${PAGE}?gv=true`);
  });
});
