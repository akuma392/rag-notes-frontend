export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <pre
      className="overflow-x-auto whitespace-pre-wrap rounded-xl border p-4 font-mono text-sm leading-relaxed"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-canvas)",
      }}
    >
      {content}
    </pre>
  );
}
