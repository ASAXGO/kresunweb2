"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@/lib/types/user";

const menuItems = [
  { label: "Nasabah", href: "/nasabah" },
  { label: "Master Nasabah", href: "/master-nasabah" },
  { label: "Wilayah", href: "/wilayah" },
  { label: "Bank", href: "/bank" },
  { label: "Agen", href: "/agen" },
  { label: "Registrasi Karyawan", href: "/registrasi" },
  { label: "Komisi", href: "/komisi" },
  { label: "Laporan", href: "/laporan" },
];

function roleLabel(role: string): string {
  switch (role) {
    case "bod":
      return "BOD";
    case "admin":
      return "Admin";
    case "team_leader":
      return "Team Leader";
    default:
      return role;
  }
}

export default function Sidebar({ user }: { user: User }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <aside className="flex h-screen w-60 flex-col bg-gradient-to-b from-primary to-primary-dark p-5">
      {/* Brand */}
      <div className="mb-8 text-lg font-bold tracking-tight text-white">
        Kresun CMS
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-3.5 py-2.5 text-sm transition ${
                isActive
                  ? "bg-white/20 font-semibold text-white"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User Info */}
      <div className="border-t border-white/20 pt-4">
        <div className="text-sm font-semibold text-white">{user.name}</div>
        <div className="mt-0.5 text-xs text-white/70">{user.email}</div>
        <div className="mt-2 flex items-center gap-3">
          <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs text-white">
            {roleLabel(user.role)}
          </span>
          <button
            onClick={handleLogout}
            className="text-xs text-white/50 transition hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
}
