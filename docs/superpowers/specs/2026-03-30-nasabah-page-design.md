# Nasabah Page Design

## Overview

List page for customers (nasabah) within the dashboard. Shows a paginated table with search and status filtering. Clicking a row will navigate to a detail page (separate spec).

## Data Source

### Customers Table

| Column | Type | Display |
|--------|------|---------|
| id | uuid (PK) | - |
| name | text | Nama column |
| phone_number | text | No. Telepon column |
| submit_status | submit_status enum | Status column (badge) |
| bank_id | uuid (FK → banks) | Bank column (need join for bank name) |
| created_at | timestamptz | Tanggal column |

### SubmitStatus Enum

```typescript
type SubmitStatus =
  | "init"
  | "simulation_uploaded"
  | "reviewed"
  | "submitted"
  | "closed"
  | "rejected"
  | "closed_proof_pending"
  | "closed_proof_rejected";
```

### Status Badge Colors

| Status | Label | Background | Text Color |
|--------|-------|------------|------------|
| init | Init | #F3F4F6 | #4B5563 |
| simulation_uploaded | Simulation Uploaded | #EEF0FF | #6E71F3 |
| reviewed | Reviewed | #FEF9C3 | #854D0E |
| submitted | Submitted | #DBEAFE | #1E40AF |
| closed | Closed | #DCFCE7 | #166534 |
| rejected | Rejected | #FEE2E2 | #991B1B |
| closed_proof_pending | Closed Proof Pending | #FFF7ED | #9A3412 |
| closed_proof_rejected | Closed Proof Rejected | #FEE2E2 | #991B1B |

## Page Layout

The page renders inside the existing dashboard layout (sidebar + main content area). It replaces the welcome page content when the user navigates to `/nasabah`.

### Components

1. **Page header**: Title "Nasabah" with subtitle "Daftar semua nasabah yang terdaftar"
2. **Search bar**: Text input searching by `name` or `phone_number` (case-insensitive, using Supabase `ilike`)
3. **Status filter**: Dropdown select with "Semua Status" default + all 8 status options
4. **Data table**: 5 columns — Nama, No. Telepon, Status, Bank, Tanggal
5. **Pagination**: 10 items per page, showing "Menampilkan X-Y dari Z nasabah", prev/next + page numbers

### Search & Filter Behavior

- Search is debounced (300ms) to avoid excessive queries
- Search and status filter work together (AND condition)
- Changing search or filter resets to page 1
- Empty results show a "Tidak ada data nasabah" message

### Data Fetching

Server-side data fetching via Supabase in a Server Component. URL search params drive pagination, search, and filter state:
- `?page=1` — current page (default: 1)
- `?search=keyword` — search term
- `?status=reviewed` — status filter

Query joins the `banks` table to display bank name instead of bank_id:
```
supabase.from("customers")
  .select("id, name, phone_number, submit_status, created_at, banks(name)", { count: "exact" })
```

### Table Rows

- Rows are clickable — navigate to `/nasabah/[id]` (detail page, future work)
- Hover state: light gray background
- Date formatted as "DD MMM YYYY" in Indonesian locale

## File Structure

```
lib/types/customer.ts              — Customer type, SubmitStatus type, status config (CREATE)
app/(dashboard)/nasabah/page.tsx   — Nasabah list page, Server Component (CREATE)
components/nasabah/customer-table.tsx — Table + pagination, Client Component (CREATE)
components/nasabah/search-filter.tsx  — Search input + status dropdown, Client Component (CREATE)
components/nasabah/status-badge.tsx   — Status badge component (CREATE)
```

### Component Responsibilities

- **`nasabah/page.tsx`** (Server Component): Reads URL search params, fetches data from Supabase with pagination/search/filter, passes data to client components
- **`customer-table.tsx`** (Client Component): Renders the table rows and pagination controls, uses `useRouter` to navigate on row click and page change
- **`search-filter.tsx`** (Client Component): Search input with debounce + status dropdown, updates URL search params via `useRouter`
- **`status-badge.tsx`** (Simple Component): Takes a status string, renders the colored badge pill
