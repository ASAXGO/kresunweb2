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

  const { data, error } = await supabase.rpc(
    "get_commission_settings_with_info"
  );

  if (error) {
    console.error("Error fetching commission settings:", error);
    return [];
  }

  return data || [];
}


export async function getCommissionHistory(
  limit: number = 20
): Promise<CommissionHistoryEntry[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_commission_history", {
    p_limit: limit,
  });

  if (error) {
    console.error("Error fetching commission history:", error);
    return [];
  }

  return data || [];
}

/**
 * Update commission settings with audit trail
 */
export async function updateCommissionSettings(
  payload: CommissionUpdatePayload
): Promise<CommissionUpdateResult> {
  const supabase = await createClient();

  try {
    // Validate that user is authenticated
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return {
        success: false,
        error: "Unauthorized: User not authenticated",
      };
    }

    // Validate user role
    const { data: userProfile } = await supabase
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!userProfile || !["bod", "admin"].includes(userProfile.role)) {
      return {
        success: false,
        error: "Unauthorized: Only BOD/Admin can update commission settings",
      };
    }

    // Validate percentages
    for (const [role, percentage] of Object.entries(payload.updates)) {
      if (percentage < 0 || percentage > 100) {
        return {
          success: false,
          error: `Invalid percentage for ${role}: must be between 0 and 100`,
        };
      }
    }

    // Call RPC function to update with history
    const { data, error } = await supabase.rpc(
      "update_commission_with_history",
      {
        p_updates: payload.updates,
        p_reason: payload.reason || null,
      }
    );

    if (error) {
      console.error("Error updating commission settings:", error);
      return {
        success: false,
        error: error.message || "Gagal memperbarui pengaturan komisi",
      };
    }

    // Revalidate the komisi page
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
