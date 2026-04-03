export type MasterCustomerStatus =
  | "available"
  | "processed"
  | "closed"
  | "rejected";

export interface MasterCustomer {
  id: string;
  name: string | null;
  phone_number: string | null;
  bank_name: string | null;
  master_customer_status: MasterCustomerStatus;
  created_at: string;
}

export const MASTER_STATUS_CONFIG: Record<
  MasterCustomerStatus,
  { label: string; bg: string; text: string }
> = {
  available: {
    label: "Available",
    bg: "bg-emerald-100",
    text: "text-emerald-600",
  },
  processed: {
    label: "Processed",
    bg: "bg-amber-100",
    text: "text-amber-600",
  },
  closed: {
    label: "Closed",
    bg: "bg-gray-100",
    text: "text-gray-500",
  },
  rejected: {
    label: "Rejected",
    bg: "bg-red-100",
    text: "text-red-500",
  },
};

export const ALL_MASTER_STATUSES: MasterCustomerStatus[] = [
  "available",
  "processed",
  "closed",
  "rejected",
];
