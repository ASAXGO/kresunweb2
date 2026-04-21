# Dashboard Home Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the dashboard home with a branded purple gradient sidebar, user profile display, role-based access control, and a simple welcome page.

**Architecture:** Server Component layout fetches the user from Supabase `users` table and checks role. Authorized users see a sidebar + welcome page. Unauthorized users see a full-page access-denied screen. The sidebar is a Client Component for logout interactivity and active menu highlighting.

**Tech Stack:** Next.js 16 App Router, React 19, Supabase Auth + DB, Tailwind CSS v4

---

### File Structure

```
lib/types/user.ts              — User type and role definitions (CREATE)
components/sidebar.tsx          — Branded sidebar with nav + user info (CREATE)
components/access-denied.tsx    — Full-page block for unauthorized users (CREATE)
app/(dashboard)/layout.tsx      — Dashboard layout: fetch user, role gate, render sidebar (MODIFY)
app/(dashboard)/page.tsx        — Welcome page content (MODIFY)
```

---

### Task 1: Create User Type Definitions

**Files:**
- Create: `lib/types/user.ts`

- [ ] **Step 1: Create the user types file**

```typescript
// lib/types/user.ts
export type UserRole = "bod" | "admin" | "team_leader" | "sales" | "referral";

export const ALLOWED_DASHBOARD_ROLES: UserRole[] = ["bod", "admin", "team_leader"];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
```

- [ ] **Step 2: Verify the file compiles**

Run: `npx tsc --noEmit lib/types/user.ts 2>&1 | head -5`
Expected: No errors (clean output or only unrelated warnings)

- [ ] **Step 3: Commit**

```bash
git add lib/types/user.ts
git commit -m "feat: add User type and role definitions"
```

---

### Task 2: Create AccessDenied Component

**Files:**
- Create: `components/access-denied.tsx`

- [ ] **Step 1: Create the access-denied component**

```tsx
// components/access-denied.tsx
"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AccessDenied() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-red-500"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m4.9 4.9 14.2 14.2" />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Akses Ditolak</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Maaf, akun Anda tidak memiliki izin untuk mengakses dashboard ini.
          Dashboard hanya tersedia untuk pengguna dengan peran{" "}
          <strong>BOD</strong>, <strong>Admin</strong>, atau{" "}
          <strong>Team Leader</strong>.
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Silakan hubungi administrator jika Anda merasa ini adalah kesalahan.
        </p>
        <button
          onClick={handleLogout}
          className="mt-6 rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "access-denied" | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add components/access-denied.tsx
git commit -m "feat: add AccessDenied full-page block component"
```

---

### Task 3: Create Sidebar Component

**Files:**
- Create: `components/sidebar.tsx`

- [ ] **Step 1: Create the sidebar component**

The sidebar receives user data as props from the server layout. It uses `usePathname()` for active menu highlighting and handles logout client-side.

```tsx
// components/sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@/lib/types/user";

const menuItems = [
  { label: "Nasabah", href: "/nasabah" },
  { label: "Master Nasabah", href: "/master-nasabah" },
  { label: "Wilayah", href: "/wilayah" },
  { label: "Bank", href: "/bank" },
  { label: "Agen", href: "/agen" },
];

function roleLabel(role: string): string {
  switch (role) {
    case "bod":
      return "BOD";
    case "admin":
      return "Admin";
    case "team_leader":
      return "Team Leader";
    default:
      return role;
  }
}

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <aside className="flex h-screen w-60 flex-col bg-gradient-to-b from-primary to-primary-dark p-5">
      {/* Brand */}
      <div className="mb-8 text-lg font-bold tracking-tight text-white">
        Kresun CMS
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3.5 py-2.5 text-sm transition ${
                isActive
                  ? "bg-white/20 font-semibold text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="border-t border-white/20 pt-4">
        <div className="text-sm font-semibold text-white">{user.name}</div>
        <div className="mt-0.5 text-xs text-white/70">{user.email}</div>
        <div className="mt-2 flex items-center gap-3">
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs text-white">
            {roleLabel(user.role)}
          </span>
          <button
            onClick={handleLogout}
            className="text-xs text-white/50 transition hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "sidebar" | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add components/sidebar.tsx
git commit -m "feat: add branded gradient Sidebar component"
```

---

### Task 4: Update Dashboard Layout with Role Gate

**Files:**
- Modify: `app/(dashboard)/layout.tsx` (create — does not exist yet, the route group has only `page.tsx`)

The layout is a Server Component. It fetches the authenticated user's ID from Supabase Auth, queries the `users` table for their profile, checks the role, and renders either the sidebar layout or the access-denied page.

- [ ] **Step 1: Create the dashboard layout**

```tsx
// app/(dashboard)/layout.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ALLOWED_DASHBOARD_ROLES } from "@/lib/types/user";
import type { User, UserRole } from "@/lib/types/user";
import Sidebar from "@/components/sidebar";
import AccessDenied from "@/components/access-denied";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("id, name, email, role")
    .eq("id", authUser.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const user: User = {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role as UserRole,
  };

  if (!ALLOWED_DASHBOARD_ROLES.includes(user.role)) {
    return <AccessDenied />;
  }

  return (
    <div className="flex h-screen">
      <Sidebar user={user} />
      <main className="flex-1 overflow-y-auto bg-gray-50">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | grep "layout" | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add app/\(dashboard\)/layout.tsx
git commit -m "feat: add dashboard layout with role-based access gate"
```

---

### Task 5: Update Dashboard Home Page (Welcome)

**Files:**
- Modify: `app/(dashboard)/page.tsx`

Replace the current minimal page with the welcome content. This is now a simple component since auth/user fetching is handled by the layout.

- [ ] **Step 1: Update the dashboard page**

Replace the entire contents of `app/(dashboard)/page.tsx` with:

```tsx
// app/(dashboard)/page.tsx
export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-gray-900">
        Selamat Datang 👋
      </h1>
      <p className="mt-2 text-sm text-gray-500">
        Selamat datang di Kresun CMS Dashboard.
      </p>
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Gunakan menu di sebelah kiri untuk mengelola data nasabah, wilayah,
          bank, dan agen.
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Run the dev server and verify manually**

Run: `npm run build 2>&1 | tail -20`
Expected: Build succeeds without errors

- [ ] **Step 3: Commit**

```bash
git add app/\(dashboard\)/page.tsx
git commit -m "feat: update dashboard home with welcome page"
```

---

### Task 6: Final Build Verification

- [ ] **Step 1: Run full build**

Run: `npm run build 2>&1 | tail -30`
Expected: Build completes successfully with no errors

- [ ] **Step 2: Run lint**

Run: `npm run lint 2>&1 | tail -10`
Expected: No lint errors

- [ ] **Step 3: Manual verification checklist**

Start the dev server (`npm run dev`) and verify:
1. Login with an `admin`/`bod`/`team_leader` account → see sidebar + welcome page
2. Login with a `sales`/`referral` account → see full-page "Akses Ditolak" block
3. Sidebar shows all 5 menu items
4. User name, email, and role badge display correctly at sidebar bottom
5. Logout button works from both the sidebar and the access-denied page
