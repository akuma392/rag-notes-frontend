import { api } from "@/lib/api";

export default async function SharedNotePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  try {
    const { note } = await api.getSharedNote(token);
    return (
      <article
        className="mx-auto max-w-3xl space-y-5 rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400">
          <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5">
            {note.source}
          </span>
          <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5">
            {note.kind}
          </span>
          <span className="ml-auto opacity-75">
            Expires {new Date(note.expires_at).toLocaleString()}
          </span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{note.title}</h1>
        <pre
          className="overflow-x-auto whitespace-pre-wrap rounded-xl border p-4 font-mono text-sm leading-relaxed"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {note.markdown}
        </pre>
      </article>
    );
  } catch {
    return (
      <div
        className="mx-auto max-w-xl rounded-2xl border p-8 text-center"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <h1 className="text-xl font-semibold">Share Link Unavailable</h1>
        <p className="mt-2 text-sm opacity-75">
          This temporary link is invalid, expired, revoked, or has reached its
          view limit.
        </p>
      </div>
    );
  }
}
