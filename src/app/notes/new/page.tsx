"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Link2, FileText, AlertTriangle } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import type { NoteKind, NoteSource } from "@/lib/types";

export default function NewNotePage() {
  const { token } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<"paste" | "url">("paste");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [markdown, setMarkdown] = useState("");
  const [kind, setKind] = useState<NoteKind>("chat");
  const [source, setSource] = useState<NoteSource>("chatgpt");
  const [tagsText, setTagsText] = useState("");
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const parsedTags = tagsText
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 20);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setLoading(true);

    try {
      if (mode === "url") {
        const res = await api.importFromUrl(token, {
          url: url.trim(),
          title: title.trim() || undefined,
          tags: parsedTags,
        });
        router.push(`/notes/${res.note.id}`);
        return;
      }

      const res = await api.createNote(token, {
        title: title.trim(),
        markdown,
        kind,
        source,
        sourceUrl: url.trim() || null,
        tags: parsedTags,
      });
      router.push(`/notes/${res.note.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.fallback === "paste") {
        setMode("paste");
        setFallbackNotice(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Failed to save note");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Capture Note
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Paste Markdown directly or try importing from ChatGPT, Gemini, or
            Copilot share links.
          </p>
        </div>
        <div
          className="flex rounded-xl border p-1"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <button
            type="button"
            onClick={() => setMode("paste")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === "paste" ? "bg-indigo-600 text-white" : "opacity-75"
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> Paste Markdown
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
              mode === "url" ? "bg-indigo-600 text-white" : "opacity-75"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" /> Import URL
          </button>
        </div>
      </div>

      {fallbackNotice && (
        <div className="flex items-start gap-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
          <div>
            <p className="font-medium">Switched to Paste fallback</p>
            <p className="opacity-85">{fallbackNotice}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border p-6"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider opacity-75">
            Title {mode === "url" ? "(optional)" : "*"}
          </label>
          <input
            required={mode === "paste"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Base64 single-quote gotcha"
            className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>

        {mode === "url" ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider opacity-75">
              Share URL (chatgpt.com / gemini.google.com /
              copilot.microsoft.com)
            </label>
            <input
              type="url"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://chatgpt.com/s/..."
              className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-75">
                  Kind
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as NoteKind)}
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="chat">chat</option>
                  <option value="snippet">snippet</option>
                  <option value="note">note</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium opacity-75">
                  Source
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as NoteSource)}
                  className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <option value="chatgpt">chatgpt</option>
                  <option value="gemini">gemini</option>
                  <option value="copilot">copilot</option>
                  <option value="manual">manual</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium opacity-75">
                Markdown *
              </label>
              <textarea
                required
                rows={12}
                value={markdown}
                onChange={(e) => setMarkdown(e.target.value)}
                placeholder="Paste conversation or notes in Markdown..."
                className="w-full rounded-xl border bg-transparent p-3.5 font-mono text-sm outline-none focus:border-indigo-500"
                style={{ borderColor: "var(--border-subtle)" }}
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium opacity-75">
            Tags (comma-separated, max 20)
          </label>
          <input
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="react, rag, postgres"
            className="w-full rounded-xl border bg-transparent px-3.5 py-2 text-sm outline-none focus:border-indigo-500"
            style={{ borderColor: "var(--border-subtle)" }}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-xl border px-4 py-2 text-sm"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : mode === "url"
                ? "Import & Queue Index"
                : "Save Note"}
          </button>
        </div>
      </form>
    </section>
  );
}
