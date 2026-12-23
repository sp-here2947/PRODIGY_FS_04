# Petalie — a little place for your people

Petalie is a cozy, production-ready real-time chat app. Warm lavender light, illustrated friends, photos that arrive like postcards, and messages that show up the instant you send them — backed by **Supabase** (Auth, Postgres, Realtime, Presence and private Storage).

It ships with two clearly separated ways to use it:

| Mode | Route | Backend | Who it's for |
| --- | --- | --- | --- |
| **Live** | `/app` | Supabase (real accounts, realtime, storage) | Real users |
| **Demo** | `/demo` | This browser only (IndexedDB + BroadcastChannel) | Anyone who wants to look around instantly — no account, no Supabase needed |

The demo room is labelled "Demo" everywhere, never writes to Supabase, and never mixes its sample people with real accounts.

## Live Demo

Experience Petalie here:

**Live Application:** [Petalie](https://petalie-chat-app.vercel.app/)

Petalie is a playful, pastel-inspired chat application
focused on making online conversations more personal
and interactive.

The application is live, with ongoing improvements
to backend connectivity and real-time communication.
---

## What's inside

- **Landing page** (`/`) — illustrated hero, a live preview of the actual chat UI, feature notes, and calls to action.
- **Auth** (`/signup`, `/login`) — real Supabase email + password auth, validation, show/hide password, friendly error messages, and a "check your inbox" state when email confirmation is enabled.
- **Chat workspace** (`/app`, `/demo`) — responsive two-pane layout (sidebar + conversation), search, **Chats** and **People** tabs, start a new private room, unread badges, day separators, message grouping, photo sharing with preview, drag-and-drop and a lightbox, browser notifications, and connection status.
- **Profile & settings** (`/app/settings`, `/demo/settings`) — display name, status note, six illustrated avatars, notification preference, and (in demo only) reset demo data.
- **Demo room** (`/demo`) — five sample friends, seeded conversations with unread messages and three illustrated photos. Sending, photos, new chats, profile edits, read state and unread badges all work locally and survive refreshes. Two tabs of the same browser sync live via `BroadcastChannel`.
- **404 page** and a friendly error boundary.

### A note on demo realtime

Demo mode simulates realtime **between tabs of the same browser** using `BroadcastChannel`; it is not a multi-device transport and is always labelled as demo. Real cross-device realtime (WebSockets, Presence, Postgres changes) is provided by Supabase in Live mode.

### Tech stack

React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS v4 · Framer Motion · Lucide icons · React Router 7 · Supabase JS v2. All artwork (logo, avatars, hero scenes, demo photos) is hand-built SVG in `src/components/illustrations.tsx` and `public/images/`.

---

## Quick start (local)

Requirements: **Node.js 20.19+** (or 22.12+) and npm.

```bash
cd petalie
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env  — optional for demo mode
npm run dev                 # http://localhost:5173
```

That's it — without a `.env` you can explore `/` and the demo room at `/demo`. To enable real accounts and realtime, fill in `.env` as described below (restart `npm run dev` afterwards).

Other scripts:

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
npm run lint       # oxlint
```

---

## Connect Supabase (enable Live mode)

You need a free [Supabase](https://supabase.com) project. Everything below is done once.

### 1. Create the database schema

Create a project, then open **SQL Editor → New query**, paste the entire contents of [`supabase/schema.sql`](supabase/schema.sql) (identical to the versioned migration [`supabase/migrations/20261223000000_petalie_init.sql`](supabase/migrations/20261223000000_petalie_init.sql)), and click **Run**. It is safe to re-run.

Prefer the CLI? With the [Supabase CLI](https://supabase.com/docs/guides/cli) linked to your project:

```bash
supabase db push
```

The migration creates:

- **Tables** — `profiles`, `conversations`, `conversation_participants`, `messages`, `conversation_reads`, with check constraints (message ≤ 2000 chars, must have text or a photo, avatar whitelist, etc.) and indexes.
- **Triggers** — `handle_new_user` (creates a profile for every new auth user using the signup metadata), `set_updated_at`, and `touch_conversation_on_message` (bumps the room and marks the sender as read).
- **Row-Level Security** on every table:
  - Profiles are visible to signed-in members so you can find people; you can only insert/update your own.
  - Conversations, participants, messages and read markers are visible only to participants of that conversation.
  - Messages can only be inserted with `sender_id = auth.uid()` inside a room you belong to. Sent messages are immutable.
  - Conversations and participants are created only through the `SECURITY DEFINER` RPC `start_conversation`, never directly.
- **RPCs** — `start_conversation(p_other_user_id uuid) → uuid` (returns the existing private room or creates one with both participants and read markers, serialised per pair so double-taps can't make duplicates) and `mark_conversation_read(p_conversation_id uuid)`.
- **Realtime** — adds `messages`, `profiles`, `conversation_participants` and `conversations` to the `supabase_realtime` publication.
- **Storage** — a **private** `chat-images` bucket (5 MB limit, JPG/PNG/WebP/GIF only) plus policies that let members upload only into `{their-user-id}/{conversation-id}/…` for rooms they belong to, view photos only in their own rooms, and delete only their own uploads.

> The schema restricts public API access to the `authenticated` role. The service-role key is never used by the app.

### 2. Check Auth settings

In **Authentication → URL Configuration** (and **Providers → Email**):

- **Site URL**: `http://localhost:5173` for local development; your Vercel URL (e.g. `https://petalie.vercel.app`) for production.
- **Redirect URLs**: add `http://localhost:5173/**` and `https://<your-domain>/**`.
- **Email provider**: enabled by default. If **Confirm email** is on, new users get a confirmation link and then log in — Petalie shows a "check your inbox" screen. If you turn it off, users are signed in immediately after signing up.

### 3. Add environment variables

Supabase dashboard → **Project Settings → API** → copy the Project URL and the `anon` / publishable key into `.env`:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

Restart `npm run dev`. The login/signup pages will no longer show the setup notice, and `/app` becomes available after signing in. See [`.env.example`](.env.example) for the annotated version. Never put the `service_role` / secret key in a `VITE_` variable.

### 4. Try it with two people

Open two browser profiles (or one normal + one incognito window), sign up as two different people, and on the **People** tab start a chat with the other. Messages, photos, unread badges, online status, profile edits and new rooms sync live. You can also open the same account in two windows to see multi-tab realtime.

---

## Deploy to Vercel

1. Push the `petalie` folder to a Git repository (GitHub/GitLab/Bitbucket).
2. In [Vercel](https://vercel.com/new), **Import** the repository. Vercel detects Vite; [`vercel.json`](vercel.json) pins the build (`npm run build` → `dist/`) and rewrites every route to `index.html` so `/app/c/:id`, `/demo` and `/login` work on refresh and direct links.
3. Under **Settings → Environment Variables**, add for Production (and Preview if you like):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**.
5. Back in Supabase → **Authentication → URL Configuration**, set **Site URL** to your Vercel domain and add `https://<your-domain>/**` to **Redirect URLs**. (If you use a custom domain, add that too.)
6. Redeploy if you changed env vars after the first build — Vite inlines `VITE_*` values at build time.

No server, database or storage configuration is needed on Vercel itself; everything else lives in Supabase.

### Manual configuration checklist

These items live in your Supabase/Vercel dashboards and cannot be done from the repository:

- [ ] Run `supabase/schema.sql` (or `supabase db push`) against the Supabase project.
- [ ] Set the Supabase Auth **Site URL** and **Redirect URLs** for local and deployed origins.
- [ ] Decide whether **Confirm email** is on (both flows are handled by the UI).
- [ ] Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env` locally and to Vercel's environment variables, then rebuild/redeploy.

---

## Security model (short version)

- All tables have RLS enabled and deny by default; every policy is scoped to `authenticated` users and room participants.
- `is_conversation_participant`, `start_conversation`, `mark_conversation_read` are `SECURITY DEFINER` with a fixed `search_path`; `EXECUTE` is revoked from `public`/`anon` and granted only to `authenticated`.
- `chat-images` is a private bucket. The app resolves photo paths to 6-hour signed URLs at runtime; the database stores only `image_path`.
- Message content is rendered as plain text (no `dangerouslySetInnerHTML`), and uploads are validated client-side (type, non-empty, ≤ 5 MB) and again by the bucket's MIME/size limits and Storage policies.
- The browser only ever holds the public anon key.

---

## Project structure

```
petalie/
├─ public/
│  ├─ favicon.svg
│  └─ images/                  # illustrated demo photos (SVG)
├─ src/
│  ├─ App.tsx                  # routes: /, /login, /signup, /app/*, /demo/*, 404
│  ├─ main.tsx
│  ├─ index.css                # Tailwind v4 theme tokens, fonts, utilities
│  ├─ components/
│  │  ├─ illustrations.tsx     # logo, doodles, avatars, hero + empty-state art
│  │  ├─ ui.tsx                # Button, Input, UserAvatar, Alert, …
│  │  ├─ LandingPreview.tsx    # real UI preview for the landing page
│  │  ├─ AuthShell.tsx, ErrorBoundary.tsx
│  │  └─ chat/                 # ChatLayout, Sidebar, ChatWindow, MessageList,
│  │                           # Composer, NewChatModal, WelcomePane, Lightbox
│  ├─ context/
│  │  ├─ AuthContext.tsx       # Supabase Auth + profile provider
│  │  ├─ ChatContext.tsx       # unified live/demo engine (load, realtime, sends…)
│  │  └─ auth-context.ts, chat-context.ts   # context objects + useAuth / useChat hooks
│  ├─ hooks/useNotifications.ts
│  ├─ lib/
│  │  ├─ supabase.ts           # client + shared limits/config
│  │  ├─ types.ts, utils.ts, chat.ts
│  │  ├─ demoData.ts           # sample people/conversations/messages
│  │  └─ demoStore.ts          # IndexedDB (localStorage fallback) persistence
│  └─ pages/                   # Landing, Login, Signup, ChatPages, Settings, NotFound
├─ supabase/
│  ├─ schema.sql               # canonical schema (paste into SQL Editor)
│  └─ migrations/20261223000000_petalie_init.sql
├─ .env.example
├─ vercel.json
└─ package.json
```

## How the two modes share one UI

`ChatContext` exposes one interface (`conversations`, `messagesByConversation`, `sendMessage`, `startConversation`, `markRead`, `updateProfile`, …). In **live** mode it talks to Supabase: initial load, `postgres_changes` subscriptions with exponential-backoff reconnect, a Presence channel for online status, a `last_seen_at` heartbeat, signed URL hydration, and Storage uploads. In **demo** mode the same interface is backed by seeded data in IndexedDB with `BroadcastChannel` sync. `/app` is wrapped in `RequireAuth` and `ChatProvider mode="live"`; `/demo` uses `ChatProvider mode="demo"` and never calls Supabase.

## Resetting the demo

Settings → **Reset demo room** restores the original sample chats and removes anything you added. Clearing site data for the origin has the same effect.

## Known limits

- 1:1 private rooms only (the schema and RPC enforce the two-person flow; the UI is built for it).
- Messages cannot be edited or deleted after sending (by design — there are no update/delete policies).
- Message history is loaded for your rooms up to 2,000 rows per workspace load; there is no pagination yet.
- Live mode requires the manual Supabase steps above; demo mode works entirely offline of Supabase.
