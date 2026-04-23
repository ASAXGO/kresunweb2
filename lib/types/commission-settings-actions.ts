"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type {
  CommissionSetting,
  CommissionHistoryEntry,
  CommissionUpdatePayload,
  CommissionUpdateResult,
} from "@/lib/types/commission-settings";

export async function getCommissionSettings(): Promise<CommissionSetting[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_commission_config");

  if (error) {
    console.error(
      "Error fetching commission settings:",
      JSON.stringify(error, Object.getOwnPropertyNames(error))
    );
    return [];
  }

  return ((data ?? []) as Array<{
    role: string;
    percentage: number | string;
    created_at?: string | null;
    updated_at?: string | null;
  }>).map((row) => ({
    id: row.role,
    role: row.role,
    percentage: Number(row.percentage) || 0,
    created_at: row.created_at ?? new Date().toISOString(),
    updated_at: row.updated_at ?? new Date().toISOString(),
  }));
}

export async function getCommissionHistory(): Promise<CommissionHistoryEntry[]> {
  return [];
}

/**
 * Update commission settings via RPC. The RPC performs authz + upsert
 * atomically inside Postgres.
 */
export async function updateCommissionSettings(
  payload: CommissionUpdatePayload
): Promise<CommissionUpdateResult> {
  const supabase = await createClient();

  try {
    // Client-side validation (Postgres also enforces this).
    for (const [role, percentage] of Object.entries(payload.updates)) {
      if (percentage < 0 || percentage > 100) {
        return {
          success: false,
          error: `Invalid percentage for ${role}: must be between 0 and 100`,
        };
      }
    }

    const { error } = await supabase.rpc("upsert_commission_config", {
      p_updates: payload.updates,
    });

    if (error) {
      console.error(
        "Error upserting commision_config:",
        JSON.stringify(error, Object.getOwnPropertyNames(error))
      );
      return {
        success: false,
        error: error.message || "Gagal menyimpan pengaturan komisi",
      };
    }

    revalidatePath("/komisi");

    return {
      success: true,
      message: "Pengaturan komisi berhasil diperbarui",
    };
  } catch (err) {
    console.error("Exception updating commission settings:", err);
    return {
      success: false,
      error: "Terjadi kesalahan saat memperbarui pengaturan komisi",
    };
  }
}
