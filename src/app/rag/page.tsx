"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Sparkles, ExternalLink } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { NoteSource, RagCitation } from "@/lib/types";

export default function RagPage() {
  const { token } = useAuth();
  const [question, setQuestion] = useState("");
  const [source, setSource] = useState<"" | NoteSource>("");
  const [tag, setTag] = useState("");
  const [topK, setTopK] = useState(5);
  const [answer, setAnswer] = useState<string | null>(null);
  const [citations, setCitations] = useState<RagCitation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuery = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || question.trim().length < 2) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.queryRag(token, {
        question: question.trim(),
        source: source || undefined,
        tag: tag.trim() || undefined,
        topK,
      });
      setAnswer(res.answer);
      setCitations(res.citations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Query failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Sparkles className="h-5 w-5 text-cyan-400" />
          RAG Knowledge Q&amp;A
        </h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Semantic retrieval across your indexed notes with grounded citations.
        </p>
      </div>

      <form
        onSubmit={handleQuery}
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
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask anything from your saved ChatGPT, Gemini, or manual notes..."
          className="w-full rounded-xl border bg-transparent p-3 text-sm outline-none focus:border-indigo-500"
          style={{ borderColor: "var(--border-subtle)" }}
        />

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={source}
            onChange={(e) => setSource(e.target.value as "" | NoteSource)}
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
            onChange={(e) => setTag(e.target.value)}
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
              onChange={(e) => setTopK(Number(e.target.value))}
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

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {answer && (
        <div
          className="space-y-4 rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--bg-surface-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {answer}
          </div>

          {citations.length > 0 && (
            <div
              className="space-y-2 border-t pt-4"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Citations
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {citations.map((c) => (
                  <Link
                    key={`${c.noteId}-${c.ref}`}
                    href={`/notes/${c.noteId}`}
                    className="rounded-xl border p-3 text-xs transition hover:border-indigo-500/60"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex items-center justify-between gap-2 font-medium">
                      <span>
                        [{c.ref}] {c.title}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
                    </div>
                    <p className="mt-1 opacity-70">
                      {c.source} · similarity {(c.similarity * 100).toFixed(1)}%
                      {c.headingContext ? ` · ${c.headingContext}` : ""}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
