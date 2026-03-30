# Dashboard Home Design

## Overview

Implement the dashboard home page with a branded purple gradient sidebar, user info display, role-based access control, and a simple welcome page.

## Architecture

### Layout Structure

The dashboard uses a two-panel layout:
- **Sidebar** (fixed left, ~240px): Purple gradient (`#6E71F3` → `#4448D0`), full viewport height
- **Main content** (flexible right): Light gray background (`#f9fafb`)

### Sidebar Components

1. **Logo/Brand**: "Kresun CMS" in white at the top
2. **Navigation menu**: Vertical list of menu items
   - Nasabah
   - Master Nasabah
   - Wilayah
   - Bank
   - Agen
   - Active item has `rgba(255,255,255,0.2)` background, white text
   - Inactive items have `rgba(255,255,255,0.7)` text
3. **User info** (bottom, separated by a top border):
   - User name (white, bold)
   - User email (semi-transparent white)
   - Role badge (`rgba(255,255,255,0.2)` background pill)
   - Logout link

### Data Fetching

Fetch the current user from the `users` table using Supabase:
- Use `supabase.auth.getUser()` to get the auth user (provides `id`)
- Query `users` table by `id` to get `name`, `email`, `role`
- The user's auth `id` matches the `users.id` (UUID)

### User Role Type

```typescript
type UserRole = 'bod' | 'admin' | 'team_leader' | 'sales' | 'referral';
```

### Role-Based Access Control

**Allowed roles**: `bod`, `admin`, `team_leader`
**Blocked roles**: `sales`, `referral`

When a user with a blocked role accesses the dashboard:
- **Full-page block** replaces the entire dashboard (no sidebar shown)
- Centered content with:
  - Red circle icon with prohibition symbol
  - Title: "Akses Ditolak"
  - Message: "Maaf, akun Anda tidak memiliki izin untuk mengakses dashboard ini. Dashboard hanya tersedia untuk pengguna dengan peran BOD, Admin, atau Team Leader."
  - Sub-message: "Silakan hubungi administrator jika Anda merasa ini adalah kesalahan."
  - Logout button (primary purple)

### Main Content — Welcome Page

For authorized users, the main content area shows:
- Heading: "Selamat Datang 👋"
- Subheading: "Halo {name}, selamat datang di Kresun CMS Dashboard."
- Info card: "Gunakan menu di sebelah kiri untuk mengelola data nasabah, wilayah, bank, dan agen."

Menu page content will be implemented separately in future work.

## File Structure

```
app/(dashboard)/
  layout.tsx          — Dashboard layout with sidebar (fetches user, checks role)
  page.tsx            — Welcome page content
components/
  sidebar.tsx         — Sidebar component (nav menu + user info)
  access-denied.tsx   — Full-page access denied component
lib/
  types/user.ts       — User type and UserRole type
```

## Component Breakdown

### `app/(dashboard)/layout.tsx`
- Server Component
- Fetches auth user → queries `users` table for profile
- If role not in allowed list → renders `<AccessDenied />` instead of sidebar + children
- If authorized → renders sidebar + children layout

### `components/sidebar.tsx`
- Client Component (needs interactivity for active menu state, logout)
- Props: `user: { name, email, role }`
- Renders navigation menu items and user info section
- Uses `usePathname()` from Next.js for active state
- Logout calls `supabase.auth.signOut()` and redirects to `/login`

### `components/access-denied.tsx`
- Client Component (needs logout button)
- Full-page centered alert with Indonesian copy
- Logout button

### `lib/types/user.ts`
- `UserRole` type union
- `User` interface matching the `users` table columns needed

## Users Table Schema (reference)

| Column | Type |
|--------|------|
| id | uuid (PK, matches auth.users.id) |
| created_at | timestamptz |
| name | text |
| email | text |
| role | role enum (bod, admin, team_leader, sales, referral) |
| region_id | uuid |
| area_id | uuid |
| team_leader_id | uuid |
| bank_id | uuid |
