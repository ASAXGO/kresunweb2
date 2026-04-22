import { createClient } from "@/lib/supabase/server";
import RegistrasiKaryawan from "@/components/registrasi/reg-page";
import type { EmployeeInitialData } from "@/lib/types/regactions";

type UserRow = { id: string; name: string | null; role: string | null };

export default async function RegistrasiPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const editId = typeof params.id === "string" ? params.id : null;

  const supabase = await createClient();

  const [
    { data: regions },
    { data: areas },
    { data: banks },
    { data: teamLeaders },
    { data: managerBisnis },
    { data: salesForce },
    { data: stafOps },
    { data: managerOps },
  ] = await Promise.all([
    supabase.from("regions").select("id, name").order("name"),
    supabase.from("areas").select("id, name, region_id").order("name"),
    supabase.from("banks").select("id, name, code").order("name"),
    supabase.from("users").select("id, name, role").eq("role", "team_leader").eq("is_active", true).order("name"),
    supabase.from("users").select("id, name, role").eq("role", "manager_bisnis").eq("is_active", true).order("name"),
    supabase.from("users").select("id, name, role").eq("role", "sales").eq("is_active", true).order("name"),
    supabase.from("users").select("id, name, role").in("role", ["hrd", "adm", "finance", "it", "legal"]).eq("is_active", true).order("name"),
    supabase.from("users").select("id, name, role").eq("role", "manager_operasional").eq("is_active", true).order("name"),
  ]);


  let initialData: EmployeeInitialData | null = null;
  let initialLedTeamLeaderIds: string[] = [];
  let initialLedSalesIds: string[] = [];
  let initialLedStafIds: string[] = [];

  if (editId) {
    const { data, error } = await supabase
      .from("users")
      .select(
        "id, name, email, role, ktp, alamat, nik, divisi, " +
        "region_id, area_id, bank_id, no_kk, penempatan, " +
        "bank_cabang, gaji, transport, fee, " +
        "nama_referral, id_referral, status_kepegawaian, " +
        "nama_pt, tanggal_bergabung, team_leader_id"
      )
      .eq("id", editId)
      .maybeSingle();

    if (error) {
      console.error(
        "[registrasi] fetch edit data error:",
        JSON.stringify(error, Object.getOwnPropertyNames(error))
      );
    }

    initialData = (data as EmployeeInitialData | null) ?? null;

    const { data: subs } = await supabase
      .from("users")
      .select("id, role")
      .eq("team_leader_id", editId);

    const subordinates = (subs ?? []) as { id: string; role: string | null }[];
    initialLedTeamLeaderIds = subordinates.filter((s) => s.role === "team_leader").map((s) => s.id);
    initialLedSalesIds = subordinates.filter((s) => s.role === "sales").map((s) => s.id);
    initialLedStafIds = subordinates
      .filter((s) => ["hrd", "adm", "finance", "it", "legal"].includes(s.role ?? ""))
      .map((s) => s.id);
  }

  return (
    <RegistrasiKaryawan
      regions={(regions ?? []) as { id: string; name: string }[]}
      areas={(areas ?? []) as { id: string; name: string; region_id: string }[]}
      banks={(banks ?? []) as unknown as { id: string; name: string | null; code: string | null }[]}
      teamLeaders={(teamLeaders ?? []) as UserRow[]}
      managerBisnis={(managerBisnis ?? []) as UserRow[]}
      sales={(salesForce ?? []) as UserRow[]}
      stafOps={(stafOps ?? []) as UserRow[]}
      managerOps={(managerOps ?? []) as UserRow[]}
      initialData={initialData}
      initialLedTeamLeaderIds={initialLedTeamLeaderIds}
      initialLedSalesIds={initialLedSalesIds}
      initialLedStafIds={initialLedStafIds}
    />
  );
}
