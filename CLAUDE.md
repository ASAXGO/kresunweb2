# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Build & Development Commands

- `npm run dev` — Start dev server (localhost:3000)
- `npm run build` — Production build
- `npm start` — Serve production build
- `npm run lint` — Run ESLint (flat config, ESLint 9)

No test framework is configured yet.

## Architecture

- **Framework**: Next.js 16.2.1 with App Router, React 19, TypeScript 5 (strict mode)
- **Styling**: Tailwind CSS v4 via PostCSS, custom primary color palette (`#6E71F3`, `#9B9EF7`, `#4448D0`)
- **Auth**: Supabase Auth via `@supabase/ssr` — cookie-based sessions
- **Fonts**: Geist Sans and Geist Mono loaded via `next/font/google`
- **Path alias**: `@/*` maps to project root

### App Router structure

- `app/(auth)/login/` — Login page (public)
- `app/(dashboard)/` — Protected dashboard pages
- `app/layout.tsx` — Root layout
- `proxy.ts` — Auth guard (Next.js 16 replacement for `middleware.ts`)

### Key directories

- `lib/supabase/` — Supabase client factories (`server.ts` for Server Components, `client.ts` for Client Components)
- `components/` — Shared UI components

### Environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Critical: Next.js 16 Breaking Changes

This project uses **Next.js 16.2.1**, which has breaking changes from earlier versions. Before writing any Next.js code, **read the relevant guide** in `node_modules/next/dist/docs/` — especially the `01-app/` section for App Router patterns. Do not rely on prior Next.js knowledge without verifying against these docs.

Key differences: `middleware.ts` is now `proxy.ts`, `cookies()` must be `await`ed, use `useActionState` for forms.
