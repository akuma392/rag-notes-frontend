"use client";

import Link from "next/link";
import { Star, UserCheck, ArrowUpRight } from "lucide-react";
import type { Note } from "@/lib/types";
import { SourcePill, StatusBadge } from "@/components/ui/StatusBadge";

interface NoteCardProps {
  note: Note;
  currentUserId?: string;
  onToggleFavorite?: (note: Note) => void;
}

export function NoteCard({
  note,
  currentUserId,
  onToggleFavorite,
}: NoteCardProps) {
  const isOwner = currentUserId && note.author_id === currentUserId;

  return (
    <div
      className="flex flex-col justify-between rounded-2xl border p-5 transition hover:border-indigo-500/50"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <SourcePill source={note.source} />
            <StatusBadge status={note.index_status} />
            {isOwner ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2 py-0.5 text-[11px] opacity-85">
                <UserCheck className="h-3 w-3" /> Author
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-cyan-500/15 px-2 py-0.5 text-[11px] text-cyan-400">
                Shared / Fav
              </span>
            )}
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(note)}
              className="rounded-lg p-1.5 transition hover:bg-indigo-500/15"
              aria-label={
                note.is_favorite ? "Remove from favorites" : "Add to favorites"
              }
            >
              <Star
                className={`h-4 w-4 ${
                  note.is_favorite
                    ? "fill-amber-400 text-amber-400"
                    : "opacity-60"
                }`}
              />
            </button>
          )}
        </div>

        <Link href={`/notes/${note.id}`} className="group block">
          <h3 className="flex items-center gap-1 text-base font-semibold group-hover:text-indigo-400">
            <span className="line-clamp-2">{note.title}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 opacity-50" />
          </h3>
        </Link>

        {note.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {note.tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="rounded-md border px-2 py-0.5 font-mono text-[11px] opacity-80"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className="mt-4 flex items-center justify-between border-t pt-3 text-xs"
        style={{
          borderColor: "var(--border-subtle)",
          color: "var(--text-secondary)",
        }}
      >
        <span>{note.kind}</span>
        <span>
          {new Date(note.updated_at || note.created_at).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
