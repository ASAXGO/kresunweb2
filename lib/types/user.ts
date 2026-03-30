export type UserRole = "bod" | "admin" | "team_leader" | "sales" | "referral";

export const ALLOWED_DASHBOARD_ROLES: UserRole[] = ["bod", "admin", "team_leader"];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
