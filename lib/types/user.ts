// Semua nilai yang valid untuk kolom `role` di tabel users
export type UserRole =
  // Lama (masih digunakan)
  | "bod" | "admin" | "team_leader" | "sales" | "referral"
  // BOD spesifik
  | "komisaris_utama" | "komisaris" | "direktur_utama" | "direktur"
  // Bisnis
  | "manager_bisnis" | "kepala_cabang" | "sales_force" | "silent_force"
  // Operasional
  | "manager_operasional" | "hrd" | "adm" | "finance" | "it" | "legal";

export const ALLOWED_DASHBOARD_ROLES: UserRole[] = ["bod", "admin", "team_leader"];

export const ALL_ROLES: UserRole[] = [
  // Lama
  "bod", "admin", "team_leader", "sales", "referral",
  // BOD
  "komisaris_utama", "komisaris", "direktur_utama", "direktur",
  // Bisnis
  "manager_bisnis", "kepala_cabang", "sales_force", "silent_force",
  // Operasional
  "manager_operasional", "hrd", "adm", "finance", "it", "legal",
];

export const ROLE_CONFIG: Record<UserRole, { label: string; bg: string; text: string }> = {
  // Lama
  bod:               { label: "BOD",               bg: "bg-purple-100",  text: "text-purple-600"  },
  admin:             { label: "Admin",              bg: "bg-blue-100",    text: "text-blue-600"    },
  team_leader:       { label: "Team Leader",        bg: "bg-emerald-100", text: "text-emerald-600" },
  sales:             { label: "Sales",              bg: "bg-amber-100",   text: "text-amber-600"   },
  referral:          { label: "Referral",           bg: "bg-gray-100",    text: "text-gray-600"    },
  // BOD spesifik
  komisaris_utama:   { label: "Komisaris Utama",    bg: "bg-purple-100",  text: "text-purple-700"  },
  komisaris:         { label: "Komisaris",          bg: "bg-purple-100",  text: "text-purple-600"  },
  direktur_utama:    { label: "Direktur Utama",     bg: "bg-violet-100",  text: "text-violet-700"  },
  direktur:          { label: "Direktur",           bg: "bg-violet-100",  text: "text-violet-600"  },
  // Bisnis
  manager_bisnis:    { label: "Manager Business",   bg: "bg-indigo-100",  text: "text-indigo-600"  },
  kepala_cabang:     { label: "Kepala Cabang",      bg: "bg-indigo-100",  text: "text-indigo-500"  },
  sales_force:       { label: "Sales Force",        bg: "bg-amber-100",   text: "text-amber-600"   },
  silent_force:      { label: "Silent Force",       bg: "bg-yellow-100",  text: "text-yellow-700"  },
  // Operasional
  manager_operasional: { label: "Manager Ops",      bg: "bg-teal-100",    text: "text-teal-700"    },
  hrd:               { label: "HRD",                bg: "bg-teal-100",    text: "text-teal-600"    },
  adm:               { label: "ADM",                bg: "bg-cyan-100",    text: "text-cyan-600"    },
  finance:           { label: "Finance",            bg: "bg-green-100",   text: "text-green-600"   },
  it:                { label: "IT",                 bg: "bg-sky-100",     text: "text-sky-600"     },
  legal:             { label: "Legal",              bg: "bg-rose-100",    text: "text-rose-600"    },
};

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface UserListItem {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
  regions: { name: string } | null;
  areas: { name: string } | null;
  banks: { name: string } | null;
  team_leader: { name: string } | null;
}
