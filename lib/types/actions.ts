"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const admin = createAdminClient();

  // Soft delete step 1: ban the auth user so they can no longer log in.
  // Using a very long ban_duration effectively disables the account while
  // keeping the auth row intact in case we want to reactivate later.
  const { error: authError } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: "876000h",
  });
  if (authError) return { error: authError.message };

  // Soft delete step 2: flag the profile as inactive.
  const { error: profileError } = await admin
    .from("users")
    .update({ is_active: false })
    .eq("id", userId);

  if (profileError) {
    // Rollback: lift the auth ban so state stays consistent.
    try {
      await admin.auth.admin.updateUserById(userId, { ban_duration: "none" });
    } catch (rollbackError) {
      console.error("Failed to rollback auth ban after profile update error:", rollbackError);
    }
    return { error: profileError.message };
  }

  revalidatePath("/agen");
  return {};
}
