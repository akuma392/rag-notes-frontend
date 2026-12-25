export type NoteKind = "chat" | "snippet" | "note";
export type NoteSource = "chatgpt" | "gemini" | "copilot" | "manual";
export type IndexStatus = "pending" | "indexing" | "indexed" | "failed";
export type UserRole = "user" | "admin";

export interface User {
  id: string;
  email: string;
  display_name: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Note {
  id: string;
  author_id: string;
  title: string;
  kind: NoteKind;
  source: NoteSource;
  source_url: string | null;
  tags: string[];
  index_status: IndexStatus;
  created_at: string;
  updated_at: string;
  markdown?: string;
  is_favorite?: boolean;
  is_public?: boolean;
}

export interface Share {
  id: string;
  shareUrl: string;
  expires_at: string;
  max_views: number | null;
  view_count: number;
  created_at: string;
}

export interface RagCitation {
  ref: number;
  noteId: string;
  title: string;
  source: NoteSource;
  sourceUrl: string | null;
  headingContext: string | null;
  similarity: number;
}

export interface SharedNotePayload {
  title: string;
  source: NoteSource;
  kind: NoteKind;
  created_at: string;
  expires_at: string;
  markdown: string;
}

export interface ApiErrorPayload {
  error: string;
  fallback?: "paste";
}
