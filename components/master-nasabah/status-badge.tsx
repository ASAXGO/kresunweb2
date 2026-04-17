import { MASTER_STATUS_CONFIG } from "@/lib/types/master-customer";
import type { MasterCustomerStatus } from "@/lib/types/master-customer";

export default function MasterStatusBadge({
  status,
}: {
  status: MasterCustomerStatus;
}) {
  const config = MASTER_STATUS_CONFIG[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
}
