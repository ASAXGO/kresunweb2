export type Divisi = "bod" | "bisnis" | "operasional" | "";

export type RoleBod =
  | "komisaris_utama" | "komisaris" | "direktur_utama" | "direktur" | "";

export type RoleBisnis =
  | "manager_bisnis" | "kepala_cabang" | "team_leader" | "sales_force" | "silent_force" | "";

export type RoleOperasional =
  | "manager_operasional" | "hrd" | "adm" | "finance" | "it" | "legal" | "";

export type Role = RoleBod | RoleBisnis | RoleOperasional;
export type Penempatan = "ho" | "site" | "";
export type Bank = "bsi" | "bni" | "bluebca" | "";
