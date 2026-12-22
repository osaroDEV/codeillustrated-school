// Shared class names for the admin forms.
export const inputClass =
  "w-full bg-white border border-surface-line rounded-xl px-3 py-2 text-ink text-sm placeholder:text-ink-subtle/70 focus:outline-none focus:border-accent-500 transition-all";
export const labelClass = "block text-ink-muted text-xs mb-1.5 uppercase tracking-wider";
export const cardClass = "bg-white border border-surface-line rounded-2xl";
export const primaryButtonClass =
  "flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-700 text-white text-sm font-semibold px-5 py-2 rounded-full transition-colors disabled:opacity-60 whitespace-nowrap";
export const secondaryButtonClass =
  "flex items-center gap-1.5 bg-white text-ink-muted hover:text-ink border border-surface-line hover:border-accent-200 text-xs px-3 py-2 rounded-full transition-all disabled:opacity-60";
export const dangerButtonClass =
  "p-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 hover:text-red-700 transition-all disabled:opacity-60";
export const errorClass = "px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm";

/** fetch() a JSON admin route; resolves to an error message, or null on success. */
export async function send(path: string, method: string, body?: unknown): Promise<string | null> {
  try {
    const res = await fetch(`/api/admin${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.ok) return null;
    const data = await res.json().catch(() => ({}));
    return data.error || `Request failed (${res.status})`;
  } catch {
    return "Network error. Please try again.";
  }
}

/** Like send(), but also returns the JSON body (e.g. a warning) on success. */
export async function request<T = Record<string, unknown>>(
  path: string,
  method: string,
  body?: unknown
): Promise<{ error: string | null; data: T | null }> {
  try {
    const res = await fetch(`/api/admin${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (res.ok) return { error: null, data };
    return { error: data?.error || `Request failed (${res.status})`, data: null };
  } catch {
    return { error: "Network error. Please try again.", data: null };
  }
}
