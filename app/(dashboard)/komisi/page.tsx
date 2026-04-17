import {
  getCommissionSettings,
  getCommissionHistory,
} from "@/lib/types/commission-settings-actions";
import CommissionSummary from "@/components/komisi/commission-summary";
import CommissionSettingsForm from "@/components/komisi/commission-settings-form";
import CommissionHistory from "@/components/komisi/commission-history";
import type {
  CommissionSetting,
  CommissionHistoryEntry,
} from "@/lib/types/commission-settings";

export default async function KomisiPage() {
  // Fetch commission settings and history in parallel
  const [settings, history] = await Promise.all([
    getCommissionSettings(),
    getCommissionHistory(20),
  ]);

  // Find the latest update timestamp
  const lastUpdated =
    history.length > 0 ? history[0]?.changed_at : settings[0]?.updated_at;

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Pengaturan Komisi</h1>
        <p className="mt-2 text-sm text-gray-600">
          Kelola persentase komisi untuk setiap role
        </p>
        {lastUpdated && (
          <p className="mt-3 text-xs text-gray-500">
            Terakhir diperbarui:{" "}
            {new Date(lastUpdated).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        )}
      </div>

      <div className="grid gap-8">
        {/* Commission Summary Cards */}
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Pengaturan Komisi Saat Ini
          </h2>
          <CommissionSummary settings={settings} />
        </section>

        {/* Commission Settings Form */}
        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
            Ubah Pengaturan Komisi
          </h2>
          <CommissionSettingsForm initialSettings={settings} />
        </section>

        {/* Commission History */}
        {history.length > 0 && (
          <section>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
              Riwayat Perubahan
            </h2>
            <CommissionHistory history={history} />
          </section>
        )}
      </div>
    </div>
  );
}
