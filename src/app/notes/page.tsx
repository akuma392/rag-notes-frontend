"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { api } from "@/lib/api";
import type { Note, NoteSource } from "@/lib/types";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { NoteCard } from "@/components/notes/NoteCard";
import { NoteFilters, type NotesViewTab } from "@/components/notes/NoteFilters";
import { Toast } from "@/components/ui/Toast";

export default function NotesPage() {
  const { token, user, ready } = useRequireAuth();
  const [view, setView] = useState<NotesViewTab>("mine");
  const [source, setSource] = useState<"" | NoteSource>("");
  const [tag, setTag] = useState("");
  const [q, setQ] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const loadNotes = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.listNotes(token, {
        view,
        source: source || undefined,
        tag: tag.trim() || undefined,
        q: q.trim() || undefined,
      });
      const list = res.notes;
      // Client-side fallback if deployed backend hasn't wired ?view= yet
      const filtered =
        view === "favorites"
          ? list.filter((n) => n.is_favorite)
          : view === "mine" && user
            ? list.filter((n) => n.author_id === user.id)
            : list;
      setNotes(filtered);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not load notes");
    } finally {
      setLoading(false);
    }
  }, [token, view, source, tag, q, user]);

  useEffect(() => {
    if (ready && token) loadNotes();
  }, [ready, token, loadNotes]);

  const handleToggleFavorite = async (note: Note) => {
    if (!token) return;
    const nextFav = !note.is_favorite;
    setNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, is_favorite: nextFav } : n)),
    );
    try {
      const url = `${
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        "https://rag-notes-backend-zdhy.onrender.com"
      }/api/notes/${note.id}/favorite`;
      const res = await fetch(url, {
        method: nextFav ? "POST" : "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Favorite update failed");
      showToast(nextFav ? "Added to favorites" : "Removed from favorites");
      if (view === "favorites" && !nextFav) {
        setNotes((prev) => prev.filter((n) => n.id !== note.id));
      }
    } catch {
      loadNotes();
      showToast("Could not update favorite");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Notes Vault</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            View notes you authored or switch to favorites.
          </p>
        </div>
        <Link
          href="/notes/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" /> New Note
        </Link>
      </div>

      <NoteFilters
        view={view}
        onViewChange={setView}
        source={source}
        onSourceChange={setSource}
        tag={tag}
        onTagChange={setTag}
        q={q}
        onQChange={setQ}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            />
          ))}
        </div>
      ) : notes.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center text-sm"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          No notes found in this view.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              currentUserId={user?.id}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}
