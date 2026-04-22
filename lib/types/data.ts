export const rolesData: Record<string, { value: string; label: string }[]> = {
  bod: [
    { value: "komisaris_utama", label: "Komisaris Utama" },
    { value: "komisaris", label: "Komisaris" },
    { value: "direktur_utama", label: "Direktur Utama" },
    { value: "direktur", label: "Direktur" },
  ],
  bisnis: [
    { value: "manager_bisnis", label: "Manager Business" },
    { value: "kepala_cabang", label: "Kepala Cabang" },
    { value: "team_leader", label: "Team Leader" },
    { value: "sales", label: "Sales Force" },
    { value: "silent_force", label: "Silent Force" },
  ],
  operasional: [
    { value: "manager_operasional", label: "Manager Operasional" },
    { value: "hrd", label: "HRD" },
    { value: "adm", label: "ADM" },
    { value: "finance", label: "Finance" },
    { value: "it", label: "IT" },
    { value: "legal", label: "Legal" },
  ],
};
