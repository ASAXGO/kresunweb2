export type SubmitStatus =
  | "init"
  | "simulation_uploaded"
  | "reviewed"
  | "submitted"
  | "closed"
  | "rejected"
  | "closed_proof_pending"
  | "closed_proof_rejected"
  | "admin_final_proof_pending";

export interface Customer {
  id: string;
  name: string;
  phone_number: string | null;
  submit_status: SubmitStatus;
  created_at: string;
  banks: { name: string } | null;
}

export interface CustomerDetail {
  id: string;
  name: string | null;
  phone_number: string | null;
  submit_status: SubmitStatus;
  created_at: string;
  ktp_url: string | null;
  kk_url: string | null;
  sk_url: string | null;
  akte_url: string | null;
  simulation_url: string | null;
  simulation_info: string | null;
  review_info: string | null;
  additional_document_url: string | null;
  closed_proof_url: string | null;
  closed_proof_info: string | null;
  closed_proof_rejected_reason: string | null;
  total_rupiah: number | null;
  commission_rates: Array<{ role: string; percentage: number }> | null;
  banks: { name: string } | null;
  master_customers: { name: string | null } | null;
  created_by_user: { name: string } | null;
  closed_proof_team_leader: { name: string } | null;
  closed_proof_admin: { name: string } | null;
  total_goals: number | null;
  komentar: string | null;
  komentar_file_url: string | null;
}

export const STATUS_CONFIG: Record<
  SubmitStatus,
  { label: string; bg: string; text: string }
> = {
  init: { label: "Fase 1", bg: "bg-[#EEF0FF]", text: "text-primary" },
  simulation_uploaded: {
    label: "Fase 2",
    bg: "bg-amber-100",
    text: "text-amber-600",
  },
  reviewed: {
    label: "Fase 3",
    bg: "bg-blue-100",
    text: "text-blue-500",
  },
  submitted: {
    label: "Fase 4",
    bg: "bg-emerald-100",
    text: "text-emerald-500",
  },
  closed: {
    label: "Selesai",
    bg: "bg-gray-100",
    text: "text-gray-500",
  },
  rejected: {
    label: "Ditolak",
    bg: "bg-red-100",
    text: "text-red-500",
  },
  closed_proof_pending: {
    label: "Menunggu Approval Team Leader",
    bg: "bg-amber-100",
    text: "text-amber-600",
  },
  closed_proof_rejected: {
    label: "Pengajuan Komisi Ditolak",
    bg: "bg-red-100",
    text: "text-red-500",
  },
  admin_final_proof_pending: {
    label: "Menunggu Approval Admin",
    bg: "bg-blue-100",
    text: "text-blue-600",
  },
};

export const ALL_STATUSES: SubmitStatus[] = [
  "init",
  "simulation_uploaded",
  "reviewed",
  "submitted",
  "closed",
  "rejected",
  "closed_proof_pending",
  "closed_proof_rejected",
  "admin_final_proof_pending",
];
