"use client";

import {
  formatPercentage,
  formatCommissionDate,
  getCommissionRoleConfig,
  type CommissionHistoryEntry,
} from "@/lib/types/commission-settings";

interface CommissionHistoryProps {
  history: CommissionHistoryEntry[];
}

export default function CommissionHistory({
  history,
}: CommissionHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <p className="text-sm text-gray-500">Belum ada riwayat perubahan</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Role
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Sebelumnya
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Sesudahnya
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Perubahan
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Diubah Oleh
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Waktu
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Alasan
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry, index) => {
              const roleConfig = getCommissionRoleConfig(entry.role);
              const change = entry.new_percentage - (entry.old_percentage ?? 0);
              const changeSign = change > 0 ? "+" : change < 0 ? "" : "±";
              const changeColor =
                change > 0
                  ? "text-green-600"
                  : change < 0
                    ? "text-red-600"
                    : "text-gray-600";

              return (
                <tr
                  key={entry.id || index}
                  className="border-b border-gray-100 hover:bg-gray-50/50"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{roleConfig?.icon}</span>
                      <span className="text-sm font-medium text-gray-900">
                        {roleConfig?.label || entry.role}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {entry.old_percentage !== null
                      ? formatPercentage(entry.old_percentage)
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                    {formatPercentage(entry.new_percentage)}
                  </td>
                  <td className={`px-4 py-3 text-sm font-medium ${changeColor}`}>
                    {changeSign}
                    {formatPercentage(Math.abs(change))}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {entry.changed_by_name || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {formatCommissionDate(entry.changed_at)}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {entry.reason ? (
                      <span className="inline-block max-w-xs truncate rounded bg-gray-100 px-2 py-1">
                        {entry.reason}
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
