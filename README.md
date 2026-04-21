# Kresun CMS

A CMS dashboard for BOD and upper management to track and update data. Built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, and Supabase.

## Prerequisites

- Node.js >= 20.9.0
- A Supabase project (with Auth enabled)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file from the template:

```bash
cp .env.example .env.local
```

3. Fill in your Supabase credentials in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

You can find these in your Supabase dashboard under **Project Settings > API**.

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Build & Production

```bash
npm run build
npm start
```

## Linting

```bash
npm run lint
```

## Project Structure

```
app/
├── (auth)/login/       # Login page (public)
├── (dashboard)/        # Protected dashboard pages
├── layout.tsx          # Root layout
├── globals.css         # Global styles & Tailwind theme
components/             # Shared UI components
lib/supabase/           # Supabase client factories (server & browser)
proxy.ts                # Auth guard (redirects unauthenticated users)
```

## Tech Stack

- **Framework**: Next.js 16.2.1 (App Router)
- **UI**: React 19, Tailwind CSS v4
- **Auth & Backend**: Supabase (cookie-based sessions via @supabase/ssr)
- **Language**: TypeScript 5 (strict mode)
