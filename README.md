# Smart Bookmark App

A full-stack bookmark manager built with Next.js (App Router) and Supabase.  
Users authenticate with Google, create and delete bookmarks, and see updates in real time across browser tabs. Bookmarks are private per user and enforced at the database level using Row Level Security (RLS).

---

## Tech Stack

- Next.js (App Router)
- Supabase (Auth, Postgres, RLS, Realtime)
- TypeScript
- Tailwind CSS
- Vercel (Deployment)

---

## Features

- Google OAuth authentication
- Create and delete bookmarks (title + URL)
- Bookmarks are private per user
- Realtime updates across tabs without refresh
- Database-level access control using RLS

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

You can find these values in Supabase → Project Settings → API.

### 3. Run the development server

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---



### Realtime

Enable Realtime for the `public.bookmarks` table in Supabase (Database → Replication or Realtime → add table to publication).

---


Steps:

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Add the following environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Update Supabase → Authentication → URL Configuration:
   - Site URL: `https://your-vercel-url.vercel.app`
   - Redirect URL: `https://your-vercel-url.vercel.app/auth/callback`
5. Update Google Cloud OAuth settings:
   - Add the production domain under Authorized JavaScript origins.
   - Keep redirect URI pointing to Supabase callback.

---

## Problems Faced and How They Were Solved

### 1. Cookie Handling in Next.js App Router

While implementing server-side Supabase authentication, the following error occurred:

```
Cookies can only be modified in a Server Action or Route Handler
```

This happened because Next.js App Router does not allow cookie mutation inside Server Components.

To resolve this:
- Cookie writes were restricted to the `/auth/callback` route handler.
- The Supabase server client used in `page.tsx` was modified so that `setAll` does not attempt to modify cookies.
- Middleware was optionally used to refresh sessions safely.

This aligned the implementation with App Router constraints and resolved the 500 error.

---

### 2. Realtime Not Updating Across Tabs

Bookmarks were being inserted correctly, but updates only appeared after a manual refresh.

The issue was caused by Supabase Realtime not receiving an authenticated JWT when RLS was enabled. Without setting Realtime authentication, WebSocket connections establish successfully but do not deliver row change events.

The fix was to explicitly set the Realtime auth token before subscribing:

```ts
const { data } = await supabase.auth.getSession();
supabase.realtime.setAuth(data.session?.access_token);
```

Additionally, the app listens to `onAuthStateChange` to keep the Realtime token updated.

After this change, bookmarks updated instantly across tabs without refresh.

---

### 3. TypeScript Path Alias Resolution

The alias `@/` initially failed to resolve modules such as:

```
Cannot find module '@/lib/supabase/browser'
```

The solution was to add the following to `tsconfig.json`:

```json
"compilerOptions": {
  "baseUrl": ".",
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

Restarting the TypeScript server resolved the issue.

---

### 4. OAuth Redirect Configuration

OAuth can easily fail in production due to mismatched URLs.

The correct configuration required alignment across:

- Supabase (Site URL + Redirect URL)
- Google Cloud (Authorized JavaScript origins)
- Supabase callback URL

Once these were aligned, the OAuth flow worked consistently in both local and production environments.

---

### 5. Ensuring True Data Privacy

Privacy was enforced at the database level using Row Level Security:

```sql
using (auth.uid() = user_id)
```

This ensures that:
- User A cannot see User B's bookmarks
- Access control is enforced by Postgres, not just client-side filtering

This approach guarantees data isolation even if the frontend were modified.

---

## Architectural Notes

- Uses Next.js App Router instead of Pages Router
- Uses Supabase SSR client correctly with session handling
- Enforces privacy at the database layer via RLS
- Uses authenticated Realtime subscriptions
- Avoids client-side filtering for security

---

## Live Demo

https://smart-bookmark-app-ruby-three.vercel.app/

---

