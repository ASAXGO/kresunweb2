import { createClient } from "@/lib/supabase/server";
import AnalyticsDashboard from "@/components/laporan/analytics-dashboard";
import type { UserOption } from "@/lib/types/analytics";

export default async function LaporanPage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("users")
    .select("id, name, role")
    .order("name", { ascending: true });

  const users: UserOption[] = (data as unknown as UserOption[]) ?? [];

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Laporan</h1>
        <p className="mt-1 text-sm text-gray-500">
          Analitik dan laporan perusahaan
        </p>
      </div>

      <AnalyticsDashboard users={users} />
    </div>
  );
}
