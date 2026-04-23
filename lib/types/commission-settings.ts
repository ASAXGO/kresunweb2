// Commission Settings Types

export interface CommissionSetting {
  id: string;
  role: string;
  percentage: number;
  description?: string | null;
  created_at: string;
  updated_at: string;
  created_by_name?: string | null;
}

export interface CommissionHistoryEntry {
  id: string;
  role: string;
  old_percentage: number | null;
  new_percentage: number;
  changed_at: string;
  reason?: string | null;
  changed_by_name?: string | null;
}

export interface CommissionSettingsUpdate {
  role: string;
  percentage: number;
}

export interface CommissionUpdatePayload {
  updates: Record<string, number>; // { "bod": 5, "manager_bisnis": 3, ... }
  reason?: string;
}

export interface CommissionUpdateResult {
  success: boolean;
  error?: string;
  message?: string;
}

// Commission role configuration with display settings
export const COMMISSION_SETTINGS_ROLES = [
  // BOD - Board of Directors (4 sub-roles)
  {
    value: "komisaris_utama",
    label: "Komisaris Utama",
    icon: "👑",
    color: "text-purple-700",
    bgColor: "bg-purple-50",
    category: "BOD",
  },
  {
    value: "komisaris",
    label: "Komisaris",
    icon: "👤",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    category: "BOD",
  },
  {
    value: "direktur_utama",
    label: "Direktur Utama",
    icon: "🎖️",
    color: "text-indigo-700",
    bgColor: "bg-indigo-50",
    category: "BOD",
  },
  {
    value: "direktur",
    label: "Direktur",
    icon: "📋",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    category: "BOD",
  },
  // Other roles
  {
    value: "manager_bisnis",
    label: "Manager Bisnis",
    icon: "💼",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    category: "Management",
  },
  {
    value: "team_leader",
    label: "Team Leader",
    icon: "👥",
    color: "text-green-600",
    bgColor: "bg-green-50",
    category: "Management",
  },
  {
    value: "sales",
    label: "Sales",
    icon: "🎯",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    category: "Sales",
  },
] as const;

export type CommissionRole = (typeof COMMISSION_SETTINGS_ROLES)[number]["value"];

export type CommissionRoleItem = (typeof COMMISSION_SETTINGS_ROLES)[number];

// Helper to get role config by value
export function getCommissionRoleConfig(role: string) {
  return COMMISSION_SETTINGS_ROLES.find((r) => r.value === role);
}

// Helper to format date in Indonesian locale
export function formatCommissionDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Helper to format percentage with decimals
export function formatPercentage(value: number): string {
  return value.toFixed(2) + "%";
}
