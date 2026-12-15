import type { Metadata } from "next";
import Link from "next/link";
import { Check, ExternalLink, MessageCircle } from "lucide-react";
import { buttonClass, CheckItem, Eyebrow, WHATSAPP_URL } from "@/components/marketing/ui";
import { freeClassMessage, whatsAppLink } from "@/lib/course-finder";
import { displayAge } from "@/lib/course-groups";
import { getCourses } from "@/lib/courses";
import { freeClassBookingUrl, freeClassEmbedUrl } from "@/lib/free-class";
import { COURSE_FINDER_PATH } from "@/lib/routes";
import { getCanonicalUrl, getOpenGraphDefaults, getTwitterDefaults } from "@/lib/seo";

const title = "Book your free first class";
const description =
  "Try a Code Illustrated coding class for free, one-to-one with a tutor. Pick a time that suits you. No card needed.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: getCanonicalUrl("/free-class") },
  openGraph: getOpenGraphDefaults({ title: `${title} | Code Illustrated`, description, url: getCanonicalUrl("/free-class") }),
  twitter: getTwitterDefaults({ title: `${title} | Code Illustrated`, description }),
};

export default async function FreeClassPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string | string[] }>;
}) {
  const { course: slug } = await searchParams;
  const course = typeof slug === "string" ? (await getCourses()).find((c) => c.slug === slug) : undefined;
  const bookingUrl = freeClassBookingUrl();
  const whatsApp = whatsAppLink(WHATSAPP_URL, freeClassMessage(null, course?.title));

  return (
    <main className="min-h-screen bg-surface-mist pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <header className="mx-auto mb-10 flex max-w-2xl flex-col items-center gap-4 text-center">
          <Eyebrow>Free first class</Eyebrow>
          <h1 className="font-heading text-[40px] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-[56px]">
            {title}
          </h1>
          <p className="text-lg leading-relaxed text-ink-muted sm:text-xl">
            {bookingUrl
              ? "Pick a time that suits you. It's one-to-one with a tutor, online, and no card is needed."
              : "Message us on WhatsApp and we'll agree a time. It's one-to-one with a tutor, online, and no card is needed."}
          </p>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="order-last flex flex-col gap-6 rounded-3xl bg-white p-7 text-ink lg:order-none">
            {course ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold text-ink-muted">Your course</p>
                <h2 className="font-heading text-2xl font-bold leading-tight">{course.title}</h2>
                <p className="text-sm text-ink-muted">{[displayAge(course.age), course.level].filter(Boolean).join(" · ")}</p>
                {bookingUrl && (
                  <p className="mt-2 flex gap-2 rounded-xl bg-surface-mist px-4 py-3 text-sm leading-relaxed">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" strokeWidth={2.5} aria-hidden="true" />
                    Choose this course on the booking form too, so your tutor can prepare.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-base leading-relaxed text-ink-muted">
                Not sure which course fits?{" "}
                <Link href={COURSE_FINDER_PATH} className="font-semibold text-accent-500 underline-offset-4 hover:underline">
                  Answer 3 quick questions
                </Link>{" "}
                first.
              </p>
            )}
            <div className="flex flex-col gap-3">
              <h2 className="font-heading text-lg font-bold">What to expect</h2>
              <ul className="flex flex-col gap-2.5 text-[15px] leading-relaxed">
                <CheckItem>A live online class with a tutor, just you or your child</CheckItem>
                <CheckItem>No coding experience needed</CheckItem>
                <CheckItem>Completely free, no card needed</CheckItem>
              </ul>
            </div>
            {bookingUrl && (
              <p className="border-t border-surface-line pt-5 text-[15px] text-ink-muted">
                Can&apos;t find a time, or prefer to chat?{" "}
                <a href={whatsApp} target="_blank" rel="noreferrer" className="font-semibold text-accent-500 underline-offset-4 hover:underline">
                  Message us on WhatsApp
                </a>
              </p>
            )}
          </aside>

          {bookingUrl ? (
            <section aria-label="Choose a time" className="overflow-hidden rounded-3xl bg-white">
              <iframe
                src={freeClassEmbedUrl(bookingUrl)}
                title="Choose a time for your free first class"
                className="block h-[1200px] w-full border-0 md:h-[760px]"
              />
              <p className="border-t border-surface-line px-6 py-4 text-center text-[15px] text-ink-muted">
                Calendar not showing?{" "}
                <a
                  href={bookingUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-accent-500 underline-offset-4 hover:underline"
                >
                  Open the booking page <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </p>
            </section>
          ) : (
            <section className="flex flex-col items-center gap-5 rounded-3xl bg-white px-6 py-14 text-center">
              <h2 className="font-heading text-2xl font-bold text-ink sm:text-[32px]">Book on WhatsApp</h2>
              <p className="max-w-md text-base leading-relaxed text-ink-muted">
                Your message is already written. Press send and we&apos;ll reply with times.
              </p>
              <a href={whatsApp} target="_blank" rel="noreferrer" className={buttonClass("primary", true)}>
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Book a free class on WhatsApp
              </a>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
