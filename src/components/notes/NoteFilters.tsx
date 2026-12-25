"use client";

import type { NoteSource } from "@/lib/types";

export type NotesViewTab = "mine" | "favorites" | "all";

interface NoteFiltersProps {
  view: NotesViewTab;
  onViewChange: (v: NotesViewTab) => void;
  source: "" | NoteSource;
  onSourceChange: (s: "" | NoteSource) => void;
  tag: string;
  onTagChange: (t: string) => void;
  q: string;
  onQChange: (q: string) => void;
}

export function NoteFilters({
  view,
  onViewChange,
  source,
  onSourceChange,
  tag,
  onTagChange,
  q,
  onQChange,
}: NoteFiltersProps) {
  return (
    <div
      className="flex flex-col gap-3 rounded-2xl border p-4 md:flex-row md:items-center md:justify-between"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div
        className="flex rounded-xl border p-1"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        {(
          [
            { id: "mine", label: "My Notes" },
            { id: "favorites", label: "Favorites" },
            { id: "all", label: "All Visible" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onViewChange(tab.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              view === tab.id
                ? "bg-indigo-600 text-white"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <input
          value={q}
          onChange={(e) => onQChange(e.target.value)}
          placeholder="Search title..."
          className="rounded-xl border bg-transparent px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
          style={{ borderColor: "var(--border-subtle)" }}
        />
        <select
          value={source}
          onChange={(e) => onSourceChange(e.target.value as "" | NoteSource)}
          className="rounded-xl border bg-transparent px-3 py-1.5 text-xs"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <option value="">All sources</option>
          <option value="chatgpt">chatgpt</option>
          <option value="gemini">gemini</option>
          <option value="copilot">copilot</option>
          <option value="manual">manual</option>
        </select>
        <input
          value={tag}
          onChange={(e) => onTagChange(e.target.value)}
          placeholder="Tag..."
          className="w-28 rounded-xl border bg-transparent px-3 py-1.5 text-xs outline-none focus:border-indigo-500"
          style={{ borderColor: "var(--border-subtle)" }}
        />
      </div>
    </div>
  );
}
