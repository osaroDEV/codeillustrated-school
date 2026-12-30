import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Navbar } from "@/components/Navbar";

// React 19 exports act, but the installed @types/react doesn't list it yet.
const act = (React as unknown as { act: (fn: () => unknown) => Promise<void> }).act;

const { auth, nav } = vi.hoisted(() => ({
  nav: { pathname: "/" as string | null, refresh: vi.fn() },
  auth: {
    session: null as object | null,
    listener: null as null | ((event: string, session: object | null) => void),
    unsubscribe: vi.fn(),
    signOut: vi.fn(async () => {}),
  },
}));

vi.mock("@/lib/auth", () => ({ getSession: async () => auth.session, signOut: auth.signOut }));
vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (fn: (event: string, session: object | null) => void) => {
        auth.listener = fn;
        return { data: { subscription: { unsubscribe: auth.unsubscribe } } };
      },
    },
  },
}));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ refresh: nav.refresh }) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

const links = (scope: string) =>
  Array.from(host.querySelectorAll<HTMLAnchorElement>(`${scope} a`)).map((a) => [a.textContent?.trim(), a.getAttribute("href")]);
const desktop = () => links('[data-testid="nav-actions"]');
const mobile = () => links('nav[aria-label="Mobile navigation"]');
const buttons = (scope: string) =>
  Array.from(host.querySelectorAll<HTMLButtonElement>(`${scope} button`)).map((b) => b.textContent?.trim());

async function render() {
  await act(async () => root.render(<Navbar />));
}

async function openMobileMenu() {
  await act(async () => {
    host.querySelector<HTMLButtonElement>('button[aria-controls="mobile-menu"]')!.click();
  });
}

beforeEach(() => {
  nav.pathname = "/";
  auth.session = null;
  auth.listener = null;
  auth.unsubscribe.mockClear();
  auth.signOut.mockClear();
  nav.refresh.mockClear();
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("Navbar account links", () => {
  it("shows visitors Log in and Find your course on desktop", async () => {
    await render();
    expect(desktop()).toEqual([
      ["Log in", "/login"],
      ["Find your course", "/start"],
    ]);
  });

  it("turns the main button into Enrol on a course page", async () => {
    nav.pathname = "/courses/junior-web-creator";
    await render();
    expect(desktop()).toEqual([
      ["Log in", "/login"],
      ["Enrol", "#enroll"],
    ]);
  });

  it("keeps Find your course on the course list", async () => {
    nav.pathname = "/courses";
    await render();
    expect(desktop()).toContainEqual(["Find your course", "/start"]);
  });

  it("links the main sections, with Resources and Contact left to the footer", async () => {
    await render();
    expect(links('nav[aria-label="Main navigation"]')).toEqual([
      ["Courses", "/courses"],
      ["How it works", "/#how-it-works"],
      ["For parents", "/#parents"],
      ["Reviews", "/#reviews"],
      ["About", "/about-us"],
    ]);
  });

  it("shows them in the mobile menu, with no WhatsApp link", async () => {
    await render();
    await openMobileMenu();
    expect(mobile()).toEqual(
      expect.arrayContaining([
        ["Log in", "/login"],
        ["Find your course", "/start"],
      ])
    );
    expect(host.innerHTML).not.toContain("wa.me");
  });

  it("shows signed-in people My Dashboard and a Log out button", async () => {
    auth.session = { user: { id: "u1" } };
    await render();
    await openMobileMenu();
    expect(desktop()).toEqual([["My Dashboard", "/dashboard"]]);
    expect(buttons('[data-testid="nav-actions"]')).toEqual(["Log out"]);
    expect(mobile()).toContainEqual(["My Dashboard", "/dashboard"]);
    expect(buttons('nav[aria-label="Mobile navigation"]')).toEqual(["Log out"]);
    expect(host.textContent).not.toContain("Log in");
    expect(host.textContent).not.toContain("Find your course");
  });

  it("logs out from the top bar and stays on the page", async () => {
    auth.session = { user: { id: "u1" } };
    await render();
    await act(async () => {
      host.querySelector<HTMLButtonElement>('[data-testid="nav-actions"] button')!.click();
    });
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(nav.refresh).toHaveBeenCalledTimes(1);
    expect(desktop()[0]).toEqual(["Log in", "/login"]);
    expect(host.textContent).not.toContain("Log out");
  });

  it("logs out from the mobile menu and closes it", async () => {
    auth.session = { user: { id: "u1" } };
    await render();
    await openMobileMenu();
    await act(async () => {
      host.querySelector<HTMLButtonElement>('nav[aria-label="Mobile navigation"] button')!.click();
    });
    expect(auth.signOut).toHaveBeenCalledTimes(1);
    expect(host.querySelector("#mobile-menu")).toBeNull();
  });

  it("offers visitors no Log out button", async () => {
    await render();
    await openMobileMenu();
    expect(host.textContent).not.toContain("Log out");
  });

  it("switches when someone signs in or out", async () => {
    await render();
    await act(async () => auth.listener!("SIGNED_IN", { user: { id: "u1" } }));
    expect(desktop()).toEqual([["My Dashboard", "/dashboard"]]);
    await act(async () => auth.listener!("SIGNED_OUT", null));
    expect(desktop()[0]).toEqual(["Log in", "/login"]);
  });

  it("stops listening when it unmounts", async () => {
    const other = createRoot(document.createElement("div"));
    await act(async () => other.render(<Navbar />));
    await act(async () => other.unmount());
    expect(auth.unsubscribe).toHaveBeenCalledTimes(1);
  });
});
