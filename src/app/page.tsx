"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Lock, Share2, Sparkles, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function HomePage() {
  const { user, token } = useAuth();
  const [apiOnline, setApiOnline] = useState<"checking" | "online" | "waking">(
    "checking",
  );
  const [noteCount, setNoteCount] = useState<number | null>(null);
  const [favCount, setFavCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    api
      .health()
      .then(() => active && setApiOnline("online"))
      .catch(() => active && setApiOnline("waking"));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    api
      .listNotes(token, { view: "all" })
      .then(({ notes }) => {
        setNoteCount(notes.length);
        setFavCount(notes.filter((n) => n.is_favorite).length);
      })
      .catch(() => {});
  }, [token]);

  return (
    <div className="space-y-10">
      <section className="grid gap-6 lg:grid-cols-12">
        <div
          className="space-y-5 rounded-2xl border p-7 lg:col-span-8"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline === "online" ? "bg-cyan-400" : "bg-amber-400"
              }`}
            />
            Backend:{" "}
            {apiOnline === "checking"
              ? "Checking Render..."
              : apiOnline === "online"
                ? "Online (Render)"
                : "Waking up (Render free tier)"}
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Encrypted Notes &amp;{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Cited RAG Vault
            </span>
          </h1>

          <p
            className="max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Capture ChatGPT, Gemini, Copilot, and manual Markdown notes under
            strict author ownership, browse your notes alongside favorites, ask
            grounded questions with citations, and issue expiring read-only
            share links.
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            {user ? (
              <>
                <Link
                  href="/notes"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Open Vault <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/rag"
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Ask RAG Q&amp;A
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
                >
                  Sign In to Vault <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>

        <div
          className="flex flex-col justify-between rounded-2xl border p-6 lg:col-span-4"
          style={{
            backgroundColor: "var(--bg-surface-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Vault Snapshot
            </p>
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-3xl font-bold">{noteCount ?? "—"}</p>
                <p
                  className="text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Accessible Notes
                </p>
              </div>
              <div>
                <p className="text-3xl font-bold text-indigo-400">
                  {favCount ?? "—"}
                </p>
                <p
                  className="text-xs"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Favorited Notes
                </p>
              </div>
            </div>
          </div>

          <div
            className="mt-6 rounded-xl border p-3 font-mono text-xs"
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            rag-notes-backend-zdhy.onrender.com
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Lock,
            title: "Author-Scoped & Encrypted",
            desc: "Only authenticated authors can paste or patch notes; content stays protected on the backend.",
          },
          {
            icon: Star,
            title: "Mine & Favorites Views",
            desc: "Switch between notes you authored and notes you bookmarked as favorites.",
          },
          {
            icon: Share2,
            title: "Ephemeral /s/:token Links",
            desc: "Generate expiring, view-capped, or revocable read-only links for single notes.",
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-2xl border p-5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <Icon className="h-5 w-5 text-indigo-400" />
            <h2 className="mt-3 text-base font-semibold">{title}</h2>
            <p
              className="mt-1 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
