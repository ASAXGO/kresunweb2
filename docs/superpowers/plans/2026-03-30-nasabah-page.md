# Nasabah Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a paginated customer list page with search and status filtering inside the dashboard.

**Architecture:** Server Component page reads URL search params and fetches filtered/paginated data from Supabase `customers` table (with `banks` join). Client Components handle search input debouncing, status dropdown, table rendering, pagination controls, and row click navigation.

**Tech Stack:** Next.js 16 App Router, React 19, Supabase, Tailwind CSS v4, TypeScript 5

---

### File Structure

```
lib/types/customer.ts                    — Customer type, SubmitStatus, status display config (CREATE)
components/nasabah/status-badge.tsx       — Status badge pill component (CREATE)
components/nasabah/search-filter.tsx      — Search input + status dropdown (CREATE)
components/nasabah/customer-table.tsx     — Table rows + pagination (CREATE)
app/(dashboard)/nasabah/page.tsx          — Nasabah list page, Server Component (CREATE)
```

---

### Task 1: Create Customer Types and Status Config

**Files:**
- Create: `lib/types/customer.ts`

- [ ] **Step 1: Create the customer types file**

```typescript
// lib/types/customer.ts
export type SubmitStatus =
  | "init"
  | "simulation_uploaded"
  | "reviewed"
  | "submitted"
  | "closed"
  | "rejected"
  | "closed_proof_pending"
  | "closed_proof_rejected";

export interface Customer {
  id: string;
  name: string;
  phone_number: string | null;
  submit_status: SubmitStatus;
  created_at: string;
  banks: { name: string } | null;
}

export const STATUS_CONFIG: Record<
  SubmitStatus,
  { label: string; bg: string; text: string }
> = {
  init: { label: "Init", bg: "bg-gray-100", text: "text-gray-600" },
  simulation_uploaded: {
    label: "Simulation Uploaded",
    bg: "bg-[#EEF0FF]",
    text: "text-primary",
  },
  reviewed: {
    label: "Reviewed",
    bg: "bg-yellow-100",
    text: "text-yellow-800",
  },
  submitted: {
    label: "Submitted",
    bg: "bg-blue-100",
    text: "text-blue-800",
  },
  closed: {
    label: "Closed",
    bg: "bg-green-100",
    text: "text-green-800",
  },
  rejected: {
    label: "Rejected",
    bg: "bg-red-100",
    text: "text-red-800",
  },
  closed_proof_pending: {
    label: "Closed Proof Pending",
    bg: "bg-orange-100",
    text: "text-orange-800",
  },
  closed_proof_rejected: {
    label: "Closed Proof Rejected",
    bg: "bg-red-100",
    text: "text-red-800",
  },
};

export const ALL_STATUSES: SubmitStatus[] = [
  "init",
  "simulation_uploaded",
  "reviewed",
  "submitted",
  "closed",
  "rejected",
  "closed_proof_pending",
  "closed_proof_rejected",
];
```

- [ ] **Step 2: Verify the file compiles**

Run: `npx tsc --noEmit 2>&1 | tail -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add lib/types/customer.ts
git commit -m "feat: add Customer type, SubmitStatus, and status display config"
```

---

### Task 2: Create StatusBadge Component

**Files:**
- Create: `components/nasabah/status-badge.tsx`

- [ ] **Step 1: Create the status badge component**

```tsx
// components/nasabah/status-badge.tsx
import { STATUS_CONFIG } from "@/lib/types/customer";
import type { SubmitStatus } from "@/lib/types/customer";

export default function StatusBadge({ status }: { status: SubmitStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | tail -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add components/nasabah/status-badge.tsx
git commit -m "feat: add StatusBadge component"
```

---

### Task 3: Create SearchFilter Component

**Files:**
- Create: `components/nasabah/search-filter.tsx`

This Client Component handles search input with 300ms debounce and a status filter dropdown. It updates URL search params via `useRouter`.

- [ ] **Step 1: Create the search-filter component**

```tsx
// components/nasabah/search-filter.tsx
"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ALL_STATUSES, STATUS_CONFIG } from "@/lib/types/customer";
import type { SubmitStatus } from "@/lib/types/customer";

export default function SearchFilter({
  search,
  status,
}: {
  search: string;
  status: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchValue, setSearchValue] = useState(search);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  function updateParams(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page"); // reset to page 1
    router.push(`${pathname}?${params.toString()}`);
  }

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (searchValue !== search) {
        updateParams("search", searchValue);
      }
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  return (
    <div className="flex gap-3">
      <div className="relative flex-1">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          placeholder="Cari nama atau nomor telepon..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        />
      </div>
      <select
        value={status}
        onChange={(e) => updateParams("status", e.target.value)}
        className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      >
        <option value="">Semua Status</option>
        {ALL_STATUSES.map((s: SubmitStatus) => (
          <option key={s} value={s}>
            {STATUS_CONFIG[s].label}
          </option>
        ))}
      </select>
    </div>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | tail -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add components/nasabah/search-filter.tsx
git commit -m "feat: add SearchFilter component with debounced search and status dropdown"
```

---

### Task 4: Create CustomerTable Component

**Files:**
- Create: `components/nasabah/customer-table.tsx`

Client Component that renders the table rows and pagination. Receives data and pagination info as props from the Server Component page.

- [ ] **Step 1: Create the customer-table component**

