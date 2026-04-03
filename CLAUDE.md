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
  - `nasabah/` — Customer list (search, filter by status, pagination)
  - `nasabah/[id]/` — Customer detail (info, inline document previews with signed URLs, simulasi, bukti closing)
  - `master-nasabah/` — Master customer list (search, filter by status, pagination)
  - `wilayah/` — Regions list with nested areas (search across both, no pagination)
  - `bank/` — Bank list (search by name/code, pagination)
  - `agen/` — User/agent list (search by name/email, filter by role, pagination)
- `app/layout.tsx` — Root layout
- `proxy.ts` — Auth guard (Next.js 16 replacement for `middleware.ts`)

### Key directories

- `lib/supabase/` — Supabase client factories (`server.ts` for Server Components, `client.ts` for Client Components)
- `lib/types/` — TypeScript types and config constants
  - `customer.ts` — Customer, CustomerDetail, SubmitStatus, STATUS_CONFIG
  - `master-customer.ts` — MasterCustomer, MasterCustomerStatus, MASTER_STATUS_CONFIG
  - `region.ts` — Region, Area
  - `bank.ts` — Bank
  - `user.ts` — User, UserListItem, UserRole, ROLE_CONFIG
- `components/` — Shared UI components, organized per feature
  - `nasabah/` — CustomerTable, SearchFilter, StatusBadge
  - `master-nasabah/` — MasterCustomerTable, MasterSearchFilter, MasterStatusBadge
  - `wilayah/` — RegionTable, WilayahSearchFilter
  - `bank/` — BankTable, BankSearchFilter
  - `agen/` — AgenTable, AgenSearchFilter, RoleBadge
  - `sidebar.tsx` — Navigation sidebar

### Database (Supabase)

Key tables: `customers`, `master_customers`, `regions`, `areas`, `banks`, `users`

**Storage**: Private buckets (`ktp`, `kk`, `sk`, `akte`, `simulation`, `closed_proof`, `additional_document`). Document URLs in DB are relative paths (e.g. `{user_id}/{timestamp}.jpg`). Use signed URLs via `supabase.storage.from(bucket).createSignedUrl()` to access files.

**RLS policies**: CMS roles (`bod`, `admin`, `team_leader`) have read access to all storage objects and all users via `public.is_cms_role()` — a `SECURITY DEFINER` function that avoids recursive RLS checks on the `users` table.

### Page patterns

- **List pages**: Server Component fetches data with Supabase query → passes to Client Component table with pagination
- **Search/filter**: Client Component with debounced search (300ms), URL param-driven state (`?search=&status=&page=`)
- **Detail pages**: Server Component, `params` is a `Promise` (Next.js 16), joins related tables
- **Document previews**: Images shown inline (`<img>`), PDFs show icon with link. Signed URLs generated server-side in parallel via `Promise.all`

### Environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Critical: Next.js 16 Breaking Changes

This project uses **Next.js 16.2.1**, which has breaking changes from earlier versions. Before writing any Next.js code, **read the relevant guide** in `node_modules/next/dist/docs/` — especially the `01-app/` section for App Router patterns. Do not rely on prior Next.js knowledge without verifying against these docs.

Key differences: `middleware.ts` is now `proxy.ts`, `cookies()` must be `await`ed, use `useActionState` for forms.
