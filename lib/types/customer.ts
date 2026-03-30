export type SubmitStatus =
  | "init"
  | "simulation_uploaded"
  | "reviewed"
  | "submitted"
  | "closed"
  | "rejected"
  | "closed_proof_pending"
  | "closed_proof_rejected";

export interface Customer {
  id: string;
  name: string;
  phone_number: string | null;
  submit_status: SubmitStatus;
  created_at: string;
  banks: { name: string } | null;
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
    label: "Menunggu Approval Admin",
    bg: "bg-amber-100",
    text: "text-amber-600",
  },
  closed_proof_rejected: {
    label: "Pengajuan Komisi Ditolak",
    bg: "bg-red-100",
    text: "text-red-500",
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
];
