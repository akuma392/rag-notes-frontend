"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.push("/notes");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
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
          <h1 className="text-2xl font-semibold">Sign In</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Access your authored notes, favorites, and RAG index.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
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
            <label className="mb-1 block text-xs opacity-80">Password</label>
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
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p
          className="text-center text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          Need an account?{" "}
          <Link href="/register" className="text-indigo-400 underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
