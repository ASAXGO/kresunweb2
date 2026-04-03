export type UserRole = "bod" | "admin" | "team_leader" | "sales" | "referral";

export const ALLOWED_DASHBOARD_ROLES: UserRole[] = ["bod", "admin", "team_leader"];

export const ALL_ROLES: UserRole[] = [
  "bod",
  "admin",
  "team_leader",
  "sales",
  "referral",
];

export const ROLE_CONFIG: Record<UserRole, { label: string; bg: string; text: string }> = {
  bod: { label: "BOD", bg: "bg-purple-100", text: "text-purple-600" },
  admin: { label: "Admin", bg: "bg-blue-100", text: "text-blue-600" },
  team_leader: { label: "Team Leader", bg: "bg-emerald-100", text: "text-emerald-600" },
  sales: { label: "Sales", bg: "bg-amber-100", text: "text-amber-600" },
  referral: { label: "Referral", bg: "bg-gray-100", text: "text-gray-600" },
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
