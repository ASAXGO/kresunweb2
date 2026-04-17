"use client";

import { useState } from "react";
import { updateCommissionSettings } from "@/lib/types/commission-settings-actions";
import {
  COMMISSION_SETTINGS_ROLES,
  formatPercentage,
  getCommissionRoleConfig,
  type CommissionSetting,
  type CommissionUpdatePayload,
} from "@/lib/types/commission-settings";

interface CommissionSettingsFormProps {
  initialSettings: CommissionSetting[];
}

export default function CommissionSettingsForm({
  initialSettings,
}: CommissionSettingsFormProps) {
  // Initialize form state
  const [percentages, setPercentages] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    COMMISSION_SETTINGS_ROLES.forEach((role) => {
      const setting = initialSettings.find((s) => s.role === role.value);
      initial[role.value] = setting?.percentage ?? 0;
    });
    return initial;
  });

  const [reason, setReason] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  // Handle percentage change
  const handlePercentageChange = (role: string, value: string) => {
    const numValue = Math.min(Math.max(parseFloat(value) || 0, 0), 100);
    setPercentages((prev) => ({
      ...prev,
      [role]: numValue,
    }));

    // Check if there are changes
    const initialPercentage =
      initialSettings.find((s) => s.role === role)?.percentage ?? 0;
    const hasAnyChanges = Object.entries(percentages).some(
      ([r, p]) =>
        p !== (initialSettings.find((s) => s.role === r)?.percentage ?? 0)
    );
    setHasChanges(hasAnyChanges || numValue !== initialPercentage);
  };

  // Reset to initial values
  const handleReset = () => {
    const initial: Record<string, number> = {};
    COMMISSION_SETTINGS_ROLES.forEach((role) => {
      const setting = initialSettings.find((s) => s.role === role.value);
      initial[role.value] = setting?.percentage ?? 0;
    });
    setPercentages(initial);
    setReason("");
    setMessage(null);
    setHasChanges(false);
  };

  // Save changes
  const handleSave = async () => {
    if (!hasChanges) return;

    setIsLoading(true);
    setMessage(null);

    try {
      const payload: CommissionUpdatePayload = {
        updates: percentages,
        reason: reason || undefined,
      };

      const result = await updateCommissionSettings(payload);

      if (result.success) {
        setMessage({
          type: "success",
          text: result.message || "Komisi berhasil diperbarui",
        });
        setHasChanges(false);
        setReason("");
        // Update initial settings
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        setMessage({
          type: "error",
          text: result.error || "Gagal memperbarui komisi",
        });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: "Terjadi kesalahan saat menyimpan",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate total percentage
  const totalPercentage = Object.values(percentages).reduce(
    (sum, p) => sum + p,
    0
  );

  // Group roles by category
  const bodRoles = COMMISSION_SETTINGS_ROLES.filter((r) => r.category === "BOD");
  const managementRoles = COMMISSION_SETTINGS_ROLES.filter(
    (r) => r.category === "Management"
  );
  const salesRoles = COMMISSION_SETTINGS_ROLES.filter(
    (r) => r.category === "Sales"
  );

  const renderRoleInputs = (roles: typeof COMMISSION_SETTINGS_ROLES) =>
    roles.map((role) => {
      const initialPercentage =
        initialSettings.find((s) => s.role === role.value)?.percentage ?? 0;
      const currentPercentage = percentages[role.value] ?? 0;
      const hasChanged = currentPercentage !== initialPercentage;

      return (
        <div key={role.value}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {role.icon} {role.label}
          </label>
          <div className="relative">
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={currentPercentage}
              onChange={(e) => handlePercentageChange(role.value, e.target.value)}
              className={`w-full rounded-lg border-2 px-3 py-2.5 text-sm font-semibold outline-none transition ${
                hasChanged
                  ? "border-amber-400 bg-amber-50 text-amber-900"
                  : "border-gray-200 bg-white text-gray-900"
              } focus:border-primary focus:ring-1 focus:ring-primary`}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-600">
              %
            </span>
          </div>
          {hasChanged && (
            <p className="mt-1 text-xs text-amber-600">
              Sebelumnya: {formatPercentage(initialPercentage)}
            </p>
          )}
        </div>
      );
    });

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="space-y-6">
        {/* BOD Section */}
        {bodRoles.length > 0 && (
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-600">
              📊 Board of Directors (BOD)
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {renderRoleInputs(bodRoles)}
            </div>
          </div>
        )}

        {/* Management Section */}
        {managementRoles.length > 0 && (
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-600">
              💼 Management
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {renderRoleInputs(managementRoles)}
            </div>
          </div>
        )}

        {/* Sales Section */}
        {salesRoles.length > 0 && (
          <div>
            <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-600">
              🎯 Sales
            </h3>
            <div className="grid gap-4 sm:grid-cols-1">
              {renderRoleInputs(salesRoles)}
            </div>
          </div>
        )}

        {/* Total Percentage Display */}
        <div className="rounded-lg bg-gray-50 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Total Persentase
            </span>
            <span className="text-lg font-semibold text-gray-900">
              {formatPercentage(totalPercentage)}
            </span>
          </div>
          {totalPercentage > 100 && (
            <p className="mt-2 text-xs text-red-600">
              ⚠️ Total melebihi 100%. Pastikan pembagian komisi sudah sesuai.
            </p>
          )}
          {totalPercentage === 0 && (
            <p className="mt-2 text-xs text-amber-600">
              ⚠️ Total komisi adalah 0%. Pastikan nilai sudah benar.
            </p>
          )}
        </div>

        {/* Reason for Change */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alasan Perubahan (Opsional)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Jelaskan alasan perubahan komisi..."
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            rows={3}
          />
        </div>

        {/* Message */}
        {message && (
          <div
            className={`rounded-lg p-3 text-sm ${
              message.type === "success"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 border-t border-gray-200 pt-4">
          <button
            onClick={handleSave}
            disabled={isLoading || !hasChanges}
            className="flex-1 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
          <button
            onClick={handleReset}
            disabled={isLoading || !hasChanges}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batalkan
          </button>
        </div>
      </div>
    </div>
  );
}
