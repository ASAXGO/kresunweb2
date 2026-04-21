"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function AccessDenied() {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-red-500"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="m4.9 4.9 14.2 14.2" />
          </svg>
        </div>
        <h1 className="text-xl font-bold text-gray-900">Akses Ditolak</h1>
        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          Maaf, akun Anda tidak memiliki izin untuk mengakses dashboard ini.
          Dashboard hanya tersedia untuk pengguna dengan peran{" "}
          <strong>BOD</strong>, <strong>Admin</strong>, atau{" "}
          <strong>Team Leader</strong>.
        </p>
        <p className="mt-2 text-xs text-gray-400">
          Silakan hubungi administrator jika Anda merasa ini adalah kesalahan.
        </p>
        <button
          onClick={handleLogout}
          className="mt-6 rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
