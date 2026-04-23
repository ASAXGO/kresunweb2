"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface EmployeePayload {
  ktp: string | null;
  nama: string;
  alamat: string | null;
  email: string;
  password: string;
  divisi: string | null;
  role: string;
  nik: string | null;
  team_leader_id: string | null;
  subordinate_ids: string[];
  penempatan: string | null;
  region_id: string | null;
  area_id: string | null;
  bank_id: string | null;
  bank_area: string | null;
  bank_cabang: string | null;
  no_kk: string | null;
  gaji: number | null;
  transport: number | null;
  fee: number | null;
  nama_referral: string | null;
  id_referral: string | null;
  status_kepegawaian: string | null;
  nama_pt: string | null;
  tanggal_bergabung: string | null;
}

export interface EmployeeUpdatePayload {
  email?: string;
  password?: string;
  ktp: string | null;
  nama: string;
  alamat: string | null;
  divisi: string | null;
  role: string;
  nik: string | null;
  team_leader_id: string | null;
  subordinate_ids: string[];
  penempatan: string | null;
  region_id: string | null;
  area_id: string | null;
  bank_id: string | null;
  bank_area: string | null;
  bank_cabang: string | null;
  no_kk: string | null;
  gaji: number | null;
  transport: number | null;
  fee: number | null;
  nama_referral: string | null;
  id_referral: string | null;
  status_kepegawaian: string | null;
  nama_pt: string | null;
  tanggal_bergabung: string | null;
}

export interface EmployeeInitialData {
  id: string;
  name: string | null;
  email: string | null;
  role: string | null;
  ktp: string | null;
  alamat: string | null;
  nik: string | null;
  divisi: string | null;
  region_id: string | null;
  area_id: string | null;
  bank_id: string | null;
  no_kk: string | null;
  penempatan: string | null;
  bank_area: string | null;
  bank_cabang: string | null;
  gaji: number | null;
  transport: number | null;
  fee: number | null;
  nama_referral: string | null;
  id_referral: string | null;
  status_kepegawaian: string | null;
  nama_pt: string | null;
  tanggal_bergabung: string | null;
  team_leader_id: string | null;
}

export type ActionResult = { success: true } | { error: string };

// ─── Register (tambah karyawan baru) ──────────────────────────────────────────

export async function registerEmployee(
  payload: EmployeePayload
): Promise<ActionResult> {
  const admin = createAdminClient();

  const { data: authData, error: authError } =
    await admin.auth.admin.createUser({
      email: payload.email,
      password: payload.password,
      email_confirm: true,
    });

  if (authError) return { error: authError.message };
  if (!authData?.user?.id) return { error: "Failed to create user: invalid response" };

  const userId = authData.user.id;

  const supabase = await createClient();
  const { error: rpcError } = await supabase.rpc("register_employee", {
    p_user_id: userId,
    p_name: payload.nama,
    p_email: payload.email,
    p_role: payload.role,
    p_ktp: payload.ktp || null,
    p_alamat: payload.alamat || null,
    p_nik: payload.nik || null,
    p_divisi: payload.divisi || null,
    p_region_id: payload.region_id || null,
    p_area_id: payload.area_id || null,
    p_bank_id: payload.bank_id || null,
    p_no_kk: payload.no_kk || null,
    p_penempatan: payload.penempatan || null,
    p_bank_area: payload.bank_area || null,
    p_bank_cabang: payload.bank_cabang || null,
    p_gaji: payload.gaji,
    p_transport: payload.transport,
    p_fee: payload.fee,
    p_nama_referral: payload.nama_referral || null,
    p_id_referral: payload.id_referral || null,
    p_status_kepegawaian: payload.status_kepegawaian || null,
    p_nama_pt: payload.nama_pt || null,
    p_tanggal_bergabung: payload.tanggal_bergabung || null,
    p_team_leader_id: payload.team_leader_id || null,
  });

  if (rpcError) {
    // Attempt to rollback: delete the auth user
    try {
      await admin.auth.admin.deleteUser(userId);
    } catch (deleteError) {
      // Log but don't overwrite the original error
      console.error("Failed to rollback auth user after RPC error:", deleteError);
    }
    return { error: rpcError.message };
  }

  // Direct update for uuid field team_leader_id which RPC can't cast from text
  await admin
    .from("users")
    .update({ team_leader_id: payload.team_leader_id || null })
    .eq("id", userId);

  // Sync subordinates: set their team_leader_id to this new user
  const subIds = (payload.subordinate_ids ?? []).filter((id) => id && id !== userId);
  if (subIds.length > 0) {
    const { error: subError } = await admin
      .from("users")
      .update({ team_leader_id: userId })
      .in("id", subIds);
    if (subError) return { error: subError.message };
  }

  revalidatePath("/agen");
  return { success: true };
}

// ─── Update (edit karyawan) ────────────────────────────────────────────────────

export async function updateEmployee(
  userId: string,
  payload: EmployeeUpdatePayload
): Promise<ActionResult> {
  if (payload.password) {
    const admin = createAdminClient();
    const { error: pwError } = await admin.auth.admin.updateUserById(userId, {
      password: payload.password,
    });
    if (pwError) return { error: pwError.message };
  }

  const supabase = await createClient();

  const { error } = await supabase.rpc("update_employee", {
    p_user_id: userId,
    p_name: payload.nama,
    p_role: payload.role,
    p_ktp: payload.ktp || null,
    p_alamat: payload.alamat || null,
    p_nik: payload.nik || null,
    p_divisi: payload.divisi || null,
    p_region_id: payload.region_id || null,
    p_area_id: payload.area_id || null,
    p_bank_id: payload.bank_id || null,
    p_no_kk: payload.no_kk || null,
    p_penempatan: payload.penempatan || null,
    p_bank_area: payload.bank_area || null,
    p_bank_cabang: payload.bank_cabang || null,
    p_gaji: payload.gaji,
    p_transport: payload.transport,
    p_fee: payload.fee,
    p_nama_referral: payload.nama_referral || null,
    p_id_referral: payload.id_referral || null,
    p_status_kepegawaian: payload.status_kepegawaian || null,
    p_nama_pt: payload.nama_pt || null,
    p_tanggal_bergabung: payload.tanggal_bergabung || null,
    p_team_leader_id: payload.team_leader_id || null,
  });

  if (error) return { error: error.message };

  // Direct update for uuid fields that RPC can't cast from text
  const adminClient = createAdminClient();
  const { error: updateError } = await adminClient
    .from("users")
    .update({
      team_leader_id: payload.team_leader_id || null,
      bank_cabang: payload.bank_cabang || null,
    })
    .eq("id", userId);

  if (updateError) return { error: updateError.message };

  // Sync subordinates: first unassign anyone previously pointing here,
  // then assign the newly selected subordinates to this user.
  const { error: clearError } = await adminClient
    .from("users")
    .update({ team_leader_id: null })
    .eq("team_leader_id", userId);
  if (clearError) return { error: clearError.message };

  const subIds = (payload.subordinate_ids ?? []).filter((id) => id && id !== userId);
  if (subIds.length > 0) {
    const { error: subError } = await adminClient
      .from("users")
      .update({ team_leader_id: userId })
      .in("id", subIds);
    if (subError) return { error: subError.message };
  }

  revalidatePath("/agen");
  return { success: true };
}
