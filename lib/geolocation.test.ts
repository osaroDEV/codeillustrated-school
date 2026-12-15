import { afterEach, describe, expect, it, vi } from "vitest";
import { detectUserLocation, isNigeria } from "./geolocation";

describe("detectUserLocation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the country from our own endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ country: "NG" }) });
    vi.stubGlobal("fetch", fetchMock);
    expect(await detectUserLocation()).toEqual({ country_code: "NG" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/geo");
    // It gives up rather than leaving prices hidden.
    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it.each([
    ["the country isn't known", () => Promise.resolve({ ok: true, json: async () => ({ country: null }) })],
    ["the response is not ok", () => Promise.resolve({ ok: false })],
    ["fetch rejects or times out", () => Promise.reject(new Error("network down"))],
    ["the body isn't valid JSON", () => Promise.resolve({ ok: true, json: () => Promise.reject(new Error("bad json")) })],
  ])("falls back to the US when %s", async (_name, response) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn().mockImplementation(response));
    expect(await detectUserLocation()).toEqual({ country_code: "US" });
  });
});

describe("isNigeria", () => {
  it("is true only for the NG country code", () => {
    expect(isNigeria("NG")).toBe(true);
    expect(isNigeria("ng")).toBe(false);
    expect(isNigeria("GB")).toBe(false);
    expect(isNigeria(undefined)).toBe(false);
  });
});
