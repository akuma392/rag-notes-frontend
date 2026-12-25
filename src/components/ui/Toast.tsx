"use client";

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-indigo-500/40 bg-indigo-600 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
      {message}
    </div>
  );
}
