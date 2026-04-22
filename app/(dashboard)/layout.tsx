import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ALLOWED_DASHBOARD_ROLES } from "@/lib/types/user";
import type { User, UserRole } from "@/lib/types/user";
import Sidebar from "@/components/sidebar";
import AccessDenied from "@/components/access-denied";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("users")
    .select("id, name, email, role")
    .eq("id", authUser.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  const user: User = {
    id: profile.id,
    name: profile.name,
    email: profile.email,
    role: profile.role as UserRole,
  };

  if (!ALLOWED_DASHBOARD_ROLES.includes(user.role)) {
    return <AccessDenied />;
  }

  return (
    <div className="flex h-screen">
      <Sidebar user={user} />
      <main className="flex-1 overflow-y-auto bg-gray-50">{children}</main>
    </div>
  );
}
