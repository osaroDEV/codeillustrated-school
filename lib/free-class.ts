// The free first class is booked on a Google Calendar appointment schedule,
// embedded on /free-class. NEXT_PUBLIC_FREE_CLASS_BOOKING_URL is that
// schedule's booking page address. Without a usable one the site offers
// WhatsApp instead, so nothing breaks before it's set.

/** The booking page to open in its own tab, or null if it isn't set up. */
export function freeClassBookingUrl(raw = process.env.NEXT_PUBLIC_FREE_CLASS_BOOKING_URL): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    // Short calendar.app.google links can't be embedded, so they don't count.
    const usable =
      url.protocol === "https:" &&
      url.hostname === "calendar.google.com" &&
      url.pathname.startsWith("/calendar/") &&
      url.pathname.includes("/appointments/");
    return usable ? url.toString() : null;
  } catch {
    return null;
  }
}

/** The same page, in the form Google serves for embedding. */
export function freeClassEmbedUrl(bookingUrl: string): string {
  const url = new URL(bookingUrl);
  url.searchParams.set("gv", "true");
  return url.toString();
}
