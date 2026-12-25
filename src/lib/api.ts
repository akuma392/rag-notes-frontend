import type {
  ApiErrorPayload,
  Note,
  NoteKind,
  NoteSource,
  RagCitation,
  Share,
  SharedNotePayload,
  User,
} from "./types";

const BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://rag-notes-backend-zdhy.onrender.com"
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  fallback?: "paste";

  constructor(status: number, message: string, fallback?: "paste") {
    super(message);
    this.status = status;
    this.fallback = fallback;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = (await res.json().catch(() => ({}))) as T & ApiErrorPayload;
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.error || `Request failed (${res.status})`,
      data.fallback,
    );
  }
  return data;
}

export const api = {
  health: () => request<{ ok: boolean }>("/health"),

  register: (payload: {
    email: string;
    password: string;
    displayName?: string;
  }) =>
    request<{ user: User; token: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ user: User; token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  listNotes: (
    token: string,
    params: {
      source?: string;
      tag?: string;
      q?: string;
      view?: "mine" | "favorites" | "all";
    } = {},
  ) => {
    const qs = new URLSearchParams();
    if (params.source) qs.set("source", params.source);
    if (params.tag) qs.set("tag", params.tag);
    if (params.q) qs.set("q", params.q);
    if (params.view) qs.set("view", params.view);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<{ notes: Note[] }>(`/api/notes${suffix}`, { token });
  },

  getNote: (token: string, id: string) =>
    request<{ note: Note }>(`/api/notes/${id}`, { token }),

  createNote: (
    token: string,
    payload: {
      title: string;
      markdown: string;
      kind?: NoteKind;
      source?: NoteSource;
      sourceUrl?: string | null;
      tags?: string[];
    },
  ) =>
    request<{ note: Note }>("/api/notes", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  importFromUrl: (
    token: string,
    payload: { url: string; title?: string; tags?: string[] },
  ) =>
    request<{ note: Note }>("/api/notes/from-url", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  updateNote: (
    token: string,
    id: string,
    payload: Partial<{
      title: string;
      markdown: string;
      kind: NoteKind;
      source: NoteSource;
      sourceUrl: string | null;
      tags: string[];
    }>,
  ) =>
    request<{ note: Note }>(`/api/notes/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }),

  deleteNote: (token: string, id: string) =>
    request<void>(`/api/notes/${id}`, { method: "DELETE", token }),

  createShare: (
    token: string,
    noteId: string,
    payload: { expiresInHours?: number; maxViews?: number },
  ) =>
    request<{ share: Share }>(`/api/notes/${noteId}/shares`, {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  revokeShare: (token: string, shareId: string) =>
    request<void>(`/api/shares/${shareId}`, { method: "DELETE", token }),

  getSharedNote: (shareToken: string) =>
    request<{ note: SharedNotePayload }>(
      `/s/${encodeURIComponent(shareToken)}`,
    ),

  queryRag: (
    token: string,
    payload: {
      question: string;
      source?: NoteSource;
      tag?: string;
      topK?: number;
    },
  ) =>
    request<{ answer: string; citations: RagCitation[] }>("/api/rag/query", {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }),

  reindexNote: (token: string, noteId: string) =>
    request<{ status: string }>(`/api/rag/notes/${noteId}/reindex`, {
      method: "POST",
      token,
    }),
};
