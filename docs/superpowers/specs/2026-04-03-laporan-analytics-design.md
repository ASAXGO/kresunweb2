# Laporan Analytics Page — Design Spec

## Overview

Analytics dashboard showing customer performance metrics. Displays total customers, breakdown by status, and a daily trend chart. Supports time period selection and per-user filtering.

## Data Layer

### Postgres RPC: `get_customer_analytics`

**Parameters:**
- `date_from` (timestamptz, nullable) — start of range. Null = no lower bound (all time).
- `date_to` (timestamptz, nullable) — end of range. Null = now.
- `filter_user_id` (uuid, nullable) — filter by `created_by`. Null = all users.

**Returns:** JSON object with two keys:

```json
{
  "summary": {
    "total": 42,
    "by_status": {
      "init": 5,
      "simulation_uploaded": 8,
      "reviewed": 10,
      "submitted": 7,
      "closed": 5,
      "rejected": 3,
      "closed_proof_pending": 3,
      "closed_proof_rejected": 1
    }
  },
  "trend": [
    { "date": "2026-03-01", "count": 3 },
    { "date": "2026-03-02", "count": 1 }
  ]
}
```

The function aggregates all data server-side in a single query. The `trend` array contains one entry per day within the range (only days with data).

### User list query

Separate lightweight query on page load to populate the user filter dropdown:
```sql
SELECT id, name, role FROM public.users ORDER BY name
```

## Frontend

### Files

- `app/(dashboard)/laporan/page.tsx` — Server component. Fetches user list for dropdown, renders page shell with heading, passes users to client component.
- `components/laporan/analytics-dashboard.tsx` — Client component. Manages state (period, custom dates, selected user), calls RPC via `lib/supabase/client.ts`, renders all analytics UI.

### Period Selection

Tabs/buttons in a row:
- **1 Bulan** (default) — last 30 days
- **3 Bulan** — last 90 days
- **1 Tahun** — last 365 days
- **Semua** — all time (date_from = null)
- **Custom** — reveals two date inputs (dari/sampai)

Changing period triggers a new RPC call.

### User Filter

Dropdown showing all users (name + role badge). Default: "Semua Agen". Changing triggers a new RPC call.

### Summary Cards

Top row, grid layout:
- **Total Nasabah** — large number, spans full width or prominent position
- **Per-status cards** — one card per status showing: count, percentage of total, colored indicator matching existing STATUS_CONFIG colors

### Trend Chart

CSS-based bar chart (no external library):
- X-axis: dates
- Y-axis: count
- Bars scaled relative to max value
- Tooltip or label showing count on hover
- Bar grouping adapts to period:
  - 1 Bulan: daily bars
  - 3 Bulan: weekly bars
  - 1 Tahun: monthly bars
  - Semua: monthly bars
  - Custom: daily if <= 90 days, weekly if <= 365, monthly otherwise

### Loading State

Show skeleton/shimmer while RPC is in flight. No full page reload on filter changes.

## Architecture Decisions

- **Client-side RPC calls**: Period and user filter change dynamically. Using client component with `useEffect` avoids full page reloads and keeps the UX snappy.
- **Single RPC function**: One database round-trip returns all data. The DB handles aggregation — no raw row transfer.
- **CSS bar chart**: Avoids adding a chart library dependency for a simple bar chart. Keeps bundle size small.
- **Trend grouping in frontend**: The RPC returns daily data. The client groups into weeks/months as needed based on the selected period. This keeps the function simple and reusable.

## Out of Scope

- Export to CSV/PDF
- Comparison between periods
- Real-time updates
