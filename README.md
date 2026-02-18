# Smart Bookmark App

A full-stack bookmark manager built with Next.js App Router and Supabase.
Users sign in with Google, save bookmarks, and see updates in real time across tabs.
Bookmarks are private per user via Row Level Security (RLS).

## Tech Stack
- Next.js (App Router)
- Supabase (Auth, Postgres, RLS, Realtime)
- Tailwind CSS
- Vercel (deployment)

## Features
- Google OAuth login
- Create and delete bookmarks (title + URL)
- Bookmarks are private per user (RLS policies)
- Realtime updates across tabs (no refresh)

## Local Setup

### 1) Install
```bash
npm install
