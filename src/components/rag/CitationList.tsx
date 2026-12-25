import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { RagCitation } from "@/lib/types";

export function CitationList({ citations }: { citations: RagCitation[] }) {
  if (citations.length === 0) return null;
  return (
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
  );
}
