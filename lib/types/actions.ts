"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";

export async function deleteUser(userId: string): Promise<{ error?: string }> {
  const admin = createAdminClient();

  // 1. Nullify self-referential FK: users who have this user as team_leader
  await admin.from("users").update({ team_leader_id: null }).eq("team_leader_id", userId);

  // 2. Nullify FK from customers.created_by → users.id
  await admin.from("customers").update({ created_by: null }).eq("created_by", userId);

  // 3. Delete the user profile (admin client bypasses RLS)
  const { error: profileError } = await admin
    .from("users")
    .delete()
    .eq("id", userId);

  if (profileError) return { error: profileError.message };

  // 4. Delete auth user
  const { error: authError } = await admin.auth.admin.deleteUser(userId);
  if (authError) return { error: authError.message };

  revalidatePath("/agen");
  return {};
}
