"use client";

import { FormEvent, useState } from "react";
import { Copy, Check, X, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import type { Share } from "@/lib/types";

interface ShareModalProps {
  token: string;
  noteId: string;
  onClose: () => void;
}

export function ShareModal({ token, noteId, onClose }: ShareModalProps) {
  const [expiresInHours, setExpiresInHours] = useState(24);
  const [maxViews, setMaxViews] = useState<string>("");
  const [shares, setShares] = useState<Share[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const parsedViews = maxViews.trim() ? Number(maxViews) : undefined;
      const res = await api.createShare(token, noteId, {
        expiresInHours,
        maxViews: parsedViews,
      });
      setShares((prev) => [res.share, ...prev]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create share link",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (shareId: string) => {
    try {
      await api.revokeShare(token, shareId);
      setShares((prev) => prev.filter((s) => s.id !== shareId));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke share");
    }
  };

  const handleCopy = async (share: Share) => {
    await navigator.clipboard.writeText(share.shareUrl);
    setCopiedId(share.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-lg space-y-5 rounded-2xl border p-6"
        style={{
          backgroundColor: "var(--bg-surface-elevated)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Temporary Share Links</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 opacity-75 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-3">
          <label className="text-xs">
            <span className="mb-1 block opacity-75">Expires (hours)</span>
            <input
              type="number"
              min={1}
              max={720}
              value={expiresInHours}
              onChange={(e) => setExpiresInHours(Number(e.target.value))}
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </label>
          <label className="text-xs">
            <span className="mb-1 block opacity-75">Max views (opt)</span>
            <input
              type="number"
              min={1}
              max={1000}
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
              placeholder="∞"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Link"}
            </button>
          </div>
        </form>

        {shares.length > 0 && (
          <div
            className="space-y-2 border-t pt-4"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            {shares.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 rounded-xl border p-3 text-xs"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-cyan-400">
                    {s.shareUrl}
                  </p>
                  <p className="mt-0.5 opacity-70">
                    Expires {new Date(s.expires_at).toLocaleString()} · views{" "}
                    {s.view_count}
                    {s.max_views ? `/${s.max_views}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(s)}
                  className="rounded-lg border p-2 hover:border-indigo-500"
                  style={{ borderColor: "var(--border-subtle)" }}
                  title="Copy URL"
                >
                  {copiedId === s.id ? (
                    <Check className="h-3.5 w-3.5 text-cyan-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleRevoke(s.id)}
                  className="rounded-lg border border-rose-500/30 p-2 text-rose-400 hover:bg-rose-500/10"
                  title="Revoke link"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
