"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Send } from "lucide-react";

export interface NoteReply {
  id: string;
  author_id: string | null;
  body: string;
  created_at: string;
}

export function NoteReplies({
  noteId,
  replies,
  ownerId,
  ownerLabel,
  staffLabel,
  onPosted,
}: {
  noteId: string;
  replies: NoteReply[] | null | undefined;
  /** The learner the note is for. */
  ownerId: string;
  ownerLabel: string;
  staffLabel: string;
  /** Defaults to refreshing the page. */
  onPosted?: () => void;
}) {

  const router = useRouter();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ordered = [...(replies ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/notes/${noteId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't send your reply. Please try again.");
      setBody("");
      if (onPosted) onPosted();
      else router.refresh();
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  }

  return (
    <div className="mt-3 pt-3 border-t border-surface-amber-line space-y-2">
      {ordered.map((r) => (
        <div key={r.id}>
          <p className="text-ink-subtle text-[10px]">
            {r.author_id === ownerId ? ownerLabel : staffLabel} ·{" "}
            {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
          </p>
          <p className="text-ink-muted text-xs leading-relaxed whitespace-pre-wrap">{r.body}</p>
        </div>
      ))}
      <form onSubmit={send} className="flex items-end gap-2">
        <textarea
          aria-label="Your reply"
          rows={1}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write a reply"
          className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs focus:outline-none resize-y bg-white border-surface-line text-ink placeholder:text-ink-subtle/70 focus:border-accent-500"
        />
        <button type="submit" aria-label="Send reply" disabled={busy || !body.trim()} className="p-2 rounded-lg disabled:opacity-40 bg-accent-500 hover:bg-accent-700 text-white">
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </form>
      {error && <p className="text-red-600 text-xs">{error}</p>}
    </div>
  );
}
