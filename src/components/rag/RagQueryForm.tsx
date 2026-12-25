"use client";

import { FormEvent } from "react";
import type { NoteSource } from "@/lib/types";

interface RagQueryFormProps {
  question: string;
  onQuestionChange: (v: string) => void;
  source: "" | NoteSource;
  onSourceChange: (v: "" | NoteSource) => void;
  tag: string;
  onTagChange: (v: string) => void;
  topK: number;
  onTopKChange: (v: number) => void;
  loading: boolean;
  onSubmit: (e: FormEvent) => void;
}

export function RagQueryForm({
  question,
  onQuestionChange,
  source,
  onSourceChange,
  tag,
  onTagChange,
  topK,
  onTopKChange,
  loading,
  onSubmit,
}: RagQueryFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border p-5"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <textarea
        rows={3}
        required
        value={question}
        onChange={(e) => onQuestionChange(e.target.value)}
        placeholder="Ask anything from your saved ChatGPT, Gemini, or manual notes..."
        className="w-full rounded-xl border bg-transparent p-3 text-sm outline-none focus:border-indigo-500"
        style={{ borderColor: "var(--border-subtle)" }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={source}
          onChange={(e) => onSourceChange(e.target.value as "" | NoteSource)}
          className="rounded-xl border bg-transparent px-3 py-2 text-xs"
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
          placeholder="Filter tag..."
          className="rounded-xl border bg-transparent px-3 py-2 text-xs"
          style={{ borderColor: "var(--border-subtle)" }}
        />
        <label className="flex items-center gap-2 text-xs opacity-80">
          topK
          <input
            type="number"
            min={1}
            max={12}
            value={topK}
            onChange={(e) => onTopKChange(Number(e.target.value))}
            className="w-16 rounded-xl border bg-transparent px-2.5 py-1.5"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="ml-auto rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          {loading ? "Retrieving..." : "Ask Notes"}
        </button>
      </div>
    </form>
  );
}
