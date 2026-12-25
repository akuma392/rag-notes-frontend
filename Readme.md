# RAG Notes Frontend - Web Application

A Next.js, React, and TypeScript web interface for capturing AI conversations and personal Markdown notes, browsing a private vault, asking cited RAG questions, and sharing temporary read-only notes.

## 1. Quick Overview

| Item | Value |
| --- | --- |
| Production URL | https://rag-notes-ui.netlify.app/ |
| Local URL | `http://localhost:3000` |
| Framework | Next.js 15 with the App Router |
| UI | React 19, Tailwind CSS 4, Lucide icons |
| API | RAG Notes Express backend |
| Default backend | `https://rag-notes-backend-zdhy.onrender.com` |

The frontend stores the JWT and user profile in browser `localStorage`. Session keys are `rag_notes_jwt` and `rag_notes_user`; the selected theme is stored as `rag_notes_theme`.

## 2. Environment Variables

Create a local environment file from the example:

```bash
cp .env.local.example .env.local
```

| Variable | Example | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:4000` | Base URL of the RAG Notes backend |

For the production frontend, set:

```env
NEXT_PUBLIC_API_BASE_URL=https://rag-notes-backend-zdhy.onrender.com
```

When `NEXT_PUBLIC_API_BASE_URL` is not set, the frontend falls back to the hosted backend URL shown above.

## 3. Application Routes

| Route | Authentication | Description |
| --- | --- | --- |
| `/` | No | Overview, backend status, and navigation to the main features |
| `/login` | No | Sign in with email and password |
| `/register` | No | Create an account |
| `/notes` | Yes | Browse, search, filter, favorite, and manage notes |
| `/notes/new` | Yes | Paste Markdown or import a supported shared chat URL |
| `/notes/:id` | Yes | View, edit, re-index, share, and delete a note |
| `/rag` | Yes | Ask a grounded question across indexed notes |
| `/s/:token` | No | View a temporary public share |

Protected pages redirect unauthenticated users to `/login`.

## 4. Main Features

### Authentication

- User registration and login
- JWT authentication stored in browser `localStorage`
- Automatic session restoration on page load
- Sign-out with session cleanup
- Protected vault and RAG routes

### Note vault

- Create notes from pasted Markdown or text
- Import shared URLs from ChatGPT, Gemini, and Microsoft Copilot
- Filter notes by source, tag, search text, owned notes, or favorites
- View and edit note metadata and Markdown
- Add or remove favorites
- Delete notes and inspect indexing status

### RAG question answering

- Submit natural-language questions
- Filter retrieval by source and tag
- Configure the number of retrieved notes with `topK`
- Display a synthesized answer and numbered citations
- Link each citation to its source note

### Note sharing

- Create expiring read-only share links
- Configure an optional maximum view count
- Revoke active shares
- View share pages without authentication
- Handle invalid, expired, revoked, or view-limited links gracefully

### Interface

- Responsive layout for desktop and mobile
- Dark and light themes with persisted selection
- Animated background mesh
- Loading, validation, and error states
- Toast notifications for note actions

## 5. Data Types

### User

```ts
interface User {
  id: string;
  email: string;
  display_name: string | null;
  role: "user" | "admin";
  is_active: boolean;
  created_at: string;
}
```

### Note

```ts
interface Note {
  id: string;
  author_id: string;
  title: string;
  kind: "chat" | "snippet" | "note";
  source: "chatgpt" | "gemini" | "copilot" | "manual";
  source_url: string | null;
  tags: string[];
  index_status: "pending" | "indexing" | "indexed" | "failed";
  created_at: string;
  updated_at: string;
  markdown?: string;
  is_favorite?: boolean;
  is_public?: boolean;
}
```

### RAG citation

```ts
interface RagCitation {
  ref: number;
  noteId: string;
  title: string;
  source: "chatgpt" | "gemini" | "copilot" | "manual";
  sourceUrl: string | null;
  headingContext: string | null;
  similarity: number;
}
```

`similarity` is a cosine similarity score between `0` and `1`.

### Share

```ts
interface Share {
  id: string;
  shareUrl: string;
  expires_at: string;
  max_views: number | null;
  view_count: number;
  created_at: string;
}
```

## 6. Project Structure

```text
frontend/
├── src/
│   ├── app/
│   │   ├── page.tsx
│   │   ├── login/
│   │   ├── register/
│   │   ├── notes/
│   │   ├── rag/
│   │   └── s/
│   ├── components/
│   │   ├── layout/
│   │   ├── notes/
│   │   ├── rag/
│   │   └── ui/
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   │   └── useRequireAuth.ts
│   └── lib/
│       ├── api.ts
│       └── types.ts
├── .env.local.example
├── next.config.ts
└── package.json
```

## 7. Local Setup

Requirements:

- Node.js 20 or newer
- npm
- A running RAG Notes backend

Install and start the frontend:

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:3000`.

To use a local backend, set `.env.local` to:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

## 8. Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js on port `3000` |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build on port `3000` |
| `npm run lint` | Run ESLint |

## 9. Production Deployment

The frontend is hosted on Netlify:

- Production: https://rag-notes-ui.netlify.app/
- Framework: Next.js
- Recommended build command: `npm run build`

Configure `NEXT_PUBLIC_API_BASE_URL` in the Netlify environment settings. The backend must allow the Netlify origin through its `CORS_ORIGIN` setting.

## 10. Backend Connection

The API client is implemented in `src/lib/api.ts`. It sends Bearer JWT authentication for protected routes:

```text
Authorization: Bearer <token>
```

The frontend communicates with routes for authentication, notes, favorites, shares, and RAG, including:

| Area | Routes |
| --- | --- |
| Authentication | `/api/auth/register`, `/api/auth/login` |
| Notes | `/api/notes`, `/api/notes/:id` |
| Favorites | `/api/notes/:id/favorite` |
| Sharing | `/api/notes/:id/shares`, `/api/shares/:shareId`, `/s/:token` |
| RAG | `/api/rag/query`, `/api/rag/notes/:id/reindex` |
| Health | `/health` |
