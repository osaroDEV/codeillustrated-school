import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { AdminShell } from "@/components/admin/admin-shell";

// React 19 exports act, but the installed @types/react doesn't list it yet.
const act = (React as unknown as { act: (fn: () => unknown) => Promise<void> }).act;

const { mocks } = vi.hoisted(() => ({
  mocks: { signOut: vi.fn(async () => {}), push: vi.fn(), refresh: vi.fn() },
}));

vi.mock("@/lib/auth", () => ({ signOut: mocks.signOut }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

const logOutButtons = () =>
  Array.from(host.querySelectorAll<HTMLButtonElement>("button")).filter((b) => b.textContent?.trim() === "Log out");

beforeEach(() => {
  Object.values(mocks).forEach((m) => m.mockClear());
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("Log out buttons", () => {
  it("gives the dashboard sidebar a labelled Log out button that goes to the login page", async () => {
    await act(async () => root.render(<DashboardSidebar userName="Ada Test" userEmail="ada@example.com" />));
    const [button] = logOutButtons();
    expect(button).toBeDefined();
    await act(async () => button.click());
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith("/login");
  });

  it("keeps Log out in the dashboard's phone menu", async () => {
    await act(async () => root.render(<DashboardSidebar userName="Ada Test" />));
    await act(async () => host.querySelector<HTMLButtonElement>('button[aria-label="Open menu"]')!.click());
    // Desktop sidebar plus the phone drawer.
    expect(logOutButtons()).toHaveLength(2);
  });

  it("shows the admin panel's Log out label at every screen size", async () => {
    await act(async () => root.render(<AdminShell role="admin"><p>body</p></AdminShell>));
    const [button] = logOutButtons();
    expect(button).toBeDefined();
    expect(button.querySelector(".hidden")).toBeNull();
    await act(async () => button.click());
    expect(mocks.signOut).toHaveBeenCalledTimes(1);
    expect(mocks.push).toHaveBeenCalledWith("/login");
  });
});
