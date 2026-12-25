"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { RefreshCw, Share2, Trash2, Save, ArrowLeft } from "lucide-react";
import { api } from "@/lib/api";
import type { Note } from "@/lib/types";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { MarkdownRenderer } from "@/components/notes/MarkdownRenderer";
import { ShareModal } from "@/components/notes/ShareModal";
import { SourcePill, StatusBadge } from "@/components/ui/StatusBadge";
import { Toast } from "@/components/ui/Toast";

export default function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { token, user, ready } = useRequireAuth();

  const [note, setNote] = useState<Note | null>(null);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    if (!ready || !token || !id) return;
    api
      .getNote(token, id)
      .then(({ note: fetched }) => {
        setNote(fetched);
        setTitle(fetched.title);
        setMarkdown(fetched.markdown || "");
        setTagsText(fetched.tags.join(", "));
      })
      .catch(() => notify("Note not found"));
  }, [ready, token, id]);

  const isOwner = Boolean(note && user && note.author_id === user.id);

  const handleSave = async () => {
    if (!token || !id) return;
    try {
      const res = await api.updateNote(token, id, {
        title: title.trim(),
        markdown,
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 20),
      });
      setNote(res.note);
      setEditing(false);
      notify("Saved & queued re-index if changed");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleReindex = async () => {
    if (!token || !id) return;
    await api.reindexNote(token, id);
    notify("Queued for RAG re-indexing");
  };

  const handleDelete = async () => {
    if (!token || !id) return;
    await api.deleteNote(token, id);
    router.push("/notes");
  };

  if (!note) {
    return <div className="text-sm opacity-75">Loading note...</div>;
  }

  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push("/notes")}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs opacity-80 hover:opacity-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Vault
        </button>

        <div className="flex flex-wrap gap-2">
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => setEditing((v) => !v)}
                className="cursor-pointer rounded-xl border px-3 py-1.5 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                {editing ? "Cancel Edit" : "Edit"}
              </button>
              <button
                type="button"
                onClick={handleReindex}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <RefreshCw className="h-3.5 w-3.5 text-cyan-400" /> Reindex
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 px-3 py-1.5 text-xs text-rose-400 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div
        className="space-y-4 rounded-2xl border p-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <SourcePill source={note.source} />
          <StatusBadge status={note.index_status} />
          <span className="text-xs opacity-65">
            Updated {new Date(note.updated_at).toLocaleString()}
          </span>
        </div>

        {editing ? (
          <div className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border bg-transparent px-3.5 py-2 text-lg font-semibold"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <textarea
              rows={14}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              className="w-full rounded-xl border bg-transparent p-3.5 font-mono text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <input
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="tags, comma, separated"
              className="w-full rounded-xl border bg-transparent px-3.5 py-2 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              <Save className="h-4 w-4" /> Save Changes
            </button>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-semibold tracking-tight">
              {note.title}
            </h1>
            <MarkdownRenderer content={note.markdown || ""} />
          </>
        )}
      </div>

      {shareOpen && token && (
        <ShareModal
          token={token}
          noteId={note.id}
          onClose={() => setShareOpen(false)}
        />
      )}

      <Toast message={toast} />
    </article>
  );
}
