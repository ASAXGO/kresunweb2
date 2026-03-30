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
  init: { label: "Init", bg: "bg-gray-100", text: "text-gray-600" },
  simulation_uploaded: {
    label: "Simulation Uploaded",
    bg: "bg-[#EEF0FF]",
    text: "text-primary",
  },
  reviewed: {
    label: "Reviewed",
    bg: "bg-yellow-100",
    text: "text-yellow-800",
  },
  submitted: {
    label: "Submitted",
    bg: "bg-blue-100",
    text: "text-blue-800",
  },
  closed: {
    label: "Closed",
    bg: "bg-green-100",
    text: "text-green-800",
  },
  rejected: {
    label: "Rejected",
    bg: "bg-red-100",
    text: "text-red-800",
  },
  closed_proof_pending: {
    label: "Closed Proof Pending",
    bg: "bg-orange-100",
    text: "text-orange-800",
  },
  closed_proof_rejected: {
    label: "Closed Proof Rejected",
    bg: "bg-red-100",
    text: "text-red-800",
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