```tsx
// components/nasabah/customer-table.tsx
"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import StatusBadge from "./status-badge";
import type { Customer } from "@/lib/types/customer";

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CustomerTable({
  customers,
  totalCount,
  page,
  pageSize,
}: {
  customers: Customer[];
  totalCount: number;
  page: number;
  pageSize: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const totalPages = Math.ceil(totalCount / pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalCount);

  function goToPage(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (p > 1) {
      params.set("page", p.toString());
    } else {
      params.delete("page");
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function getPageNumbers(): (number | "...")[] {
    const pages: (number | "...")[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (
        let i = Math.max(2, page - 1);
        i <= Math.min(totalPages - 1, page + 1);
        i++
      ) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  if (customers.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <p className="text-sm text-gray-500">Tidak ada data nasabah</p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Nama
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                No. Telepon
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Bank
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Tanggal
              </th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => router.push(`/nasabah/${customer.id}`)}
                className="cursor-pointer border-b border-gray-100 transition hover:bg-gray-50"
              >
                <td className="px-4 py-3.5 text-sm font-medium text-gray-900">
                  {customer.name}
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500">
                  {customer.phone_number || "-"}
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={customer.submit_status} />
                </td>
                <td className="px-4 py-3.5 text-sm text-gray-500">
                  {customer.banks?.name || "-"}
                </td>
                <td className="px-4 py-3.5 text-xs text-gray-400">
                  {customer.created_at ? formatDate(customer.created_at) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="text-gray-500">
          Menampilkan {from}-{to} dari {totalCount} nasabah
        </span>
        <div className="flex gap-1">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Prev
          </button>
          {getPageNumbers().map((p, i) =>
            p === "..." ? (
              <span
                key={`ellipsis-${i}`}
                className="px-2 py-1.5 text-xs text-gray-400"
              >
                ...
              </span>
            ) : (
              <button
                key={p}
                onClick={() => goToPage(p)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  p === page
                    ? "bg-primary text-white"
                    : "border border-gray-200 text-gray-500 hover:bg-gray-50"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs text-gray-500 transition hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Verify no TypeScript errors**

Run: `npx tsc --noEmit 2>&1 | tail -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add components/nasabah/customer-table.tsx
git commit -m "feat: add CustomerTable component with pagination"
```

---

### Task 5: Create Nasabah Page (Server Component)

**Files:**
- Create: `app/(dashboard)/nasabah/page.tsx`

Server Component that reads URL search params, builds and executes the Supabase query with search/filter/pagination, and renders the page with SearchFilter and CustomerTable components.

- [ ] **Step 1: Create the nasabah page**

```tsx
// app/(dashboard)/nasabah/page.tsx
import { createClient } from "@/lib/supabase/server";
import SearchFilter from "@/components/nasabah/search-filter";
import CustomerTable from "@/components/nasabah/customer-table";
import type { Customer, SubmitStatus } from "@/lib/types/customer";
import { ALL_STATUSES } from "@/lib/types/customer";

const PAGE_SIZE = 10;

export default async function NasabahPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const search = typeof params.search === "string" ? params.search : "";
  const statusFilter = typeof params.status === "string" ? params.status : "";

  const supabase = await createClient();

  let query = supabase
    .from("customers")
    .select("id, name, phone_number, submit_status, created_at, banks(name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,phone_number.ilike.%${search}%`
    );
  }

  if (statusFilter && ALL_STATUSES.includes(statusFilter as SubmitStatus)) {
    query = query.eq("submit_status", statusFilter);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;
  query = query.range(from, to);

  const { data, count } = await query;

  const customers: Customer[] = (data as Customer[]) ?? [];
  const totalCount = count ?? 0;

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Nasabah</h1>
        <p className="mt-1 text-sm text-gray-500">
          Daftar semua nasabah yang terdaftar
        </p>
      </div>

      <div className="mb-4">
        <SearchFilter search={search} status={statusFilter} />
      </div>

      <CustomerTable
        customers={customers}
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
```

- [ ] **Step 2: Run full build to verify**

Run: `npm run build 2>&1 | tail -20`
Expected: Build succeeds

- [ ] **Step 3: Run lint**

Run: `npm run lint 2>&1 | tail -5`
Expected: No lint errors

- [ ] **Step 4: Commit**

```bash
git add app/\(dashboard\)/nasabah/page.tsx
git commit -m "feat: add Nasabah list page with search, filter, and pagination"
```

---

### Task 6: Final Build Verification

- [ ] **Step 1: Run full build**

Run: `npm run build 2>&1 | tail -30`
Expected: Build completes successfully

- [ ] **Step 2: Run lint**

Run: `npm run lint 2>&1 | tail -10`
Expected: No lint errors

- [ ] **Step 3: Manual verification checklist**

Start the dev server (`npm run dev`) and verify:
1. Navigate to `/nasabah` via sidebar — page loads with customer table
2. Search by name — table filters, pagination resets to page 1
3. Search by phone number — table filters correctly
4. Select a status from dropdown — table filters by status
5. Combine search + status filter — both apply together
6. Pagination controls work — clicking page numbers and prev/next
7. Empty results show "Tidak ada data nasabah" message
8. Table rows are clickable (navigates to `/nasabah/[id]` — 404 is expected for now)
9. Status badges show correct colors for each status type
10. "Menampilkan X-Y dari Z nasabah" text is accurate
