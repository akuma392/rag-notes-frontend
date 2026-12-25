import type { IndexStatus, NoteSource } from "@/lib/types";

const STATUS_STYLES: Record<IndexStatus, string> = {
  pending: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  indexing: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  indexed: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  failed: "bg-rose-500/15 text-rose-400 border-rose-500/30",
};

export function StatusBadge({ status }: { status: IndexStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11px] ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

export function SourcePill({ source }: { source: NoteSource }) {
  return (
    <span className="inline-flex items-center rounded-full bg-cyan-500/12 px-2 py-0.5 font-mono text-[11px] text-cyan-400">
      {source}
    </span>
  );
}
