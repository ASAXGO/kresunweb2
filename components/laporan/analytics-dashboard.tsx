"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { STATUS_CONFIG, ALL_STATUSES } from "@/lib/types/customer";
import { ROLE_CONFIG } from "@/lib/types/user";
import type { SubmitStatus } from "@/lib/types/customer";
import type { UserRole } from "@/lib/types/user";
import type {
  Period,
  AnalyticsData,
  TrendPoint,
  UserOption,
} from "@/lib/types/analytics";

function getDateRange(period: Period): { from: string | null; to: string } {
  const now = new Date();
  const to = now.toISOString();
  if (period === "all") return { from: null, to };
  const days = { "1m": 30, "3m": 90, "1y": 365, custom: 0 }[period];
  const from = new Date(now.getTime() - days * 86400000);
  return { from: from.toISOString(), to };
}

interface GroupedPoint {
  label: string;
  count: number;
}

function groupTrend(trend: TrendPoint[], period: Period): GroupedPoint[] {
  if (trend.length === 0) return [];
  if (period === "1m") return dailyGroup(trend);
  if (period === "3m") return weeklyGroup(trend);
  return monthlyGroup(trend);
}

function dailyGroup(trend: TrendPoint[]): GroupedPoint[] {
  return trend.map((t) => {
    const d = new Date(t.date);
    return {
      label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
      count: t.count,
    };
  });
}

function weeklyGroup(trend: TrendPoint[]): GroupedPoint[] {
  const weeks = new Map<string, number>();
  for (const t of trend) {
    const d = new Date(t.date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const key = monday.toISOString().slice(0, 10);
    weeks.set(key, (weeks.get(key) ?? 0) + t.count);
  }
  return [...weeks.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      const d = new Date(key);
      return {
        label: d.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        }),
        count,
      };
    });
}

function monthlyGroup(trend: TrendPoint[]): GroupedPoint[] {
  const months = new Map<string, number>();
  for (const t of trend) {
    const key = t.date.slice(0, 7);
    months.set(key, (months.get(key) ?? 0) + t.count);
  }
  return [...months.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => {
      const [y, m] = key.split("-");
      const d = new Date(Number(y), Number(m) - 1);
      return {
        label: d.toLocaleDateString("id-ID", {
          month: "short",
          year: "numeric",
        }),
        count,
      };
    });
}

export default function AnalyticsDashboard({
  users,
}: {
  users: UserOption[];
}) {
  const [period, setPeriod] = useState<Period>("1m");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();

    let dateFrom: string | null;
    let dateTo: string;

    if (period === "custom" && customFrom && customTo) {
      dateFrom = new Date(customFrom).toISOString();
      dateTo = new Date(customTo + "T23:59:59").toISOString();
    } else if (period === "custom") {
      setLoading(false);
      return;
    } else {
      const range = getDateRange(period);
      dateFrom = range.from;
      dateTo = range.to;
    }

    const { data: result } = await supabase.rpc("get_customer_analytics", {
      date_from: dateFrom,
      date_to: dateTo,
      filter_user_id: selectedUser || null,
    });

    setData(result as unknown as AnalyticsData);
    setLoading(false);
  }, [period, customFrom, customTo, selectedUser]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const periods: { key: Period; label: string }[] = [
    { key: "1m", label: "1 Bulan" },
    { key: "3m", label: "3 Bulan" },
    { key: "1y", label: "1 Tahun" },
    { key: "all", label: "Semua" },
    { key: "custom", label: "Custom" },
  ];

  const grouped = data ? groupTrend(data.trend, period) : [];
  const maxCount = Math.max(...grouped.map((g) => g.count), 1);

  return (
    <div className="grid gap-6">
      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex gap-1 rounded-lg border border-gray-200 bg-white p-1">
          {periods.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                period === p.key
                  ? "bg-primary text-white"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {period === "custom" && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={customFrom}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <span className="text-sm text-gray-400">-</span>
            <input
              type="date"
              value={customTo}
              onChange={(e) => setCustomTo(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
        )}

        <select
          value={selectedUser}
          onChange={(e) => setSelectedUser(e.target.value)}
          className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
        >
          <option value="">Semua Agen</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name || u.id} —{" "}
              {ROLE_CONFIG[u.role as UserRole]?.label ?? u.role}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid gap-6">
          <div className="h-24 animate-pulse rounded-xl bg-gray-100" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-gray-100"
              />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
        </div>
      ) : data ? (
        <>
          {/* Total card */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <p className="text-sm font-medium text-gray-500">Total Nasabah</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              {data.summary.total}
            </p>
          </div>

          {/* Status cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {ALL_STATUSES.map((status: SubmitStatus) => {
              const count = data.summary.by_status[status] ?? 0;
              const pct =
                data.summary.total > 0
                  ? Math.round((count / data.summary.total) * 100)
                  : 0;
              const config = STATUS_CONFIG[status];
              return (
                <div
                  key={status}
                  className="rounded-xl border border-gray-200 bg-white p-4"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}
                    >
                      {config.label}
                    </span>
                    <span className="text-xs text-gray-400">{pct}%</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {count}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Trend chart */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Tren Nasabah
            </h2>
            {grouped.length > 0 ? (
              <div className="flex items-end gap-1" style={{ height: 200 }}>
                {grouped.map((point, i) => (
                  <div
                    key={i}
                    className="group relative flex flex-1 flex-col items-center justify-end"
                    style={{ height: "100%" }}
                  >
                    <div className="pointer-events-none absolute -top-8 rounded bg-gray-800 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                      {point.count}
                    </div>
                    <div
                      className="w-full rounded-t bg-primary transition-all group-hover:bg-primary-dark"
                      style={{
                        height: `${(point.count / maxCount) * 100}%`,
                        minHeight: point.count > 0 ? 4 : 0,
                      }}
                    />
                    <span className="mt-2 w-full truncate text-center text-[10px] leading-tight text-gray-400">
                      {point.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                Tidak ada data untuk periode ini
              </p>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
