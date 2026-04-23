"use client";

import {
  COMMISSION_SETTINGS_ROLES,
  formatPercentage,
  type CommissionSetting,
  type CommissionRoleItem,
} from "@/lib/types/commission-settings";

interface CommissionSummaryProps {
  settings: CommissionSetting[];
}

export default function CommissionSummary({ settings }: CommissionSummaryProps) {
  // Group roles by category
  const bodRoles = COMMISSION_SETTINGS_ROLES.filter(
    (r) => r.category === "BOD"
  );
  const managementRoles = COMMISSION_SETTINGS_ROLES.filter(
    (r) => r.category === "Management"
  );
  const salesRoles = COMMISSION_SETTINGS_ROLES.filter(
    (r) => r.category === "Sales"
  );

  const renderRoleCards = (roles: readonly CommissionRoleItem[]) =>
    roles.map((role) => {
      const setting = settings.find((s) => s.role === role.value);
      const percentage = setting?.percentage ?? 0;

      return (
        <div
          key={role.value}
          className={`rounded-lg border border-gray-200 p-4 ${role.bgColor}`}
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-2xl">{role.icon}</div>
              <h3 className={`mt-3 text-sm font-semibold ${role.color}`}>
                {role.label}
              </h3>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-xs text-gray-600">Persentase Komisi</p>
            <p className={`text-2xl font-bold ${role.color}`}>
              {formatPercentage(percentage)}
            </p>
          </div>

          {setting?.updated_at && (
            <p className="mt-2 text-xs text-gray-500">
              Diperbarui:{" "}
              {new Date(setting.updated_at).toLocaleString("id-ID", {
                day: "numeric",
                month: "short",
                year: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })}
            </p>
          )}
        </div>
      );
    });

  return (
    <div className="space-y-6">
      {/* BOD Section */}
      {bodRoles.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-600">
            📊 Board of Directors (BOD)
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {renderRoleCards(bodRoles)}
          </div>
        </div>
      )}

      {/* Management Section */}
      {managementRoles.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-600">
            💼 Management
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {renderRoleCards(managementRoles)}
          </div>
        </div>
      )}

      {/* Sales Section */}
      {salesRoles.length > 0 && (
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-600">
            🎯 Sales
          </h3>
          <div className="grid gap-4 sm:grid-cols-1">
            {renderRoleCards(salesRoles)}
          </div>
        </div>
      )}
    </div>
  );
}
