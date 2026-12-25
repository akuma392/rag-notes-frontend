"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(email.trim(), password, displayName.trim() || undefined);
      router.push("/notes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div
        className="space-y-5 rounded-2xl border p-7"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div>
          <h1 className="text-2xl font-semibold">Create Account</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Start archiving notes under your own author ID.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs opacity-80">
              Display Name (optional)
            </label>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs opacity-80">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs opacity-80">
              Password (min 6 chars)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              style={{ borderColor: "var(--border-subtle)" }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        <p
          className="text-center text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          Already have an account?{" "}
          <Link href="/login" className="text-indigo-400 underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
