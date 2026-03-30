import { STATUS_CONFIG } from "@/lib/types/customer";
import type { SubmitStatus } from "@/lib/types/customer";

export default function StatusBadge({ status }: { status: SubmitStatus }) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${config.bg} ${config.text}`}
    >
      {config.label}
    </span>
  );
}
