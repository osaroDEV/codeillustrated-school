import { getCurrentUser } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase";
import { Clock, Megaphone } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Announcements | Code Illustrated Dashboard",
};

async function getAnnouncements(userId: string) {
  const admin = createAdminClient();
  // Get user's course IDs
  const { data: enrollments } = await admin
    .from("enrollments")
    .select("course_id")
    .eq("user_id", userId);

  const courseIds = (enrollments || []).map((e) => e.course_id);

  // Get announcements that are either global (null) or for the learner's courses
  const { data } = await admin
    .from("announcements")
    .select("*")
    .order("created_at", { ascending: false });

  return (data || []).filter(
    (ann) => ann.course_id === null || courseIds.includes(ann.course_id)
  );
}

async function getCurrentUserId() {
  try {
    const user = await getCurrentUser();
    return user?.id || null;
  } catch {
    return null;
  }
}

export default async function AnnouncementsPage() {
  const userId = await getCurrentUserId();
  const announcements = userId ? await getAnnouncements(userId) : [];

  return (
    <div className="p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">Announcements</h1>
        <p className="text-ink-subtle text-sm mt-1">Updates and messages from Code Illustrated</p>
      </div>

      {announcements.length === 0 ? (
        <div className="text-center py-16 bg-white border border-surface-line rounded-2xl">
          <Megaphone className="w-12 h-12 text-ink-subtle/40 mx-auto mb-4" />
          <p className="text-ink-subtle font-medium">No announcements yet</p>
          <p className="text-ink-subtle text-sm mt-1">Check back later for updates from your school</p>
        </div>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann, i) => (
            <article
              key={ann.id}
              className={`bg-white border rounded-2xl p-6 transition-all hover:border-accent-200 ${
                i === 0 ? "border-primary-200 bg-surface-crimson" : "border-surface-line"
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  i === 0 ? "bg-surface-crimson" : "bg-surface-mist"
                }`}>
                  <Megaphone className={`w-4 h-4 ${i === 0 ? "text-primary-500" : "text-ink-subtle"}`} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h2 className="text-ink font-semibold">{ann.title}</h2>
                    {i === 0 && (
                      <span className="text-[10px] bg-surface-crimson text-primary-500 border border-primary-200 px-2 py-0.5 rounded-full font-medium">
                        Latest
                      </span>
                    )}
                    {ann.course_id && (
                      <span className="text-[10px] bg-surface-teal text-accent-500 border border-accent-200 px-2 py-0.5 rounded-full font-medium">
                        Course Update
                      </span>
                    )}
                  </div>
                  <p className="text-ink-muted text-sm leading-relaxed">{ann.body}</p>
                  <div className="flex items-center gap-1.5 mt-3 text-ink-subtle text-xs">
                    <Clock className="w-3 h-3" />
                    {new Date(ann.created_at).toLocaleDateString("en-GB", {
                      weekday: "long", day: "numeric", month: "long", year: "numeric",
                    })}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
